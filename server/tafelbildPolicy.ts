import type {
  LessonSlideQuestion,
  MitschriftPage,
  MitschriftTemplate,
  StrokeToolId,
  SubjectId,
  TafelbildDoc,
  WorksheetStrokeShape,
} from '../src/types.ts';

const VALID_SUBJECTS = new Set<string>([
  'anatomie',
  'biologie',
  'org_chemie',
  'ana_chemie',
  'italienisch',
  'deutsch',
  'geschichte',
  'englisch',
  'mathematik',
  'physik',
  'religion',
]);

const VALID_TEMPLATES = new Set<MitschriftTemplate>(['lined', 'grid', 'dotted', 'blank']);
const VALID_TOOLS = new Set<StrokeToolId>([
  'pen',
  'fineliner',
  'fountain',
  'pencil',
  'brush',
  'dashed',
  'highlighter',
  'neon',
]);

export function isValidTafelbildId(raw: unknown): raw is string {
  return typeof raw === 'string' && /^[a-zA-Z0-9_-]{4,80}$/.test(raw);
}

export function sanitizeDeckId(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.trim().replace(/[^a-zA-Z0-9_:-]/g, '').slice(0, 120);
}

export function sanitizeTafelbildPages(rawPages: unknown): MitschriftPage[] {
  if (!Array.isArray(rawPages)) return [];
  return rawPages.slice(0, 20).map((rawPage, idx) => {
    const p = (rawPage && typeof rawPage === 'object' ? rawPage : {}) as Record<
      string,
      unknown
    >;
    const template: MitschriftTemplate =
      typeof p.template === 'string' && VALID_TEMPLATES.has(p.template as MitschriftTemplate)
        ? (p.template as MitschriftTemplate)
        : 'grid';
    const aspectRatio =
      typeof p.aspectRatio === 'number' && Number.isFinite(p.aspectRatio)
        ? Math.max(0.5, Math.min(2.6, p.aspectRatio))
        : 1.414;

    const strokes = Array.isArray(p.strokes)
      ? p.strokes.slice(-500).map((rawS, sIdx) => {
          const s = (rawS && typeof rawS === 'object' ? rawS : {}) as Record<
            string,
            unknown
          >;
          const tool =
            typeof s.tool === 'string' && VALID_TOOLS.has(s.tool as StrokeToolId)
              ? (s.tool as StrokeToolId)
              : 'pen';
          const shape: WorksheetStrokeShape =
            s.shape === 'line' ||
            s.shape === 'arrow' ||
            s.shape === 'rect' ||
            s.shape === 'circle'
              ? s.shape
              : 'freehand';
          const points = Array.isArray(s.points)
            ? s.points.slice(0, 600).map((pt) => {
                const ptObj = (pt && typeof pt === 'object' ? pt : {}) as Record<
                  string,
                  unknown
                >;
                return {
                  x: Math.min(1, Math.max(0, Number(ptObj.x) || 0)),
                  y: Math.min(1, Math.max(0, Number(ptObj.y) || 0)),
                  p: Math.min(1, Math.max(0.05, Number(ptObj.p) || 0.5)),
                };
              })
            : [];
          return {
            id: String(s.id || `st-${idx}-${sIdx}`).slice(0, 64),
            tool,
            color: String(s.color || '#0b2545').slice(0, 24),
            widthRatio:
              typeof s.widthRatio === 'number' && Number.isFinite(s.widthRatio)
                ? Math.min(0.06, Math.max(0.0005, s.widthRatio))
                : 0.0035,
            points,
            shape,
          };
        })
      : [];

    const textBoxes = Array.isArray(p.textBoxes)
      ? p.textBoxes.slice(0, 60).map((rawTb, tIdx) => {
          const tb = (rawTb && typeof rawTb === 'object' ? rawTb : {}) as Record<
            string,
            unknown
          >;
          return {
            id: String(tb.id || `tb-${idx}-${tIdx}`).slice(0, 64),
            x: Math.min(0.95, Math.max(0.01, Number(tb.x) || 0.05)),
            y: Math.min(0.95, Math.max(0.01, Number(tb.y) || 0.05)),
            text: String(tb.text || '').slice(0, 600),
            color: String(tb.color || '#0b2545').slice(0, 24),
            fontSizeRatio:
              typeof tb.fontSizeRatio === 'number' && Number.isFinite(tb.fontSizeRatio)
                ? Math.min(0.06, Math.max(0.008, tb.fontSizeRatio))
                : 0.019,
          };
        })
      : [];

    const images = Array.isArray(p.images)
      ? p.images
          .slice(0, 12)
          .filter((rawImg) => {
            const img = rawImg as Record<string, unknown> | null;
            return (
              img &&
              typeof img.dataUrl === 'string' &&
              img.dataUrl.startsWith('data:image/') &&
              img.dataUrl.length <= 450_000
            );
          })
          .map((rawImg, iIdx) => {
            const img = rawImg as Record<string, unknown>;
            return {
              id: String(img.id || `img-${idx}-${iIdx}`).slice(0, 64),
              x: Math.min(0.9, Math.max(0, Number(img.x) || 0.1)),
              y: Math.min(0.9, Math.max(0, Number(img.y) || 0.1)),
              w: Math.min(0.95, Math.max(0.08, Number(img.w) || 0.45)),
              h: Math.min(0.95, Math.max(0.08, Number(img.h) || 0.35)),
              dataUrl: String(img.dataUrl),
            };
          })
      : [];

    const bg =
      typeof p.backgroundDataUrl === 'string' &&
      p.backgroundDataUrl.startsWith('data:image/') &&
      p.backgroundDataUrl.length <= 500_000
        ? p.backgroundDataUrl
        : null;

    return {
      pageNumber: idx + 1,
      title: String(p.title || `Tafelbild ${idx + 1}`).trim().slice(0, 80) || `Tafelbild ${idx + 1}`,
      template,
      aspectRatio,
      backgroundDataUrl: bg,
      strokes,
      textBoxes,
      images,
    };
  });
}

export function validateAndBuildTafelbildDoc(input: {
  raw: Record<string, unknown>;
  authorUid: string;
  authorName: string;
  isTeacherCreated: boolean;
  existing?: TafelbildDoc | null;
  nowMs?: number;
}): { ok: true; doc: TafelbildDoc } | { ok: false; error: string } {
  const nowMs = input.nowMs ?? Date.now();
  const raw = input.raw;
  const deckId = sanitizeDeckId(raw.deckId);
  if (!deckId) {
    return { ok: false, error: 'Präsentations-ID (deckId) fehlt.' };
  }

  const subject: SubjectId =
    typeof raw.subject === 'string' && VALID_SUBJECTS.has(raw.subject)
      ? (raw.subject as SubjectId)
      : 'anatomie';

  const pages = sanitizeTafelbildPages(raw.pages);
  if (pages.length === 0) {
    return { ok: false, error: 'Mindestens eine Tafelbild-Seite wird benötigt.' };
  }

  const id = isValidTafelbildId(raw.id)
    ? raw.id
    : `tb_${nowMs.toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  const title =
    typeof raw.title === 'string' && raw.title.trim()
      ? raw.title.trim().slice(0, 90)
      : `Tafelbild · Folie ${Math.max(1, Number(raw.slideNumber) || 1)}`;
  const deckTitle =
    typeof raw.deckTitle === 'string' && raw.deckTitle.trim()
      ? raw.deckTitle.trim().slice(0, 120)
      : deckId;
  const slideNumber = Math.max(1, Math.min(200, Math.round(Number(raw.slideNumber) || 1)));

  return {
    ok: true,
    doc: {
      id,
      deckId,
      deckTitle,
      subject,
      slideNumber,
      title,
      authorUid: input.existing?.authorUid || input.authorUid,
      authorName: input.existing?.authorName || input.authorName.slice(0, 48) || 'Lehrkraft',
      isTeacherCreated: input.existing?.isTeacherCreated ?? input.isTeacherCreated,
      pages,
      createdAtMs: input.existing?.createdAtMs || nowMs,
      updatedAtMs: nowMs,
    },
  };
}

export function sanitizeSlideQuestionsPayload(
  rawList: unknown
): LessonSlideQuestion[] {
  if (!Array.isArray(rawList)) return [];
  const out: LessonSlideQuestion[] = [];
  for (let i = 0; i < Math.min(rawList.length, 300); i += 1) {
    const item = rawList[i] as Record<string, unknown> | null;
    if (!item || typeof item !== 'object') continue;
    const prompt = typeof item.prompt === 'string' ? item.prompt.trim().slice(0, 240) : '';
    const optionsRaw = Array.isArray(item.options) ? item.options : [];
    if (!prompt || optionsRaw.length !== 4) continue;
    const options = optionsRaw.map((o) => String(o || '').trim().slice(0, 120));
    if (options.some((o) => !o)) continue;
    const correctIndex = Math.min(3, Math.max(0, Math.round(Number(item.correctIndex) || 0)));
    const slideNumber = Math.max(1, Math.min(200, Math.round(Number(item.slideNumber) || 1)));
    out.push({
      id:
        typeof item.id === 'string' && item.id.trim()
          ? item.id.trim().slice(0, 64)
          : `cq-${slideNumber}-${i + 1}`,
      slideNumber,
      prompt,
      options: [options[0], options[1], options[2], options[3]],
      correctIndex,
      explanation:
        typeof item.explanation === 'string'
          ? item.explanation.trim().slice(0, 320)
          : '',
      custom: true,
    });
  }
  return out;
}
