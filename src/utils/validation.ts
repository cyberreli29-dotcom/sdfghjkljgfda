import type { DonationItem, ModerationStatus, SubjectId, TestItem, UserSanctionInfo } from '../types';
import { SUBJECT_MAP } from '../constants/subjects';

export const BLUEPRINT_LIMITS = {
  ID_MAX: 128,
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  USERNAME_MAX: 24,
  TITLE_TEXT_MAX: 32,
  EMAIL_MAX: 254,
  TEST_TITLE_MAX: 120,
  TEST_DATE_MAX: 40,
  TEST_DESC_MAX: 500,
  TEST_CONTENT_MAX: 8000,
  DONATION_NOTE_MAX: 240,
  DONATION_SENDER_MAX: 64,
  DONATION_MAX_IMAGES: 4,
  DONATION_IMAGE_MAX_CHARS: 250000,
  MODERATION_REASON_MAX: 200,
  ACTIVITY_DETAILS_MAX: 240,
  CHAT_TEXT_MAX: 500,
  COMPLETED_ITEMS_MAX: 20,
  COMPLETED_ITEM_TEXT_MAX: 80,
  NOTE_TITLE_MAX: 100,
  NOTE_PAGES_MAX: 40,
  NOTE_STROKES_MAX: 450,
  NOTE_TEXTBOXES_MAX: 60,
  NOTE_IMAGES_MAX: 6,
  NOTE_BG_MAX_CHARS: 260000,
  NOTE_IMAGE_MAX_CHARS: 180000,
} as const;

export function isValidDocId(id: string): boolean {
  return (
    typeof id === 'string' &&
    id.length >= 1 &&
    id.length <= BLUEPRINT_LIMITS.ID_MAX &&
    BLUEPRINT_LIMITS.ID_PATTERN.test(id)
  );
}

export function validateEmailInput(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) return 'Bitte gib deine E-Mail-Adresse ein.';
  if (trimmed.length > BLUEPRINT_LIMITS.EMAIL_MAX) {
    return 'Diese E-Mail-Adresse ist zu lang.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return 'Bitte gib eine gültige E-Mail-Adresse ein.';
  }
  return null;
}

export function validatePasswordInput(password: string, isRegister: boolean): string | null {
  if (!password) return 'Bitte gib ein Passwort ein.';
  if (isRegister && password.length < 6) {
    return 'Das Passwort muss mindestens 6 Zeichen lang sein.';
  }
  return null;
}

export function validateUsernameInput(username: string): string | null {
  const trimmed = username.trim();
  if (!trimmed) return 'Bitte gib einen Benutzernamen ein.';
  if (trimmed.length > BLUEPRINT_LIMITS.USERNAME_MAX) {
    return `Der Benutzername darf maximal ${BLUEPRINT_LIMITS.USERNAME_MAX} Zeichen lang sein.`;
  }
  return null;
}

export function deriveDefaultUsername(emailOrName: string | null | undefined): string {
  const raw = (emailOrName || '').trim();
  if (!raw) return 'Schüler';
  const base = raw.includes('@') ? raw.split('@')[0] : raw;
  const cleaned = base.trim().slice(0, BLUEPRINT_LIMITS.USERNAME_MAX);
  return cleaned || 'Schüler';
}

export function isValidSubjectId(subject: string): subject is SubjectId {
  return Object.prototype.hasOwnProperty.call(SUBJECT_MAP, subject);
}

export function validateTestInput(input: {
  title: string;
  subject: string;
  date: string;
  desc: string;
  summary: string;
  tasks: string;
  mindmap: string;
}): string | null {
  if (!input.title.trim()) return 'Bitte gib einen Titel für den Test ein.';
  if (input.title.trim().length > BLUEPRINT_LIMITS.TEST_TITLE_MAX) {
    return `Titel darf maximal ${BLUEPRINT_LIMITS.TEST_TITLE_MAX} Zeichen lang sein.`;
  }
  if (!isValidSubjectId(input.subject)) return 'Bitte wähle ein gültiges Fach aus.';
  if (!input.date.trim()) return 'Bitte gib ein Datum an.';
  if (input.date.trim().length > BLUEPRINT_LIMITS.TEST_DATE_MAX) {
    return `Datum darf maximal ${BLUEPRINT_LIMITS.TEST_DATE_MAX} Zeichen lang sein.`;
  }
  if (!input.desc.trim()) return 'Bitte gib eine kurze Beschreibung ein.';
  if (input.desc.trim().length > BLUEPRINT_LIMITS.TEST_DESC_MAX) {
    return `Beschreibung darf maximal ${BLUEPRINT_LIMITS.TEST_DESC_MAX} Zeichen lang sein.`;
  }
  if (
    input.summary.length > BLUEPRINT_LIMITS.TEST_CONTENT_MAX ||
    input.tasks.length > BLUEPRINT_LIMITS.TEST_CONTENT_MAX ||
    input.mindmap.length > BLUEPRINT_LIMITS.TEST_CONTENT_MAX
  ) {
    return `Zusammenfassung, Aufgaben und Mindmap dürfen jeweils maximal ${BLUEPRINT_LIMITS.TEST_CONTENT_MAX} Zeichen lang sein.`;
  }
  return null;
}

export function validateDonationInput(input: {
  subject: string;
  note: string;
  images: string[];
}): string | null {
  if (!isValidSubjectId(input.subject)) {
    return 'Bitte wähle zuerst ein Fach aus.';
  }
  if (input.note.trim().length > BLUEPRINT_LIMITS.DONATION_NOTE_MAX) {
    return `Die Bemerkung darf maximal ${BLUEPRINT_LIMITS.DONATION_NOTE_MAX} Zeichen lang sein.`;
  }
  if (!Array.isArray(input.images) || input.images.length === 0) {
    return 'Bitte lade mindestens ein Foto deiner Mitschriften hoch.';
  }
  if (input.images.length > BLUEPRINT_LIMITS.DONATION_MAX_IMAGES) {
    return `Maximal ${BLUEPRINT_LIMITS.DONATION_MAX_IMAGES} Fotos pro Spende erlaubt.`;
  }
  for (const img of input.images) {
    if (typeof img !== 'string' || img.length > BLUEPRINT_LIMITS.DONATION_IMAGE_MAX_CHARS) {
      return 'Eines der Fotos ist zu groß. Bitte wähle ein kleineres Bild.';
    }
  }
  return null;
}

export function filterTestsBySubject(
  tests: TestItem[],
  subject: SubjectId | 'all'
): TestItem[] {
  if (subject === 'all') return tests;
  return tests.filter((t) => t.subject === subject);
}

export function filterDonationsBySubject(
  donations: DonationItem[],
  subject: SubjectId | 'all'
): DonationItem[] {
  if (subject === 'all') return donations;
  return donations.filter((d) => d.subject === subject);
}

export function isUnauthorizedDomainError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    String((error as { code?: string }).code) === 'auth/unauthorized-domain'
  );
}

export function mapFirebaseAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: string }).code)
      : '';

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'E-Mail oder Passwort ist falsch. Bitte überprüfe deine Eingabe.';
    case 'auth/email-already-in-use':
      return 'Für diese E-Mail-Adresse existiert bereits ein Account. Melde dich direkt an.';
    case 'auth/weak-password':
      return 'Das Passwort ist zu schwach (mindestens 6 Zeichen).';
    case 'auth/invalid-email':
      return 'Bitte gib eine gültige E-Mail-Adresse ein.';
    case 'auth/too-many-requests':
      return 'Zu viele Versuche. Bitte warte kurz und versuche es erneut.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Google-Anmeldung wurde abgebrochen.';
    case 'auth/popup-blocked':
      return 'Das Google-Anmeldefenster wurde vom Browser blockiert. Bitte erlaube Pop-ups für diese Seite und versuche es erneut.';
    case 'auth/operation-not-allowed':
      return 'E-Mail/Passwort-Login ist in der Firebase Console noch nicht aktiviert (Authentication → Sign-in method → E-Mail/Passwort aktivieren).';
    case 'auth/unauthorized-domain': {
      const host =
        typeof window !== 'undefined' && window.location?.hostname
          ? window.location.hostname
          : '';
      return host
        ? `Diese Domain (${host}) ist in Firebase Authentication noch nicht freigeschaltet (Authorized domains).`
        : 'Diese Domain ist in Firebase Authentication noch nicht freigeschaltet (Authorized domains).';
    }
    default:
      return error instanceof Error
        ? error.message
        : 'Anmeldung fehlgeschlagen. Bitte versuche es erneut.';
  }
}

export function formatDurationGerman(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(Number.isFinite(totalSeconds) ? totalSeconds : 0));
  if (safe < 60) {
    return `${safe} Sek.`;
  }
  const totalMinutes = Math.floor(safe / 60);
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hours === 0) {
    return `${totalMinutes} Min.`;
  }
  return mins > 0 ? `${hours} Std. ${mins} Min.` : `${hours} Std.`;
}

export function formatRelativeActivity(
  lastActiveMs: number | null,
  nowMs: number = Date.now()
): { label: string; isOnline: boolean } {
  if (!lastActiveMs || !Number.isFinite(lastActiveMs)) {
    return { label: 'Noch keine Aktivität', isOnline: false };
  }
  const diffSec = Math.max(0, Math.floor((nowMs - lastActiveMs) / 1000));
  if (diffSec <= 180) {
    return { label: 'Gerade online', isOnline: true };
  }
  if (diffSec < 3600) {
    return { label: `Vor ${Math.floor(diffSec / 60)} Min. aktiv`, isOnline: false };
  }
  if (diffSec < 86400) {
    return { label: `Vor ${Math.floor(diffSec / 3600)} Std. aktiv`, isOnline: false };
  }
  const dateStr = new Intl.DateTimeFormat('de-DE', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(lastActiveMs));
  return { label: dateStr, isOnline: false };
}

export function evaluateUserSanction(
  status: ModerationStatus | undefined,
  timeoutUntilMs: number | null | undefined,
  reason: string | undefined,
  nowMs: number = Date.now()
): UserSanctionInfo {
  const cleanReason = (reason || '').trim();
  if (status === 'banned') {
    return { status: 'banned', timeoutUntilMs: null, reason: cleanReason };
  }
  if (
    status === 'timeout' &&
    typeof timeoutUntilMs === 'number' &&
    Number.isFinite(timeoutUntilMs) &&
    timeoutUntilMs > nowMs
  ) {
    return { status: 'timeout', timeoutUntilMs, reason: cleanReason };
  }
  return { status: 'active', timeoutUntilMs: null, reason: '' };
}

export function formatTimeoutRemaining(
  untilMs: number,
  nowMs: number = Date.now()
): string {
  const diffSec = Math.max(0, Math.ceil((untilMs - nowMs) / 1000));
  if (diffSec <= 0) return 'Abgelaufen';
  const days = Math.floor(diffSec / 86400);
  const hours = Math.floor((diffSec % 86400) / 3600);
  const mins = Math.floor((diffSec % 3600) / 60);
  if (days > 0) return `${days} T. ${hours} Std.`;
  if (hours > 0) return `${hours} Std. ${mins} Min.`;
  if (mins > 0) return `${mins} Min.`;
  return `${diffSec} Sek.`;
}

export function validateChatMessageInput(text: string): string | null {
  const trimmed = text.trim();
  if (!trimmed) {
    return 'Bitte gib zuerst eine Nachricht ein.';
  }
  if (trimmed.length > BLUEPRINT_LIMITS.CHAT_TEXT_MAX) {
    return `Die Nachricht darf maximal ${BLUEPRINT_LIMITS.CHAT_TEXT_MAX} Zeichen lang sein.`;
  }
  return null;
}

export function generateChronoChatId(nowMs: number = Date.now()): string {
  const safeMs = Math.max(0, Math.floor(nowMs));
  const padded = String(safeMs).padStart(14, '0');
  const suffix = Math.random().toString(36).slice(2, 8).padEnd(6, '0');
  return `msg_${padded}_${suffix}`;
}

export function sanitizeCompletedItems(items: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of items) {
    if (typeof raw !== 'string') continue;
    const clean = raw.trim().slice(0, BLUEPRINT_LIMITS.COMPLETED_ITEM_TEXT_MAX);
    if (!clean || seen.has(clean)) continue;
    seen.add(clean);
    result.push(clean);
    if (result.length >= BLUEPRINT_LIMITS.COMPLETED_ITEMS_MAX) break;
  }
  return result;
}



