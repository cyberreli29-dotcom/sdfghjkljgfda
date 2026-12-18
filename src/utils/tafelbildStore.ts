import type {
  LessonSlideQuestion,
  MitschriftPage,
  SubjectId,
  TafelbildDoc,
} from '../types';
import { getAdminBearerToken } from './adminAuthToken';
import { safeGetLocal, safeSetLocal } from './storage';

const LOCAL_TAFELBILD_KEY = '3bt1_local_tafelbilder_v1';

function readLocalTafelbilder(): TafelbildDoc[] {
  const raw = safeGetLocal(LOCAL_TAFELBILD_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as TafelbildDoc[]) : [];
  } catch {
    return [];
  }
}

function writeLocalTafelbilder(items: TafelbildDoc[]): void {
  safeSetLocal(LOCAL_TAFELBILD_KEY, JSON.stringify(items.slice(0, 30)));
}

export async function fetchTafelbilder(deckId?: string): Promise<TafelbildDoc[]> {
  const local = readLocalTafelbilder().filter((t) => !deckId || t.deckId === deckId);
  try {
    const qs = deckId ? `?deckId=${encodeURIComponent(deckId)}&t=${Date.now()}` : `?t=${Date.now()}`;
    const res = await fetch(`/api/lesson/tafelbilder${qs}`, { cache: 'no-store' });
    const ct = (res.headers.get('content-type') || '').toLowerCase();
    if (!res.ok || !ct.includes('application/json')) {
      return local;
    }
    const data = (await res.json()) as { items?: TafelbildDoc[] };
    const remote = Array.isArray(data.items) ? data.items : [];
    const seen = new Set(remote.map((r) => r.id));
    return [...remote, ...local.filter((l) => !seen.has(l.id))].sort(
      (a, b) => (b.updatedAtMs || 0) - (a.updatedAtMs || 0)
    );
  } catch {
    return local;
  }
}

export async function saveTafelbild(input: {
  id?: string;
  deckId: string;
  deckTitle: string;
  subject: SubjectId;
  slideNumber: number;
  title: string;
  authorUid: string;
  authorName: string;
  isTeacherCreated: boolean;
  pages: MitschriftPage[];
}): Promise<{ doc: TafelbildDoc; persistedOnWebsite: boolean }> {
  const token = await getAdminBearerToken();
  const nowMs = Date.now();
  const localFallback: TafelbildDoc = {
    id: input.id || `tb_${nowMs.toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    deckId: input.deckId,
    deckTitle: input.deckTitle,
    subject: input.subject,
    slideNumber: input.slideNumber,
    title: input.title,
    authorUid: input.authorUid,
    authorName: input.authorName,
    isTeacherCreated: input.isTeacherCreated,
    pages: input.pages,
    createdAtMs: nowMs,
    updatedAtMs: nowMs,
  };

  if (token) {
    try {
      const res = await fetch('/api/lesson/tafelbilder', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(input),
      });
      if (res.ok) {
        const json = (await res.json()) as { item?: TafelbildDoc };
        if (json.item) {
          // Remove any stale local-only copy with same id
          writeLocalTafelbilder(
            readLocalTafelbilder().filter((item) => item.id !== json.item!.id)
          );
          return { doc: json.item, persistedOnWebsite: true };
        }
      } else if (res.status === 401 || res.status === 403) {
        // Fall through to local fallback for guests / expired sessions
      } else {
        const errJson = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(errJson.error || 'Tafelbild konnte nicht gespeichert werden.');
      }
    } catch (err) {
      if (err instanceof Error && err.message.includes('Tafelbild')) {
        throw err;
      }
    }
  }

  const list = readLocalTafelbilder().filter((item) => item.id !== localFallback.id);
  writeLocalTafelbilder([localFallback, ...list]);
  return { doc: localFallback, persistedOnWebsite: false };
}

export async function deleteTafelbild(id: string): Promise<void> {
  writeLocalTafelbilder(readLocalTafelbilder().filter((item) => item.id !== id));
  const token = await getAdminBearerToken();
  if (!token) return;
  const res = await fetch(`/api/lesson/tafelbilder/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok && res.status !== 404) {
    const errJson = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(errJson.error || 'Tafelbild konnte nicht gelöscht werden.');
  }
}

export async function fetchCustomSlideQuestions(
  deckId: string
): Promise<Record<number, LessonSlideQuestion[]>> {
  try {
    const res = await fetch(
      `/api/lesson/slide-questions?deckId=${encodeURIComponent(deckId)}&t=${Date.now()}`,
      { cache: 'no-store' }
    );
    const ct = (res.headers.get('content-type') || '').toLowerCase();
    if (!res.ok || !ct.includes('application/json')) return {};
    const data = (await res.json()) as { questions?: LessonSlideQuestion[] };
    const map: Record<number, LessonSlideQuestion[]> = {};
    for (const q of data.questions || []) {
      if (!map[q.slideNumber]) map[q.slideNumber] = [];
      map[q.slideNumber].push(q);
    }
    return map;
  } catch {
    return {};
  }
}

export async function saveCustomSlideQuestions(
  deckId: string,
  questions: LessonSlideQuestion[]
): Promise<Record<number, LessonSlideQuestion[]>> {
  const token = await getAdminBearerToken();
  if (!token) {
    throw new Error('Bitte als Lehrkraft oder Admin anmelden.');
  }
  const res = await fetch(`/api/lesson/slide-questions/${encodeURIComponent(deckId)}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ questions }),
  });
  if (!res.ok) {
    const errJson = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(errJson.error || 'Fragen konnten nicht gespeichert werden.');
  }
  const data = (await res.json()) as { questions?: LessonSlideQuestion[] };
  const map: Record<number, LessonSlideQuestion[]> = {};
  for (const q of data.questions || []) {
    if (!map[q.slideNumber]) map[q.slideNumber] = [];
    map[q.slideNumber].push(q);
  }
  return map;
}
