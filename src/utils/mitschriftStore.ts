import type {
  MitschriftImageLayer,
  MitschriftPage,
  MitschriftTemplate,
  StrokeToolId,
  StudentNoteDoc,
  SubjectId,
  WorksheetStroke,
  WorksheetTextBox,
} from '../types';
import { safeGetLocal, safeSetLocal } from './storage';
import { BLUEPRINT_LIMITS } from './validation';

const VALID_STROKE_TOOLS: ReadonlySet<string> = new Set<StrokeToolId>([
  'pen',
  'fineliner',
  'fountain',
  'pencil',
  'brush',
  'dashed',
  'highlighter',
  'neon',
]);

function normalizeStrokeTool(raw: unknown): StrokeToolId {
  return typeof raw === 'string' && VALID_STROKE_TOOLS.has(raw)
    ? (raw as StrokeToolId)
    : 'pen';
}

const LOCAL_NOTES_META_KEY = '3bt1_mitschrift_notes_v1';
const LOCAL_NOTE_PAGES_PREFIX = '3bt1_mitschrift_pages_v1_';

export interface LocalStudentNoteRecord {
  note: StudentNoteDoc;
  pages: MitschriftPage[];
}

export function createBlankMitschriftPage(
  pageNumber: number,
  template: MitschriftTemplate = 'lined',
  title?: string,
  aspectRatio = 1.414,
  backgroundDataUrl: string | null = null
): MitschriftPage {
  return {
    pageNumber,
    title: (title || `Seite ${pageNumber}`).slice(0, BLUEPRINT_LIMITS.NOTE_TITLE_MAX),
    template,
    aspectRatio: Math.max(0.5, Math.min(2.6, aspectRatio || 1.414)),
    backgroundDataUrl: backgroundDataUrl || null,
    strokes: [],
    textBoxes: [],
    images: [],
  };
}

export function clampNoteTitle(raw: string, fallback = 'Neue Mitschrift'): string {
  const clean = (raw || '').trim().slice(0, BLUEPRINT_LIMITS.NOTE_TITLE_MAX);
  return clean || fallback;
}

export function clampPagesForStorage(pages: MitschriftPage[]): MitschriftPage[] {
  return pages.slice(0, BLUEPRINT_LIMITS.NOTE_PAGES_MAX).map((page, idx) => {
    const strokes: WorksheetStroke[] = (Array.isArray(page.strokes) ? page.strokes : [])
      .slice(-BLUEPRINT_LIMITS.NOTE_STROKES_MAX)
      .map((s) => ({
        id: String(s.id || `st-${idx}`).slice(0, 64),
        tool: normalizeStrokeTool(s.tool),
        color: String(s.color || '#0b2545').slice(0, 24),
        widthRatio: Number.isFinite(s.widthRatio) ? s.widthRatio : 0.0036,
        points: Array.isArray(s.points)
          ? s.points.slice(0, 600).map((pt) => ({
              x: Number(pt.x.toFixed(4)),
              y: Number(pt.y.toFixed(4)),
              p: Number((pt.p || 0.5).toFixed(2)),
            }))
          : [],
        shape: s.shape || 'freehand',
      }));

    const textBoxes: WorksheetTextBox[] = (
      Array.isArray(page.textBoxes) ? page.textBoxes : []
    )
      .slice(0, BLUEPRINT_LIMITS.NOTE_TEXTBOXES_MAX)
      .map((tb) => ({
        id: String(tb.id || 'tb').slice(0, 64),
        x: Number(Math.min(0.95, Math.max(0.01, tb.x || 0.05)).toFixed(4)),
        y: Number(Math.min(0.95, Math.max(0.01, tb.y || 0.05)).toFixed(4)),
        text: String(tb.text || '').slice(0, 600),
        color: String(tb.color || '#0b2545').slice(0, 24),
        fontSizeRatio: Number.isFinite(tb.fontSizeRatio) ? tb.fontSizeRatio : 0.017,
      }));

    const images: MitschriftImageLayer[] = (Array.isArray(page.images) ? page.images : [])
      .slice(0, BLUEPRINT_LIMITS.NOTE_IMAGES_MAX)
      .filter(
        (img) =>
          typeof img?.dataUrl === 'string' &&
          img.dataUrl.length <= BLUEPRINT_LIMITS.NOTE_IMAGE_MAX_CHARS
      )
      .map((img) => ({
        id: String(img.id || 'img').slice(0, 64),
        x: Number(Math.min(0.9, Math.max(0, img.x || 0.1)).toFixed(4)),
        y: Number(Math.min(0.9, Math.max(0, img.y || 0.1)).toFixed(4)),
        w: Number(Math.min(0.95, Math.max(0.08, img.w || 0.45)).toFixed(4)),
        h: Number(Math.min(0.95, Math.max(0.08, img.h || 0.35)).toFixed(4)),
        dataUrl: img.dataUrl,
      }));

    const bg =
      typeof page.backgroundDataUrl === 'string' &&
      page.backgroundDataUrl.length > 0 &&
      page.backgroundDataUrl.length <= BLUEPRINT_LIMITS.NOTE_BG_MAX_CHARS
        ? page.backgroundDataUrl
        : null;

    return {
      pageNumber: idx + 1,
      title: (page.title || `Seite ${idx + 1}`).trim().slice(0, BLUEPRINT_LIMITS.NOTE_TITLE_MAX) || `Seite ${idx + 1}`,
      template: page.template || 'lined',
      aspectRatio: Math.max(0.5, Math.min(2.6, page.aspectRatio || 1.414)),
      backgroundDataUrl: bg,
      strokes,
      textBoxes,
      images,
    };
  });
}

export function generateNoteId(): string {
  const ts = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 8);
  return `note_${ts}_${rand}`;
}

export function readLocalNotesList(): StudentNoteDoc[] {
  const raw = safeGetLocal(LOCAL_NOTES_META_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StudentNoteDoc[]) : [];
  } catch {
    return [];
  }
}

export function readLocalNotePages(noteId: string): MitschriftPage[] | null {
  const raw = safeGetLocal(`${LOCAL_NOTE_PAGES_PREFIX}${noteId}`);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as MitschriftPage[]) : null;
  } catch {
    return null;
  }
}

export function saveLocalNote(note: StudentNoteDoc, pages: MitschriftPage[]): void {
  const list = readLocalNotesList();
  const nextMeta: StudentNoteDoc = {
    ...note,
    pageCount: Math.max(1, pages.length),
    updatedAtMs: Date.now(),
  };
  const idx = list.findIndex((n) => n.id === note.id);
  if (idx >= 0) {
    list[idx] = nextMeta;
  } else {
    list.unshift(nextMeta);
  }
  safeSetLocal(LOCAL_NOTES_META_KEY, JSON.stringify(list.slice(0, 60)));
  safeSetLocal(
    `${LOCAL_NOTE_PAGES_PREFIX}${note.id}`,
    JSON.stringify(clampPagesForStorage(pages))
  );
}

export function deleteLocalNote(noteId: string): void {
  const list = readLocalNotesList().filter((n) => n.id !== noteId);
  safeSetLocal(LOCAL_NOTES_META_KEY, JSON.stringify(list));
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(`${LOCAL_NOTE_PAGES_PREFIX}${noteId}`);
    }
  } catch {
    // ignore storage errors
  }
}

export function filterNotesBySubject(
  notes: readonly StudentNoteDoc[],
  subject: SubjectId
): StudentNoteDoc[] {
  return notes
    .filter((n) => n.subject === subject)
    .sort((a, b) => (b.updatedAtMs || 0) - (a.updatedAtMs || 0));
}
