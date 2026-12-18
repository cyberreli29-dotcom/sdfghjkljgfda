import crypto from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(crypto.scrypt);

export type TeacherSubjectId =
  | 'anatomie'
  | 'chemie'
  | 'biologie'
  | 'mathematik'
  | 'physik'
  | 'englisch';

export interface TeacherSubjectMeta {
  id: TeacherSubjectId;
  label: string;
}

export const TEACHER_SUBJECTS: TeacherSubjectMeta[] = [
  { id: 'anatomie', label: 'Anatomie' },
  { id: 'chemie', label: 'Chemie' },
  { id: 'biologie', label: 'Biologie' },
  { id: 'mathematik', label: 'Mathematik' },
  { id: 'physik', label: 'Physik' },
  { id: 'englisch', label: 'Englisch' },
];

export const TEACHER_SUBJECT_LABELS: Record<TeacherSubjectId, string> = {
  anatomie: 'Anatomie',
  chemie: 'Chemie',
  biologie: 'Biologie',
  mathematik: 'Mathematik',
  physik: 'Physik',
  englisch: 'Englisch',
};

interface HashedTeacherCredential {
  teacherName: string;
  saltHex: string;
  hashHex: string;
}

const DEFAULT_TEACHER_HASHES: Record<TeacherSubjectId, HashedTeacherCredential[]> = {
  anatomie: [
    {
      teacherName: 'Thialer',
      saltHex: '6155c3ff9236a756a1f23f8ee427065d',
      hashHex: 'e67465a3500be11b72d9f23d059a9d49db212645737a4e1bf650035509fa75b6',
    },
  ],
  chemie: [
    {
      teacherName: 'Huber',
      saltHex: 'f2489c9ed78de0286208a8fa363188f9',
      hashHex: 'ebd4d0661f62b321a98f3b9743e1f30b6990754d83c5d7f732f41917eb47a257',
    },
  ],
  biologie: [
    {
      teacherName: 'Covi',
      saltHex: '79dbc5cb6e44f1f5ec1d2830bbbe77da',
      hashHex: '774e5723ff43933db217060077d2d03f0c55f66dbe6e3fe6f2252d21db94bad2',
    },
    {
      teacherName: 'Schaffler',
      saltHex: '2225130d314398b198a4e9daff32bf13',
      hashHex: '7d25caeafa4cb4d2dfb89f5104cc4f76fed955e086afc2f064c05f428618e6bd',
    },
  ],
  mathematik: [
    {
      teacherName: 'Moro',
      saltHex: 'd5cf11fce4d58d16fcd9924b8be323a5',
      hashHex: '915dd1e56d7ec884854fb4baada5743c71c5033ca0bece6e870d52861f2fc839',
    },
  ],
  physik: [
    {
      teacherName: 'Moro',
      saltHex: 'de159972065e08b52946a8217fa1f8c5',
      hashHex: 'f8fcdd7e0b971e4a680de639243e58871f175791ca9aa4cf48255594a6c2626e',
    },
  ],
  englisch: [
    {
      teacherName: 'Yamal',
      saltHex: 'b1f124d69712147d6bd255610e3fa1cb',
      hashHex: 'db268a4caf0aa3b699fc3520d98ce8993ca3c6f594001682abb84d67b15b7c96',
    },
  ],
};

export interface TeacherEmailBinding {
  subject: TeacherSubjectId;
  email: string;
  teacherName: string;
  updatedAtIso: string;
}

export type TeacherDirectoryMap = Partial<Record<TeacherSubjectId, TeacherEmailBinding>>;

export interface TeacherSessionPayload {
  uid: string;
  subject: TeacherSubjectId;
  subjectLabel: string;
  teacherName: string;
  email: string;
  iatMs: number;
  expMs: number;
}

export const TEACHER_TOKEN_PREFIX = '3bt1_teacher.';
const DEFAULT_TOKEN_TTL_MS = 12 * 60 * 60 * 1000;

export function normalizeTeacherSubject(raw: unknown): TeacherSubjectId | null {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.trim().toLowerCase();
  switch (cleaned) {
    case 'anatomie':
      return 'anatomie';
    case 'chemie':
    case 'org_chemie':
    case 'ana_chemie':
      return 'chemie';
    case 'biologie':
      return 'biologie';
    case 'mathematik':
    case 'mathe':
      return 'mathematik';
    case 'physik':
      return 'physik';
    case 'englisch':
    case 'english':
      return 'englisch';
    default:
      return null;
  }
}

export function teacherOwnsSubjectId(
  teacherSubjects: readonly TeacherSubjectId[],
  subjectOrAlias: string | null | undefined
): boolean {
  if (!subjectOrAlias) return false;
  const normalizedTeacher = normalizeTeacherSubject(subjectOrAlias);
  if (!normalizedTeacher) return false;
  return teacherSubjects.includes(normalizedTeacher);
}

export function inferSubjectIdFromUnitId(unitId: unknown): string | null {
  if (typeof unitId !== 'string') return null;
  const cleaned = unitId.trim().toLowerCase();
  if (!cleaned) return null;
  if (cleaned.startsWith('anatomie-')) return 'anatomie';
  if (cleaned.startsWith('biologie-')) return 'biologie';
  if (cleaned.startsWith('org_chemie-')) return 'org_chemie';
  if (cleaned.startsWith('ana_chemie-')) return 'ana_chemie';
  if (cleaned.startsWith('mathe-')) return 'mathematik';
  if (cleaned.startsWith('physik-')) return 'physik';
  if (cleaned.startsWith('englisch-')) return 'englisch';
  return null;
}

export function resolveMaterialSubject(target: {
  subject?: string | null;
  unitId?: string | null;
}): string | null {
  if (typeof target.subject === 'string' && target.subject.trim()) {
    return target.subject.trim().toLowerCase();
  }
  return inferSubjectIdFromUnitId(target.unitId);
}

export function evaluateTeacherSubjectWrite(input: {
  role: 'admin' | 'teacher';
  matchedTeacherSubjects: readonly TeacherSubjectId[];
  requestedSubject: string | null;
  requestedUnitId: string | null;
}):
  | { ok: true; effectiveSubject: string | null }
  | { ok: false; statusCode: number; error: string } {
  const inferredUnitSubject = inferSubjectIdFromUnitId(input.requestedUnitId);
  const requestedSubject = input.requestedSubject
    ? input.requestedSubject.trim().toLowerCase()
    : null;

  if (requestedSubject && inferredUnitSubject && requestedSubject !== inferredUnitSubject) {
    return {
      ok: false,
      statusCode: 400,
      error: 'Gewähltes Fach und ausgewählte Lerneinheit passen nicht zusammen.',
    };
  }

  const effectiveSubject = requestedSubject || inferredUnitSubject;

  if (input.role === 'admin') {
    return { ok: true, effectiveSubject };
  }

  if (!effectiveSubject) {
    return {
      ok: false,
      statusCode: 403,
      error: 'Lehrkräfte können Unterlagen nur in ihren eigenen Unterrichtsfächern hinzufügen.',
    };
  }

  if (!teacherOwnsSubjectId(input.matchedTeacherSubjects, effectiveSubject)) {
    return {
      ok: false,
      statusCode: 403,
      error: 'Du kannst Unterlagen nur in deinen eigenen Unterrichtsfächern hinzufügen.',
    };
  }

  return { ok: true, effectiveSubject };
}

export function canCallerManageExistingMaterial(
  caller: {
    role: 'admin' | 'teacher';
    matchedTeacherSubjects: readonly TeacherSubjectId[];
  },
  item: {
    subject?: string | null;
    unitId?: string | null;
  }
): boolean {
  if (caller.role === 'admin') return true;
  const effectiveSubject = resolveMaterialSubject(item);
  return teacherOwnsSubjectId(caller.matchedTeacherSubjects, effectiveSubject);
}

export function validateTeacherEmail(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim().toLowerCase();
  if (trimmed.length < 5 || trimmed.length > 254) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return null;
  return trimmed;
}

function safeEqualStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function checkEnvOverridePasscode(
  subject: TeacherSubjectId,
  normalizedPass: string,
  envOverrideJson?: string
): { handled: boolean; teacherName: string | null } {
  if (!envOverrideJson?.trim()) {
    return { handled: false, teacherName: null };
  }
  try {
    const parsed = JSON.parse(envOverrideJson) as Record<string, string | string[]>;
    const custom = parsed[subject];
    const candidates = Array.isArray(custom)
      ? custom
      : typeof custom === 'string'
      ? [custom]
      : [];
    if (candidates.length === 0) {
      return { handled: false, teacherName: null };
    }
    for (const candidate of candidates) {
      if (typeof candidate !== 'string' || !candidate.trim()) continue;
      if (safeEqualStrings(normalizedPass, candidate.trim().toLowerCase())) {
        return { handled: true, teacherName: candidate.trim() };
      }
    }
    return { handled: true, teacherName: null };
  } catch {
    return { handled: false, teacherName: null };
  }
}

export function verifyTeacherPasscode(
  subject: TeacherSubjectId,
  rawPassword: unknown,
  envOverrideJson?: string
): string | null {
  if (typeof rawPassword !== 'string') return null;
  const trimmed = rawPassword.trim();
  if (!trimmed || trimmed.length > 80) return null;
  const normalized = trimmed.toLowerCase();

  const override = checkEnvOverridePasscode(subject, normalized, envOverrideJson);
  if (override.handled) {
    return override.teacherName;
  }

  const list = DEFAULT_TEACHER_HASHES[subject] || [];
  for (const entry of list) {
    const derived = crypto.scryptSync(normalized, entry.saltHex, 32);
    const expected = Buffer.from(entry.hashHex, 'hex');
    if (derived.length === expected.length && crypto.timingSafeEqual(derived, expected)) {
      return entry.teacherName;
    }
  }
  return null;
}

export async function verifyTeacherPasscodeAsync(
  subject: TeacherSubjectId,
  rawPassword: unknown,
  envOverrideJson?: string
): Promise<string | null> {
  if (typeof rawPassword !== 'string') return null;
  const trimmed = rawPassword.trim();
  if (!trimmed || trimmed.length > 80) return null;
  const normalized = trimmed.toLowerCase();

  const override = checkEnvOverridePasscode(subject, normalized, envOverrideJson);
  if (override.handled) {
    return override.teacherName;
  }

  const list = DEFAULT_TEACHER_HASHES[subject] || [];
  for (const entry of list) {
    const derived = (await scryptAsync(normalized, entry.saltHex, 32)) as Buffer;
    const expected = Buffer.from(entry.hashHex, 'hex');
    if (derived.length === expected.length && crypto.timingSafeEqual(derived, expected)) {
      return entry.teacherName;
    }
  }
  return null;
}

export function maskTeacherEmail(email: string): string {
  const cleaned = validateTeacherEmail(email);
  if (!cleaned) return '';
  const atIdx = cleaned.indexOf('@');
  if (atIdx <= 0) return '';
  const local = cleaned.slice(0, atIdx);
  const domain = cleaned.slice(atIdx + 1);
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}***@${domain}`;
}

export function resolveTeacherEmailForLogin(
  directory: TeacherDirectoryMap,
  subject: TeacherSubjectId,
  rawEmail: unknown,
  useSiblingEmail = false
): { ok: true; email: string } | { ok: false; error: string } {
  const provided = typeof rawEmail === 'string' ? rawEmail.trim() : '';
  if (provided) {
    const valid = validateTeacherEmail(provided);
    if (!valid) {
      return {
        ok: false,
        error: 'Bitte gib eine gültige Lehrer-E-Mail-Adresse ein.',
      };
    }
    return { ok: true, email: valid };
  }

  const saved = directory[subject]?.email;
  if (saved && validateTeacherEmail(saved)) {
    return { ok: true, email: saved };
  }

  if (useSiblingEmail && (subject === 'mathematik' || subject === 'physik')) {
    const siblingSubject: TeacherSubjectId =
      subject === 'mathematik' ? 'physik' : 'mathematik';
    const siblingEmail = directory[siblingSubject]?.email;
    if (siblingEmail && validateTeacherEmail(siblingEmail)) {
      return { ok: true, email: siblingEmail };
    }
  }

  return {
    ok: false,
    error: `Bitte füge zuerst einmalig eine Lehrer-E-Mail für ${TEACHER_SUBJECT_LABELS[subject]} hinzu.`,
  };
}

export function resolveTeacherSubjectsForEmail(
  directory: TeacherDirectoryMap,
  rawEmail: unknown
): TeacherSubjectId[] {
  const email = validateTeacherEmail(rawEmail);
  if (!email) return [];
  const matched: TeacherSubjectId[] = [];
  for (const subj of TEACHER_SUBJECTS) {
    const entry = directory[subj.id];
    if (entry?.email && entry.email.toLowerCase() === email) {
      matched.push(subj.id);
    }
  }
  return matched;
}

export function sanitizeTeacherDirectory(raw: unknown): TeacherDirectoryMap {
  if (!raw || typeof raw !== 'object') return {};
  const out: TeacherDirectoryMap = {};
  for (const subj of TEACHER_SUBJECTS) {
    const item = (raw as Record<string, unknown>)[subj.id];
    if (!item || typeof item !== 'object') continue;
    const rec = item as Partial<TeacherEmailBinding>;
    const validEmail = validateTeacherEmail(rec.email);
    if (!validEmail) continue;
    out[subj.id] = {
      subject: subj.id,
      email: validEmail,
      teacherName:
        typeof rec.teacherName === 'string' && rec.teacherName.trim()
          ? rec.teacherName.trim().slice(0, 40)
          : '',
      updatedAtIso:
        typeof rec.updatedAtIso === 'string' && rec.updatedAtIso.trim()
          ? rec.updatedAtIso
          : new Date().toISOString(),
    };
  }
  return out;
}

export function maskTeacherDirectory(dir: TeacherDirectoryMap): TeacherDirectoryMap {
  const out: TeacherDirectoryMap = {};
  for (const subj of TEACHER_SUBJECTS) {
    const item = dir[subj.id];
    if (!item?.email) continue;
    const masked = maskTeacherEmail(item.email);
    if (!masked) continue;
    out[subj.id] = {
      ...item,
      email: masked,
    };
  }
  return out;
}

export function mintTeacherSessionToken(
  input: {
    subject: TeacherSubjectId;
    teacherName: string;
    email: string;
  },
  secret: Buffer,
  nowMs = Date.now(),
  ttlMs = DEFAULT_TOKEN_TTL_MS
): { token: string; session: TeacherSessionPayload } {
  const payload: TeacherSessionPayload = {
    uid: `teacher_${input.subject}`,
    subject: input.subject,
    subjectLabel: TEACHER_SUBJECT_LABELS[input.subject],
    teacherName: input.teacherName,
    email: input.email,
    iatMs: nowMs,
    expMs: nowMs + ttlMs,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  return {
    token: `${TEACHER_TOKEN_PREFIX}${encoded}.${sig}`,
    session: payload,
  };
}

export function verifyTeacherSessionToken(
  token: string,
  secret: Buffer,
  nowMs = Date.now()
): TeacherSessionPayload | null {
  if (!token.startsWith(TEACHER_TOKEN_PREFIX)) return null;
  const rest = token.slice(TEACHER_TOKEN_PREFIX.length);
  const dotIdx = rest.indexOf('.');
  if (dotIdx <= 0) return null;
  const encoded = rest.slice(0, dotIdx);
  const providedSig = rest.slice(dotIdx + 1);
  if (!encoded || !providedSig) return null;

  const expectedSig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  if (!safeEqualStrings(providedSig, expectedSig)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as Partial<TeacherSessionPayload>;
    const subject = normalizeTeacherSubject(parsed.subject);
    const email = validateTeacherEmail(parsed.email);
    if (
      !subject ||
      !email ||
      typeof parsed.uid !== 'string' ||
      typeof parsed.teacherName !== 'string' ||
      typeof parsed.expMs !== 'number' ||
      parsed.expMs <= nowMs
    ) {
      return null;
    }
    return {
      uid: parsed.uid,
      subject,
      subjectLabel: TEACHER_SUBJECT_LABELS[subject],
      teacherName: parsed.teacherName,
      email,
      iatMs: typeof parsed.iatMs === 'number' ? parsed.iatMs : 0,
      expMs: parsed.expMs,
    };
  } catch {
    return null;
  }
}
