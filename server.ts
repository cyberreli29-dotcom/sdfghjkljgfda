import 'dotenv/config';
import crypto from 'node:crypto';
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import express, { type NextFunction, type Request, type Response } from 'express';
import { WebSocketServer, type WebSocket } from 'ws';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import {
  ALLOWED_AUDIO_EXTENSIONS,
  MAX_AUDIO_SIZE_BYTES,
  MAX_CHUNK_BYTES,
  hasValidAudioSignature,
  isValidUnitId,
  isValidUploadId,
  resolveContainedPath,
  validateChunkInitRequest,
} from './server/audioUploadPolicy.ts';
import {
  type AdminMaterialItem,
  type AllowedMaterialExtension,
  type MaterialCategory,
  type MaterialVisibility,
  buildSafeStoredMaterialName,
  filterMaterialsForRole,
  isValidMaterialId,
  isValidMaterialSignature,
  normalizeMaterialVisibility,
  normalizeOptionalSubjectId,
  normalizeOptionalUnitId,
  sanitizeMaterialUrl,
  validateMaterialChunkInitRequest,
} from './server/adminMediaPolicy.ts';
import {
  TEACHER_TOKEN_PREFIX,
  type TeacherDirectoryMap,
  type TeacherSubjectId,
  canCallerManageExistingMaterial,
  evaluateTeacherSubjectWrite,
  inferSubjectIdFromUnitId,
  maskTeacherDirectory,
  mintTeacherSessionToken,
  normalizeTeacherSubject,
  resolveTeacherEmailForLogin,
  resolveTeacherSubjectsForEmail,
  sanitizeTeacherDirectory,
  teacherOwnsSubjectId,
  verifyTeacherPasscodeAsync,
  verifyTeacherSessionToken,
} from './server/teacherPolicy.ts';
import {
  isValidTafelbildId,
  sanitizeDeckId,
  sanitizeSlideQuestionsPayload,
  validateAndBuildTafelbildDoc,
} from './server/tafelbildPolicy.ts';
import { LiveQuizEngine } from './server/liveQuizEngine.ts';
import type { LessonSlideQuestion, QuizRoomPublicState, TafelbildDoc } from './src/types.ts';

const execFileAsync = promisify(execFile);

const ROOT_DIR = process.cwd();
const AUDIO_DIR = path.resolve(ROOT_DIR, 'public', 'assets', 'audio');
const MATERIALS_DIR = path.resolve(ROOT_DIR, 'public', 'assets', 'materials');
const MATERIALS_MANIFEST_PATH = path.resolve(MATERIALS_DIR, 'materials.manifest.json');
const TEACHER_DATA_DIR = path.resolve(ROOT_DIR, 'server', 'data');
const TEACHER_DIRECTORY_PATH = path.resolve(TEACHER_DATA_DIR, 'teacher-emails.json');
const TAFELBILD_PATH = path.resolve(TEACHER_DATA_DIR, 'tafelbilder.json');
const LESSON_QUESTIONS_PATH = path.resolve(TEACHER_DATA_DIR, 'lesson-questions.json');
const DIST_DIR = path.resolve(ROOT_DIR, 'dist');
const UPLOAD_TMP_ROOT = path.resolve(os.tmpdir(), '3bt1-audio-uploads');
const MATERIAL_TMP_ROOT = path.resolve(os.tmpdir(), '3bt1-material-uploads');
const BOOTSTRAPPED_ADMIN_EMAIL = 'cyber.reli29@gmail.com';
const STALE_UPLOAD_MS = 30 * 60 * 1000;
const TEACHER_SESSION_SECRET: Buffer = process.env.TEACHER_SESSION_SECRET?.trim()
  ? crypto.createHash('sha256').update(process.env.TEACHER_SESSION_SECRET.trim()).digest()
  : crypto.randomBytes(32);

interface FirebaseAppletConfig {
  projectId: string;
  firestoreDatabaseId: string;
}

interface ServerAudioMeta {
  unitId: string;
  url: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  durationSec: number | null;
  uploadedAtIso: string;
  uploadedByEmail: string;
}

interface PendingUploadMeta {
  uploadId: string;
  unitId: string;
  ownerUid: string;
  ownerEmail: string;
  fileName: string;
  ext: string;
  mimeType: string;
  fileSize: number;
  totalChunks: number;
  createdAtMs: number;
}

interface PendingMaterialUploadMeta {
  uploadId: string;
  materialId: string;
  ownerUid: string;
  ownerEmail: string;
  title: string;
  description: string;
  subject: string | null;
  unitId: string | null;
  visibility: MaterialVisibility;
  fileName: string;
  ext: AllowedMaterialExtension;
  category: MaterialCategory;
  mimeType: string;
  fileSize: number;
  totalChunks: number;
  createdAtMs: number;
}

interface VerifiedAdmin {
  uid: string;
  email: string;
  role: 'admin' | 'teacher';
  teacherSubject?: TeacherSubjectId;
  matchedTeacherSubjects: TeacherSubjectId[];
}

function loadFirebaseConfig(): FirebaseAppletConfig {
  const cfgPath = path.resolve(ROOT_DIR, 'firebase-applet-config.json');
  const raw = JSON.parse(fs.readFileSync(cfgPath, 'utf8')) as Partial<FirebaseAppletConfig>;
  if (!raw.projectId || !raw.firestoreDatabaseId) {
    throw new Error('Missing projectId or firestoreDatabaseId in firebase-applet-config.json');
  }
  return {
    projectId: raw.projectId,
    firestoreDatabaseId: raw.firestoreDatabaseId,
  };
}

const FIREBASE_CONFIG = loadFirebaseConfig();
const adminApp = getApps().length
  ? getApp()
  : initializeApp({ projectId: FIREBASE_CONFIG.projectId });

async function verifyAdminRequest(req: Request): Promise<VerifiedAdmin> {
  const authHeader = req.headers.authorization || '';
  const match = /^Bearer\s+(.+)$/i.exec(authHeader.trim());
  if (!match) {
    const err = new Error('Anmeldung erforderlich.');
    (err as Error & { statusCode?: number }).statusCode = 401;
    throw err;
  }

  const idToken = match[1];
  const teacherDir = await readTeacherDirectory();

  if (idToken.startsWith(TEACHER_TOKEN_PREFIX)) {
    const teacher = verifyTeacherSessionToken(idToken, TEACHER_SESSION_SECRET);
    if (!teacher) {
      const err = new Error('Lehrer-Sitzung abgelaufen oder ungültig. Bitte neu anmelden.');
      (err as Error & { statusCode?: number }).statusCode = 401;
      throw err;
    }
    const matched = resolveTeacherSubjectsForEmail(teacherDir, teacher.email);
    if (!matched.includes(teacher.subject)) {
      matched.unshift(teacher.subject);
    }
    return {
      uid: teacher.uid,
      email: teacher.email,
      role: 'teacher',
      teacherSubject: teacher.subject,
      matchedTeacherSubjects: matched,
    };
  }

  let decoded;
  try {
    decoded = await getAuth(adminApp).verifyIdToken(idToken);
  } catch {
    const err = new Error('Sitzungstoken ungültig oder abgelaufen.');
    (err as Error & { statusCode?: number }).statusCode = 401;
    throw err;
  }

  if (decoded.email_verified !== true) {
    const err = new Error('E-Mail-Adresse ist noch nicht bestätigt.');
    (err as Error & { statusCode?: number }).statusCode = 403;
    throw err;
  }

  const email = (decoded.email || '').trim().toLowerCase();
  const matchedTeacherSubjects = resolveTeacherSubjectsForEmail(teacherDir, email);

  if (email === BOOTSTRAPPED_ADMIN_EMAIL) {
    return { uid: decoded.uid, email, role: 'admin', matchedTeacherSubjects };
  }

  if (matchedTeacherSubjects.length > 0) {
    return {
      uid: decoded.uid,
      email,
      role: 'teacher',
      teacherSubject: matchedTeacherSubjects[0],
      matchedTeacherSubjects,
    };
  }

  // Verify admin role directly against Firestore security rules using the caller's own verified ID token
  const firestoreUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    FIREBASE_CONFIG.projectId
  )}/databases/${encodeURIComponent(
    FIREBASE_CONFIG.firestoreDatabaseId
  )}/documents/admins/${encodeURIComponent(decoded.uid)}`;

  const res = await fetch(firestoreUrl, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
  });

  if (!res.ok) {
    const err = new Error('Nur Admins und Lehrkräfte dürfen diese Funktion auf dem Server verwalten.');
    (err as Error & { statusCode?: number }).statusCode = 403;
    throw err;
  }

  return { uid: decoded.uid, email, role: 'admin', matchedTeacherSubjects };
}

interface VerifiedUserOrTeacher {
  uid: string;
  email: string;
  name: string;
  isTeacherOrAdmin: boolean;
}

async function verifyAuthenticatedUserOrTeacher(
  req: Request
): Promise<VerifiedUserOrTeacher> {
  const authHeader = req.headers.authorization || '';
  const match = /^Bearer\s+(.+)$/i.exec(authHeader.trim());
  if (!match) {
    const err = new Error('Anmeldung erforderlich.');
    (err as Error & { statusCode?: number }).statusCode = 401;
    throw err;
  }
  const idToken = match[1];
  if (idToken.startsWith(TEACHER_TOKEN_PREFIX)) {
    const teacher = verifyTeacherSessionToken(idToken, TEACHER_SESSION_SECRET);
    if (!teacher) {
      const err = new Error('Lehrer-Sitzung abgelaufen. Bitte neu anmelden.');
      (err as Error & { statusCode?: number }).statusCode = 401;
      throw err;
    }
    return {
      uid: teacher.uid,
      email: teacher.email,
      name: teacher.teacherName || 'Lehrkraft',
      isTeacherOrAdmin: true,
    };
  }

  let decoded;
  try {
    decoded = await getAuth(adminApp).verifyIdToken(idToken);
  } catch {
    const err = new Error('Sitzungstoken ungültig oder abgelaufen.');
    (err as Error & { statusCode?: number }).statusCode = 401;
    throw err;
  }
  const email = (decoded.email || '').trim().toLowerCase();
  const teacherDir = await readTeacherDirectory();
  const matched = resolveTeacherSubjectsForEmail(teacherDir, email);
  const isTeacherOrAdmin = email === BOOTSTRAPPED_ADMIN_EMAIL || matched.length > 0;
  return {
    uid: decoded.uid,
    email,
    name:
      (typeof decoded.name === 'string' && decoded.name.trim()) ||
      email.split('@')[0] ||
      'Mitglied',
    isTeacherOrAdmin,
  };
}

async function cleanupStaleUploads(): Promise<void> {
  try {
    await fsp.mkdir(UPLOAD_TMP_ROOT, { recursive: true });
    const entries = await fsp.readdir(UPLOAD_TMP_ROOT, { withFileTypes: true });
    const now = Date.now();
    await Promise.all(
      entries
        .filter((e) => e.isDirectory())
        .map(async (entry) => {
          const dirPath = resolveContainedPath(UPLOAD_TMP_ROOT, entry.name);
          if (!dirPath) return;
          try {
            const st = await fsp.stat(dirPath);
            if (now - st.mtimeMs > STALE_UPLOAD_MS) {
              await fsp.rm(dirPath, { recursive: true, force: true });
            }
          } catch {
            // ignore concurrent cleanup
          }
        })
    );
  } catch {
    // ignore cleanup failures
  }
}

async function probeAudioDurationSec(filePath: string): Promise<number | null> {
  try {
    const { stdout } = await execFileAsync(
      'ffprobe',
      [
        '-v',
        'error',
        '-show_entries',
        'format=duration',
        '-of',
        'default=noprint_wrappers=1:nokey=1',
        filePath,
      ],
      { timeout: 10_000 }
    );
    const parsed = Number.parseFloat(stdout.trim());
    return Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed * 10) / 10 : null;
  } catch {
    return null;
  }
}

async function removeUnitAudioFiles(unitId: string): Promise<void> {
  if (!isValidUnitId(unitId)) return;
  await fsp.mkdir(AUDIO_DIR, { recursive: true });
  const candidates = [
    `${unitId}.meta.json`,
    ...ALLOWED_AUDIO_EXTENSIONS.map((ext) => `${unitId}${ext}`),
  ];
  await Promise.all(
    candidates.map(async (name) => {
      const target = resolveContainedPath(AUDIO_DIR, name);
      if (!target) return;
      try {
        await fsp.unlink(target);
      } catch {
        // file didn't exist
      }
    })
  );
}

async function readUnitAudioMeta(unitId: string): Promise<ServerAudioMeta | null> {
  if (!isValidUnitId(unitId)) return null;
  const metaPath = resolveContainedPath(AUDIO_DIR, `${unitId}.meta.json`);
  if (!metaPath) return null;
  try {
    const raw = await fsp.readFile(metaPath, 'utf8');
    const parsed = JSON.parse(raw) as ServerAudioMeta;
    const expectedFileName = path.posix.basename(parsed.url || '');
    const audioFilePath = resolveContainedPath(AUDIO_DIR, expectedFileName);
    if (!audioFilePath) return null;
    await fsp.access(audioFilePath, fs.constants.R_OK);
    return parsed;
  } catch {
    return null;
  }
}

async function readAllUnitAudioMeta(): Promise<Record<string, ServerAudioMeta>> {
  await fsp.mkdir(AUDIO_DIR, { recursive: true });
  const entries = await fsp.readdir(AUDIO_DIR, { withFileTypes: true }).catch(() => []);
  const result: Record<string, ServerAudioMeta> = {};
  await Promise.all(
    entries
      .filter((e) => e.isFile() && e.name.endsWith('.meta.json'))
      .map(async (entry) => {
        const unitId = entry.name.slice(0, -'.meta.json'.length);
        const meta = await readUnitAudioMeta(unitId);
        if (meta) {
          result[unitId] = meta;
        }
      })
  );
  return result;
}

async function cleanupMaterialTmpDirs(): Promise<void> {
  try {
    await fsp.mkdir(MATERIAL_TMP_ROOT, { recursive: true });
    const entries = await fsp.readdir(MATERIAL_TMP_ROOT, { withFileTypes: true });
    const now = Date.now();
    await Promise.all(
      entries
        .filter((e) => e.isDirectory())
        .map(async (entry) => {
          const dirPath = resolveContainedPath(MATERIAL_TMP_ROOT, entry.name);
          if (!dirPath) return;
          try {
            const st = await fsp.stat(dirPath);
            if (now - st.mtimeMs > STALE_UPLOAD_MS) {
              await fsp.rm(dirPath, { recursive: true, force: true });
            }
          } catch {
            // ignore concurrent cleanup
          }
        })
    );
  } catch {
    // ignore cleanup failures
  }
}

async function readMaterialManifest(): Promise<AdminMaterialItem[]> {
  await fsp.mkdir(MATERIALS_DIR, { recursive: true });
  try {
    const raw = await fsp.readFile(MATERIALS_MANIFEST_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as AdminMaterialItem[]) : [];
  } catch {
    return [];
  }
}

async function writeMaterialManifest(items: AdminMaterialItem[]): Promise<void> {
  await fsp.mkdir(MATERIALS_DIR, { recursive: true });
  await fsp.writeFile(
    MATERIALS_MANIFEST_PATH,
    JSON.stringify(items, null, 2),
    'utf8'
  );
}

const TEACHER_TMP_DIRECTORY_PATH = path.resolve(os.tmpdir(), '3bt1-teacher-emails.json');
let teacherDirectoryCache: TeacherDirectoryMap | null = null;

async function readTeacherDirectory(): Promise<TeacherDirectoryMap> {
  if (teacherDirectoryCache) {
    return teacherDirectoryCache;
  }
  for (const candidatePath of [TEACHER_DIRECTORY_PATH, TEACHER_TMP_DIRECTORY_PATH]) {
    try {
      const raw = await fsp.readFile(candidatePath, 'utf8');
      teacherDirectoryCache = sanitizeTeacherDirectory(JSON.parse(raw));
      return teacherDirectoryCache;
    } catch {
      // try next path
    }
  }
  teacherDirectoryCache = {};
  return teacherDirectoryCache;
}

async function writeTeacherDirectory(dir: TeacherDirectoryMap): Promise<TeacherDirectoryMap> {
  const sanitized = sanitizeTeacherDirectory(dir);
  teacherDirectoryCache = sanitized;
  const serialized = JSON.stringify(sanitized, null, 2);
  try {
    await fsp.mkdir(TEACHER_DATA_DIR, { recursive: true });
    await fsp.writeFile(TEACHER_DIRECTORY_PATH, serialized, 'utf8');
  } catch {
    await fsp.writeFile(TEACHER_TMP_DIRECTORY_PATH, serialized, 'utf8').catch(() => {});
  }
  return sanitized;
}

const TAFELBILD_TMP_PATH = path.resolve(os.tmpdir(), '3bt1-tafelbilder.json');
const LESSON_QUESTIONS_TMP_PATH = path.resolve(os.tmpdir(), '3bt1-lesson-questions.json');

async function readTafelbilder(): Promise<TafelbildDoc[]> {
  for (const p of [TAFELBILD_PATH, TAFELBILD_TMP_PATH]) {
    try {
      const raw = await fsp.readFile(p, 'utf8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed as TafelbildDoc[];
    } catch {
      // try next path
    }
  }
  return [];
}

async function writeTafelbilder(items: TafelbildDoc[]): Promise<void> {
  const serialized = JSON.stringify(items.slice(0, 120), null, 2);
  try {
    await fsp.mkdir(TEACHER_DATA_DIR, { recursive: true });
    await fsp.writeFile(TAFELBILD_PATH, serialized, 'utf8');
  } catch {
    await fsp.writeFile(TAFELBILD_TMP_PATH, serialized, 'utf8').catch(() => {});
  }
}

async function readLessonQuestionsMap(): Promise<Record<string, LessonSlideQuestion[]>> {
  for (const p of [LESSON_QUESTIONS_PATH, LESSON_QUESTIONS_TMP_PATH]) {
    try {
      const raw = await fsp.readFile(p, 'utf8');
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed as Record<string, LessonSlideQuestion[]>;
      }
    } catch {
      // try next path
    }
  }
  return {};
}

async function writeLessonQuestionsMap(
  map: Record<string, LessonSlideQuestion[]>
): Promise<void> {
  const serialized = JSON.stringify(map, null, 2);
  try {
    await fsp.mkdir(TEACHER_DATA_DIR, { recursive: true });
    await fsp.writeFile(LESSON_QUESTIONS_PATH, serialized, 'utf8');
  } catch {
    await fsp.writeFile(LESSON_QUESTIONS_TMP_PATH, serialized, 'utf8').catch(() => {});
  }
}

function sendAuthOrServerError(res: Response, error: unknown, fallbackMessage: string): void {
  const rawStatus =
    typeof error === 'object' && error !== null
      ? 'statusCode' in error && typeof (error as { statusCode?: unknown }).statusCode === 'number'
        ? (error as { statusCode: number }).statusCode
        : 'status' in error && typeof (error as { status?: unknown }).status === 'number'
        ? (error as { status: number }).status
        : 500
      : 500;
  const statusCode = rawStatus >= 400 && rawStatus <= 599 ? rawStatus : 500;
  const message =
    statusCode < 500 && error instanceof Error ? error.message : fallbackMessage;
  res.status(statusCode).json({ error: message });
}

async function startServer(): Promise<void> {
  await fsp.mkdir(AUDIO_DIR, { recursive: true });
  await fsp.mkdir(MATERIALS_DIR, { recursive: true });
  await fsp.mkdir(UPLOAD_TMP_ROOT, { recursive: true });
  await fsp.mkdir(MATERIAL_TMP_ROOT, { recursive: true });

  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Serve uploaded material files safely (manifest JSON itself is never exposed directly)
  app.use('/assets/materials', (req: Request, res: Response, next) => {
    const base = path.posix.basename(req.path || '');
    if (base === 'materials.manifest.json') {
      res.status(404).end();
      return;
    }
    next();
  });
  app.use(
    '/assets/materials',
    express.static(MATERIALS_DIR, {
      acceptRanges: true,
      maxAge: 0,
      setHeaders: (res) => {
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('X-Content-Type-Options', 'nosniff');
      },
    })
  );

  // Serve uploaded unit audio directly with HTTP Range support for all users
  app.use(
    '/assets/audio',
    express.static(AUDIO_DIR, {
      acceptRanges: true,
      maxAge: 0,
      setHeaders: (res) => {
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('X-Content-Type-Options', 'nosniff');
      },
    })
  );

  // Public read endpoints for unit audio
  app.get('/api/audio', async (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const items = await readAllUnitAudioMeta();
    res.json({ items });
  });

  app.get('/api/audio/:unitId', async (req: Request, res: Response) => {
    const { unitId } = req.params;
    if (!isValidUnitId(unitId)) {
      res.status(400).json({ error: 'Ungültige Lerneinheits-ID.' });
      return;
    }
    res.setHeader('Cache-Control', 'no-store');
    const audio = await readUnitAudioMeta(unitId);
    res.json({ audio });
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({ ok: true });
  });

  // Teacher email bindings directory (masked for unauthenticated visitors, full for authenticated Admins/Teachers) & password-verified login
  app.get('/api/teacher/directory', async (req: Request, res: Response) => {
    try {
      res.setHeader('Cache-Control', 'no-store');
      const subjects = await readTeacherDirectory();
      let caller: VerifiedAdmin | null = null;
      if (req.headers.authorization) {
        try {
          caller = await verifyAdminRequest(req);
        } catch {
          caller = null;
        }
      }
      res.json({
        subjects: caller ? subjects : maskTeacherDirectory(subjects),
        matchedSubjects: caller?.matchedTeacherSubjects || [],
      });
    } catch (error) {
      sendAuthOrServerError(res, error, 'Lehrer-Verzeichnis konnte nicht geladen werden.');
    }
  });

  app.post(
    '/api/teacher/login',
    express.json({ limit: '16kb' }),
    async (req: Request, res: Response) => {
      try {
        const subject = normalizeTeacherSubject(req.body?.subject);
        if (!subject) {
          res.status(400).json({ error: 'Bitte wähle ein gültiges Unterrichtsfach aus.' });
          return;
        }

        const teacherName = await verifyTeacherPasscodeAsync(
          subject,
          req.body?.password,
          process.env.TEACHER_PASSCODES_JSON
        );
        if (!teacherName) {
          res.status(401).json({
            error: 'Das Lehrer-Passwort stimmt für dieses Fach nicht.',
          });
          return;
        }

        const directory = await readTeacherDirectory();
        const emailCheck = resolveTeacherEmailForLogin(
          directory,
          subject,
          req.body?.email,
          req.body?.useSiblingEmail === true
        );
        if (!emailCheck.ok) {
          res.status(400).json({ error: emailCheck.error });
          return;
        }

        const nextDirectory = await writeTeacherDirectory({
          ...directory,
          [subject]: {
            subject,
            email: emailCheck.email,
            teacherName,
            updatedAtIso: new Date().toISOString(),
          },
        });

        const { token, session } = mintTeacherSessionToken(
          { subject, teacherName, email: emailCheck.email },
          TEACHER_SESSION_SECRET
        );
        const matchedSubjects = resolveTeacherSubjectsForEmail(nextDirectory, emailCheck.email);
        if (!matchedSubjects.includes(subject)) {
          matchedSubjects.unshift(subject);
        }
        res.json({ token, session, directory: nextDirectory, matchedSubjects });
      } catch (error) {
        sendAuthOrServerError(res, error, 'Lehrer-Anmeldung fehlgeschlagen.');
      }
    }
  );

  app.post(
    '/api/teacher/link-google',
    express.json({ limit: '16kb' }),
    async (req: Request, res: Response) => {
      try {
        const subject = normalizeTeacherSubject(req.body?.subject);
        if (!subject) {
          res.status(400).json({ error: 'Bitte wähle ein gültiges Unterrichtsfach aus.' });
          return;
        }

        const idToken = typeof req.body?.idToken === 'string' ? req.body.idToken.trim() : '';
        if (!idToken) {
          res.status(401).json({ error: 'Google-Anmeldetoken fehlt.' });
          return;
        }

        let decoded;
        try {
          decoded = await getAuth(adminApp).verifyIdToken(idToken);
        } catch {
          res.status(401).json({ error: 'Google-Sitzungstoken ist ungültig oder abgelaufen.' });
          return;
        }
        if (decoded.email_verified !== true || !decoded.email) {
          res.status(403).json({ error: 'Bitte verwende ein bestätigtes Google-Konto.' });
          return;
        }

        const googleEmail = decoded.email.trim().toLowerCase();
        let teacherName: string | null = null;
        if (typeof req.body?.password === 'string' && req.body.password.trim()) {
          teacherName = await verifyTeacherPasscodeAsync(
            subject,
            req.body.password,
            process.env.TEACHER_PASSCODES_JSON
          );
          if (!teacherName) {
            res.status(401).json({ error: 'Das Lehrer-Passwort stimmt für dieses Fach nicht.' });
            return;
          }
        } else {
          const authHeader = req.headers.authorization || '';
          const match = /^Bearer\s+(.+)$/i.exec(authHeader.trim());
          const bearer = match?.[1] || '';
          if (!bearer.startsWith(TEACHER_TOKEN_PREFIX)) {
            res.status(401).json({ error: 'Lehrer-Passwort oder aktive Lehrer-Sitzung erforderlich.' });
            return;
          }
          const session = verifyTeacherSessionToken(bearer, TEACHER_SESSION_SECRET);
          if (!session || session.subject !== subject) {
            res.status(401).json({ error: 'Lehrer-Sitzung abgelaufen. Bitte erneut anmelden.' });
            return;
          }
          teacherName = session.teacherName;
        }

        const directory = await readTeacherDirectory();
        const nextDirectory = await writeTeacherDirectory({
          ...directory,
          [subject]: {
            subject,
            email: googleEmail,
            teacherName,
            updatedAtIso: new Date().toISOString(),
          },
        });
        const matchedSubjects = resolveTeacherSubjectsForEmail(nextDirectory, googleEmail);
        if (!matchedSubjects.includes(subject)) {
          matchedSubjects.unshift(subject);
        }
        res.json({ directory: nextDirectory, matchedSubjects });
      } catch (error) {
        sendAuthOrServerError(res, error, 'Google-Konto konnte nicht verknüpft werden.');
      }
    }
  );

  // Chunked upload initialization (Admin only)
  app.post(
    '/api/admin/audio/upload/init',
    express.json({ limit: '32kb' }),
    async (req: Request, res: Response) => {
      try {
        const admin = await verifyAdminRequest(req);
        const validation = validateChunkInitRequest({
          unitId: req.body?.unitId,
          fileName: req.body?.fileName,
          mimeType: req.body?.mimeType,
          fileSize: req.body?.fileSize,
          totalChunks: req.body?.totalChunks,
        });

        if (!validation.ok) {
          res.status(400).json({ error: validation.error });
          return;
        }

        if (admin.role === 'teacher') {
          const unitSubject = inferSubjectIdFromUnitId(validation.unitId);
          if (!teacherOwnsSubjectId(admin.matchedTeacherSubjects, unitSubject)) {
            res.status(403).json({
              error: 'Du kannst Audio-Dateien nur für deine eigenen Unterrichtsfächer hochladen.',
            });
            return;
          }
        }

        await cleanupStaleUploads();

        const uploadId = crypto.randomUUID();
        const uploadDir = resolveContainedPath(UPLOAD_TMP_ROOT, uploadId);
        if (!uploadDir) {
          res.status(500).json({ error: 'Upload-Verzeichnis konnte nicht erstellt werden.' });
          return;
        }

        await fsp.mkdir(uploadDir, { recursive: true });
        const meta: PendingUploadMeta = {
          uploadId,
          unitId: validation.unitId,
          ownerUid: admin.uid,
          ownerEmail: admin.email,
          fileName: validation.fileName,
          ext: validation.ext,
          mimeType: validation.mimeType,
          fileSize: validation.fileSize,
          totalChunks: validation.totalChunks,
          createdAtMs: Date.now(),
        };

        const metaFile = resolveContainedPath(uploadDir, 'meta.json');
        if (!metaFile) {
          res.status(500).json({ error: 'Metadaten-Pfad ungültig.' });
          return;
        }
        await fsp.writeFile(metaFile, JSON.stringify(meta), 'utf8');
        res.status(201).json({ uploadId });
      } catch (error) {
        sendAuthOrServerError(res, error, 'Upload konnte nicht initialisiert werden.');
      }
    }
  );

  // Chunk binary upload (Admin only, <= 8 MB per chunk for Cloud Run compatibility)
  app.post(
    '/api/admin/audio/upload/chunk',
    express.raw({
      type: ['application/octet-stream', 'audio/*'],
      limit: MAX_CHUNK_BYTES,
    }),
    async (req: Request, res: Response) => {
      try {
        const admin = await verifyAdminRequest(req);
        const uploadId = req.query.uploadId;
        const indexRaw = req.query.index;
        const chunkIndex = Number(indexRaw);

        if (!isValidUploadId(uploadId) || !Number.isInteger(chunkIndex) || chunkIndex < 0) {
          res.status(400).json({ error: 'Ungültige Upload-Parameter.' });
          return;
        }

        const uploadDir = resolveContainedPath(UPLOAD_TMP_ROOT, uploadId);
        const metaFile = uploadDir ? resolveContainedPath(uploadDir, 'meta.json') : null;
        if (!uploadDir || !metaFile) {
          res.status(400).json({ error: 'Ungültige Upload-ID.' });
          return;
        }

        let meta: PendingUploadMeta;
        try {
          meta = JSON.parse(await fsp.readFile(metaFile, 'utf8')) as PendingUploadMeta;
        } catch {
          res.status(404).json({ error: 'Upload-Sitzung abgelaufen oder nicht gefunden.' });
          return;
        }

        if (meta.ownerUid !== admin.uid) {
          res.status(403).json({ error: 'Upload gehört zu einem anderen Benutzer.' });
          return;
        }

        if (chunkIndex >= meta.totalChunks) {
          res.status(400).json({ error: 'Chunk-Index außerhalb des erwarteten Bereichs.' });
          return;
        }

        if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
          res.status(400).json({ error: 'Leeres Upload-Segment empfangen.' });
          return;
        }

        const chunkPath = resolveContainedPath(uploadDir, `chunk_${chunkIndex}.bin`);
        if (!chunkPath) {
          res.status(400).json({ error: 'Ungültiger Chunk-Dateipfad.' });
          return;
        }

        await fsp.writeFile(chunkPath, req.body);
        res.json({ ok: true, chunkIndex, bytes: req.body.length });
      } catch (error) {
        sendAuthOrServerError(res, error, 'Upload-Segment fehlgeschlagen.');
      }
    }
  );

  // Finalize upload, verify audio magic bytes, compute duration, and publish to /assets/audio
  app.post(
    '/api/admin/audio/upload/complete',
    express.json({ limit: '16kb' }),
    async (req: Request, res: Response) => {
      let uploadDirToClean: string | null = null;
      try {
        const admin = await verifyAdminRequest(req);
        const uploadId = req.body?.uploadId;
        if (!isValidUploadId(uploadId)) {
          res.status(400).json({ error: 'Ungültige Upload-ID.' });
          return;
        }

        const uploadDir = resolveContainedPath(UPLOAD_TMP_ROOT, uploadId);
        const metaFile = uploadDir ? resolveContainedPath(uploadDir, 'meta.json') : null;
        if (!uploadDir || !metaFile) {
          res.status(400).json({ error: 'Ungültiges Upload-Verzeichnis.' });
          return;
        }
        uploadDirToClean = uploadDir;

        let meta: PendingUploadMeta;
        try {
          meta = JSON.parse(await fsp.readFile(metaFile, 'utf8')) as PendingUploadMeta;
        } catch {
          res.status(404).json({ error: 'Upload-Sitzung nicht gefunden.' });
          return;
        }

        if (meta.ownerUid !== admin.uid) {
          res.status(403).json({ error: 'Upload gehört zu einem anderen Benutzer.' });
          return;
        }

        const assembledTmpPath = resolveContainedPath(uploadDir, `assembled${meta.ext}`);
        if (!assembledTmpPath) {
          res.status(400).json({ error: 'Ungültiger Zielpfad.' });
          return;
        }

        let totalWritten = 0;
        let headerSample = Buffer.alloc(0);
        const writeHandle = await fsp.open(assembledTmpPath, 'w');
        try {
          for (let i = 0; i < meta.totalChunks; i += 1) {
            const chunkPath = resolveContainedPath(uploadDir, `chunk_${i}.bin`);
            if (!chunkPath) {
              throw Object.assign(new Error('Ungültiger Chunk-Pfad.'), { statusCode: 400 });
            }
            const chunkBuf = await fsp.readFile(chunkPath).catch(() => null);
            if (!chunkBuf || chunkBuf.length === 0) {
              throw Object.assign(new Error(`Upload-Segment ${i + 1} fehlt.`), {
                statusCode: 400,
              });
            }
            if (i === 0) {
              headerSample = chunkBuf.subarray(0, 16);
            }
            totalWritten += chunkBuf.length;
            if (totalWritten > MAX_AUDIO_SIZE_BYTES) {
              throw Object.assign(new Error('Maximale Dateigröße von 150 MB überschritten.'), {
                statusCode: 400,
              });
            }
            await writeHandle.write(chunkBuf);
          }
        } finally {
          await writeHandle.close();
        }

        if (totalWritten !== meta.fileSize) {
          res.status(400).json({
            error: `Dateigröße stimmt nicht überein (${totalWritten} statt ${meta.fileSize} Bytes).`,
          });
          return;
        }

        if (!hasValidAudioSignature(headerSample)) {
          res.status(400).json({
            error:
              'Die Datei enthält keinen gültigen Audio-Header (MP3, M4A, WAV, OGG oder WEBM).',
          });
          return;
        }

        const finalAudioFileName = `${meta.unitId}${meta.ext}`;
        const finalAudioPath = resolveContainedPath(AUDIO_DIR, finalAudioFileName);
        const finalMetaPath = resolveContainedPath(AUDIO_DIR, `${meta.unitId}.meta.json`);
        if (!finalAudioPath || !finalMetaPath) {
          res.status(500).json({ error: 'Zielpfad konnte nicht aufgelöst werden.' });
          return;
        }

        await removeUnitAudioFiles(meta.unitId);
        try {
          await fsp.rename(assembledTmpPath, finalAudioPath);
        } catch {
          await fsp.copyFile(assembledTmpPath, finalAudioPath);
        }

        const durationSec = await probeAudioDurationSec(finalAudioPath);
        const serverMeta: ServerAudioMeta = {
          unitId: meta.unitId,
          url: `/assets/audio/${finalAudioFileName}`,
          fileName: meta.fileName,
          fileSize: totalWritten,
          mimeType: meta.mimeType,
          durationSec,
          uploadedAtIso: new Date().toISOString(),
          uploadedByEmail: meta.ownerEmail,
        };

        await fsp.writeFile(finalMetaPath, JSON.stringify(serverMeta, null, 2), 'utf8');
        res.json({ audio: serverMeta });
      } catch (error) {
        sendAuthOrServerError(res, error, 'Audio konnte nicht finalisiert werden.');
      } finally {
        if (uploadDirToClean) {
          await fsp.rm(uploadDirToClean, { recursive: true, force: true }).catch(() => {});
        }
      }
    }
  );

  // Remove server-hosted custom audio for a unit (Admin or subject teacher)
  app.delete('/api/admin/audio/:unitId', async (req: Request, res: Response) => {
    try {
      const admin = await verifyAdminRequest(req);
      const { unitId } = req.params;
      if (!isValidUnitId(unitId)) {
        res.status(400).json({ error: 'Ungültige Lerneinheits-ID.' });
        return;
      }
      if (admin.role === 'teacher') {
        const unitSubject = inferSubjectIdFromUnitId(unitId);
        if (!teacherOwnsSubjectId(admin.matchedTeacherSubjects, unitSubject)) {
          res.status(403).json({
            error: 'Du kannst Audio-Dateien nur für deine eigenen Unterrichtsfächer löschen.',
          });
          return;
        }
      }
      await removeUnitAudioFiles(unitId);
      res.json({ ok: true });
    } catch (error) {
      sendAuthOrServerError(res, error, 'Audiodatei konnte nicht gelöscht werden.');
    }
  });

  // Public list of Admin materials marked 'public' so students can open/play/download shared resources
  app.get('/api/materials', async (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const all = await readMaterialManifest();
    res.json({ items: filterMaterialsForRole(all, false) });
  });

  // Admin full list (includes admin_only material drops & notes; teachers only see their own subjects)
  app.get('/api/admin/materials', async (req: Request, res: Response) => {
    try {
      const caller = await verifyAdminRequest(req);
      res.setHeader('Cache-Control', 'no-store');
      const all = await readMaterialManifest();
      const visible = filterMaterialsForRole(all, true).filter((item) =>
        canCallerManageExistingMaterial(caller, item)
      );
      res.json({ items: visible });
    } catch (error) {
      sendAuthOrServerError(res, error, 'Materialien konnten nicht geladen werden.');
    }
  });

  // Admin note / link drop
  app.post(
    '/api/admin/materials/note',
    express.json({ limit: '32kb' }),
    async (req: Request, res: Response) => {
      try {
        const admin = await verifyAdminRequest(req);
        const title =
          typeof req.body?.title === 'string' ? req.body.title.trim().slice(0, 120) : '';
        const description =
          typeof req.body?.description === 'string'
            ? req.body.description.trim().slice(0, 600)
            : '';
        const externalUrl = sanitizeMaterialUrl(req.body?.externalUrl);
        const subject = normalizeOptionalSubjectId(req.body?.subject);
        const unitId = normalizeOptionalUnitId(req.body?.unitId);
        const visibility = normalizeMaterialVisibility(req.body?.visibility);

        const subjectCheck = evaluateTeacherSubjectWrite({
          role: admin.role,
          matchedTeacherSubjects: admin.matchedTeacherSubjects,
          requestedSubject: subject,
          requestedUnitId: unitId,
        });
        if (subjectCheck.ok === false) {
          res.status(subjectCheck.statusCode).json({ error: subjectCheck.error });
          return;
        }

        if (!title) {
          res.status(400).json({ error: 'Bitte gib einen Titel für das Material ein.' });
          return;
        }
        if (!description && !externalUrl) {
          res.status(400).json({
            error: 'Bitte füge einen Link oder eine Beschreibung/Notiz hinzu.',
          });
          return;
        }

        const item: AdminMaterialItem = {
          id: `mat_${crypto.randomBytes(8).toString('hex')}`,
          kind: 'note',
          category: 'note',
          title,
          description,
          subject: subjectCheck.effectiveSubject,
          unitId,
          visibility,
          fileName: null,
          storedFileName: null,
          url: null,
          externalUrl,
          mimeType: 'text/plain',
          fileSize: 0,
          createdAtIso: new Date().toISOString(),
          createdByEmail: admin.email,
        };

        const items = await readMaterialManifest();
        items.unshift(item);
        await writeMaterialManifest(items);
        res.status(201).json({ item });
      } catch (error) {
        sendAuthOrServerError(res, error, 'Notiz konnte nicht gespeichert werden.');
      }
    }
  );

  // Admin chunked material file upload (MP3, PDF, PPTX, DOCX, Images, Video)
  app.post(
    '/api/admin/materials/upload/init',
    express.json({ limit: '32kb' }),
    async (req: Request, res: Response) => {
      try {
        const admin = await verifyAdminRequest(req);
        const validation = validateMaterialChunkInitRequest({
          title: req.body?.title,
          description: req.body?.description,
          subject: req.body?.subject,
          unitId: req.body?.unitId,
          visibility: req.body?.visibility,
          fileName: req.body?.fileName,
          mimeType: req.body?.mimeType,
          fileSize: req.body?.fileSize,
          totalChunks: req.body?.totalChunks,
        });

        if (!validation.ok) {
          res.status(400).json({ error: validation.error });
          return;
        }

        const subjectCheck = evaluateTeacherSubjectWrite({
          role: admin.role,
          matchedTeacherSubjects: admin.matchedTeacherSubjects,
          requestedSubject: validation.subject,
          requestedUnitId: validation.unitId,
        });
        if (subjectCheck.ok === false) {
          res.status(subjectCheck.statusCode).json({ error: subjectCheck.error });
          return;
        }

        await cleanupMaterialTmpDirs();

        const uploadId = crypto.randomUUID();
        const materialId = `mat_${crypto.randomBytes(8).toString('hex')}`;
        const uploadDir = resolveContainedPath(MATERIAL_TMP_ROOT, uploadId);
        if (!uploadDir) {
          res.status(500).json({ error: 'Upload-Verzeichnis ungültig.' });
          return;
        }

        await fsp.mkdir(uploadDir, { recursive: true });
        const meta: PendingMaterialUploadMeta = {
          uploadId,
          materialId,
          ownerUid: admin.uid,
          ownerEmail: admin.email,
          title: validation.title,
          description: validation.description,
          subject: subjectCheck.effectiveSubject,
          unitId: validation.unitId,
          visibility: validation.visibility,
          fileName: validation.fileName,
          ext: validation.ext,
          category: validation.category,
          mimeType: validation.mimeType,
          fileSize: validation.fileSize,
          totalChunks: validation.totalChunks,
          createdAtMs: Date.now(),
        };

        const metaFile = resolveContainedPath(uploadDir, 'meta.json');
        if (!metaFile) {
          res.status(500).json({ error: 'Metadaten-Pfad ungültig.' });
          return;
        }
        await fsp.writeFile(metaFile, JSON.stringify(meta), 'utf8');
        res.status(201).json({ uploadId, materialId });
      } catch (error) {
        sendAuthOrServerError(res, error, 'Material-Upload konnte nicht gestartet werden.');
      }
    }
  );

  app.post(
    '/api/admin/materials/upload/chunk',
    express.raw({
      type: ['application/octet-stream'],
      limit: MAX_CHUNK_BYTES,
    }),
    async (req: Request, res: Response) => {
      try {
        const admin = await verifyAdminRequest(req);
        const uploadId = req.query.uploadId;
        const chunkIndex = Number(req.query.index);

        if (!isValidUploadId(uploadId) || !Number.isInteger(chunkIndex) || chunkIndex < 0) {
          res.status(400).json({ error: 'Ungültige Upload-Parameter.' });
          return;
        }

        const uploadDir = resolveContainedPath(MATERIAL_TMP_ROOT, uploadId);
        const metaFile = uploadDir ? resolveContainedPath(uploadDir, 'meta.json') : null;
        if (!uploadDir || !metaFile) {
          res.status(400).json({ error: 'Ungültige Upload-ID.' });
          return;
        }

        let meta: PendingMaterialUploadMeta;
        try {
          meta = JSON.parse(await fsp.readFile(metaFile, 'utf8')) as PendingMaterialUploadMeta;
        } catch {
          res.status(404).json({ error: 'Upload-Sitzung abgelaufen oder nicht gefunden.' });
          return;
        }

        if (meta.ownerUid !== admin.uid) {
          res.status(403).json({ error: 'Upload gehört zu einem anderen Benutzer.' });
          return;
        }

        if (chunkIndex >= meta.totalChunks) {
          res.status(400).json({ error: 'Chunk-Index ungültig.' });
          return;
        }

        if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
          res.status(400).json({ error: 'Leeres Upload-Segment empfangen.' });
          return;
        }

        const chunkPath = resolveContainedPath(uploadDir, `chunk_${chunkIndex}.bin`);
        if (!chunkPath) {
          res.status(400).json({ error: 'Ungültiger Chunk-Dateipfad.' });
          return;
        }

        await fsp.writeFile(chunkPath, req.body);
        res.json({ ok: true, chunkIndex, bytes: req.body.length });
      } catch (error) {
        sendAuthOrServerError(res, error, 'Upload-Segment fehlgeschlagen.');
      }
    }
  );

  app.post(
    '/api/admin/materials/upload/complete',
    express.json({ limit: '16kb' }),
    async (req: Request, res: Response) => {
      let uploadDirToClean: string | null = null;
      try {
        const admin = await verifyAdminRequest(req);
        const uploadId = req.body?.uploadId;
        if (!isValidUploadId(uploadId)) {
          res.status(400).json({ error: 'Ungültige Upload-ID.' });
          return;
        }

        const uploadDir = resolveContainedPath(MATERIAL_TMP_ROOT, uploadId);
        const metaFile = uploadDir ? resolveContainedPath(uploadDir, 'meta.json') : null;
        if (!uploadDir || !metaFile) {
          res.status(400).json({ error: 'Ungültiges Upload-Verzeichnis.' });
          return;
        }
        uploadDirToClean = uploadDir;

        let meta: PendingMaterialUploadMeta;
        try {
          meta = JSON.parse(await fsp.readFile(metaFile, 'utf8')) as PendingMaterialUploadMeta;
        } catch {
          res.status(404).json({ error: 'Upload-Sitzung nicht gefunden.' });
          return;
        }

        if (meta.ownerUid !== admin.uid) {
          res.status(403).json({ error: 'Upload gehört zu einem anderen Benutzer.' });
          return;
        }

        const assembledTmpPath = resolveContainedPath(uploadDir, `assembled${meta.ext}`);
        if (!assembledTmpPath) {
          res.status(400).json({ error: 'Ungültiger Zielpfad.' });
          return;
        }

        let totalWritten = 0;
        let headerSample = Buffer.alloc(0);
        const writeHandle = await fsp.open(assembledTmpPath, 'w');
        try {
          for (let i = 0; i < meta.totalChunks; i += 1) {
            const chunkPath = resolveContainedPath(uploadDir, `chunk_${i}.bin`);
            if (!chunkPath) {
              throw Object.assign(new Error('Ungültiger Chunk-Pfad.'), { statusCode: 400 });
            }
            const chunkBuf = await fsp.readFile(chunkPath).catch(() => null);
            if (!chunkBuf || chunkBuf.length === 0) {
              throw Object.assign(new Error(`Upload-Segment ${i + 1} fehlt.`), {
                statusCode: 400,
              });
            }
            if (i === 0) {
              headerSample = chunkBuf.subarray(0, 64);
            }
            totalWritten += chunkBuf.length;
            if (totalWritten > MAX_AUDIO_SIZE_BYTES) {
              throw Object.assign(new Error('Maximale Dateigröße von 150 MB überschritten.'), {
                statusCode: 400,
              });
            }
            await writeHandle.write(chunkBuf);
          }
        } finally {
          await writeHandle.close();
        }

        if (totalWritten !== meta.fileSize) {
          res.status(400).json({
            error: `Dateigröße stimmt nicht überein (${totalWritten} statt ${meta.fileSize} Bytes).`,
          });
          return;
        }

        if (!isValidMaterialSignature(meta.ext, headerSample)) {
          res.status(400).json({
            error:
              'Die Datei entspricht nicht dem erwarteten Dateiformat und wurde aus Sicherheitsgründen abgewiesen.',
          });
          return;
        }

        const storedFileName = buildSafeStoredMaterialName(meta.materialId, meta.ext);
        const finalPath = storedFileName
          ? resolveContainedPath(MATERIALS_DIR, storedFileName)
          : null;
        if (!storedFileName || !finalPath) {
          res.status(500).json({ error: 'Zielpfad konnte nicht aufgelöst werden.' });
          return;
        }

        try {
          await fsp.rename(assembledTmpPath, finalPath);
        } catch {
          await fsp.copyFile(assembledTmpPath, finalPath);
        }

        const item: AdminMaterialItem = {
          id: meta.materialId,
          kind: 'file',
          category: meta.category,
          title: meta.title,
          description: meta.description,
          subject: meta.subject ?? null,
          unitId: meta.unitId,
          visibility: meta.visibility,
          fileName: meta.fileName,
          storedFileName,
          url: `/assets/materials/${storedFileName}`,
          externalUrl: null,
          mimeType: meta.mimeType,
          fileSize: totalWritten,
          createdAtIso: new Date().toISOString(),
          createdByEmail: meta.ownerEmail,
        };

        const items = await readMaterialManifest();
        items.unshift(item);
        await writeMaterialManifest(items);
        res.status(201).json({ item });
      } catch (error) {
        sendAuthOrServerError(res, error, 'Material-Upload konnte nicht finalisiert werden.');
      } finally {
        if (uploadDirToClean) {
          await fsp.rm(uploadDirToClean, { recursive: true, force: true }).catch(() => {});
        }
      }
    }
  );

  // Toggle visibility ('public' vs 'admin_only') or update title/description
  app.patch(
    '/api/admin/materials/:id',
    express.json({ limit: '16kb' }),
    async (req: Request, res: Response) => {
      try {
        const caller = await verifyAdminRequest(req);
        const { id } = req.params;
        if (!isValidMaterialId(id)) {
          res.status(400).json({ error: 'Ungültige Material-ID.' });
          return;
        }
        const items = await readMaterialManifest();
        const idx = items.findIndex((i) => i.id === id);
        if (idx === -1) {
          res.status(404).json({ error: 'Material nicht gefunden.' });
          return;
        }

        const current = items[idx];
        if (!canCallerManageExistingMaterial(caller, current)) {
          res.status(403).json({
            error: 'Du kannst nur Unterlagen in deinen eigenen Unterrichtsfächern bearbeiten.',
          });
          return;
        }

        const next: AdminMaterialItem = {
          ...current,
          visibility:
            req.body?.visibility !== undefined
              ? normalizeMaterialVisibility(req.body.visibility)
              : current.visibility,
          title:
            typeof req.body?.title === 'string' && req.body.title.trim()
              ? req.body.title.trim().slice(0, 120)
              : current.title,
          description:
            typeof req.body?.description === 'string'
              ? req.body.description.trim().slice(0, 600)
              : current.description,
        };
        items[idx] = next;
        await writeMaterialManifest(items);
        res.json({ item: next });
      } catch (error) {
        sendAuthOrServerError(res, error, 'Material konnte nicht aktualisiert werden.');
      }
    }
  );

  app.delete('/api/admin/materials/:id', async (req: Request, res: Response) => {
    try {
      const caller = await verifyAdminRequest(req);
      const { id } = req.params;
      if (!isValidMaterialId(id)) {
        res.status(400).json({ error: 'Ungültige Material-ID.' });
        return;
      }

      const items = await readMaterialManifest();
      const target = items.find((i) => i.id === id);
      if (!target) {
        res.status(404).json({ error: 'Material nicht gefunden.' });
        return;
      }

      if (!canCallerManageExistingMaterial(caller, target)) {
        res.status(403).json({
          error: 'Du kannst nur Unterlagen in deinen eigenen Unterrichtsfächern löschen.',
        });
        return;
      }

      if (target.storedFileName) {
        const filePath = resolveContainedPath(MATERIALS_DIR, target.storedFileName);
        if (filePath) {
          await fsp.unlink(filePath).catch(() => {});
        }
      }

      const remaining = items.filter((i) => i.id !== id);
      await writeMaterialManifest(remaining);
      res.json({ ok: true });
    } catch (error) {
      sendAuthOrServerError(res, error, 'Material konnte nicht gelöscht werden.');
    }
  });

  // Unterrichts-Tafelbilder (saved permanently on the website per presentation deck)
  app.get('/api/lesson/tafelbilder', async (req: Request, res: Response) => {
    try {
      res.setHeader('Cache-Control', 'no-store');
      const deckId = sanitizeDeckId(req.query.deckId);
      const items = await readTafelbilder();
      const filtered = deckId ? items.filter((i) => i.deckId === deckId) : items;
      filtered.sort((a, b) => (b.updatedAtMs || 0) - (a.updatedAtMs || 0));
      res.json({ items: filtered });
    } catch (error) {
      sendAuthOrServerError(res, error, 'Tafelbilder konnten nicht geladen werden.');
    }
  });

  app.post(
    '/api/lesson/tafelbilder',
    express.json({ limit: '4mb' }),
    async (req: Request, res: Response) => {
      try {
        const caller = await verifyAuthenticatedUserOrTeacher(req);
        const raw = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
          string,
          unknown
        >;
        const items = await readTafelbilder();
        const existingId = isValidTafelbildId(raw.id) ? raw.id : null;
        const existing = existingId ? items.find((i) => i.id === existingId) || null : null;

        if (existing && !caller.isTeacherOrAdmin && existing.authorUid !== caller.uid) {
          res.status(403).json({ error: 'Dieses Tafelbild gehört einem anderen Benutzer.' });
          return;
        }

        const built = validateAndBuildTafelbildDoc({
          raw,
          authorUid: caller.uid,
          authorName:
            typeof raw.authorName === 'string' && raw.authorName.trim()
              ? raw.authorName.trim()
              : caller.name,
          isTeacherCreated: caller.isTeacherOrAdmin,
          existing,
        });
        if (!built.ok) {
          res.status(400).json({ error: built.error });
          return;
        }

        const nextItems = existing
          ? items.map((item) => (item.id === built.doc.id ? built.doc : item))
          : [built.doc, ...items];
        await writeTafelbilder(nextItems);
        res.status(existing ? 200 : 201).json({ item: built.doc });
      } catch (error) {
        sendAuthOrServerError(res, error, 'Tafelbild konnte nicht gespeichert werden.');
      }
    }
  );

  app.delete('/api/lesson/tafelbilder/:id', async (req: Request, res: Response) => {
    try {
      const caller = await verifyAuthenticatedUserOrTeacher(req);
      const { id } = req.params;
      if (!isValidTafelbildId(id)) {
        res.status(400).json({ error: 'Ungültige Tafelbild-ID.' });
        return;
      }
      const items = await readTafelbilder();
      const target = items.find((i) => i.id === id);
      if (!target) {
        res.status(404).json({ error: 'Tafelbild nicht gefunden.' });
        return;
      }
      if (!caller.isTeacherOrAdmin && target.authorUid !== caller.uid) {
        res.status(403).json({ error: 'Keine Berechtigung zum Löschen dieses Tafelbildes.' });
        return;
      }
      await writeTafelbilder(items.filter((i) => i.id !== id));
      res.json({ ok: true });
    } catch (error) {
      sendAuthOrServerError(res, error, 'Tafelbild konnte nicht gelöscht werden.');
    }
  });

  // Custom 3-Questions-per-Slide overrides (readable by class, editable by Teachers/Admins)
  app.get('/api/lesson/slide-questions', async (req: Request, res: Response) => {
    try {
      res.setHeader('Cache-Control', 'no-store');
      const deckId = sanitizeDeckId(req.query.deckId);
      const map = await readLessonQuestionsMap();
      res.json({ questions: deckId ? map[deckId] || [] : [] });
    } catch (error) {
      sendAuthOrServerError(res, error, 'Folien-Fragen konnten nicht geladen werden.');
    }
  });

  app.put(
    '/api/lesson/slide-questions/:deckId',
    express.json({ limit: '512kb' }),
    async (req: Request, res: Response) => {
      try {
        await verifyAdminRequest(req);
        const deckId = sanitizeDeckId(req.params.deckId);
        if (!deckId) {
          res.status(400).json({ error: 'Ungültige Präsentations-ID.' });
          return;
        }
        const cleaned = sanitizeSlideQuestionsPayload(req.body?.questions);
        const map = await readLessonQuestionsMap();
        map[deckId] = cleaned;
        await writeLessonQuestionsMap(map);
        res.json({ questions: cleaned });
      } catch (error) {
        sendAuthOrServerError(res, error, 'Folien-Fragen konnten nicht gespeichert werden.');
      }
    }
  );

  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API-Endpunkt nicht gefunden.' });
  });

  app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
    if (req.path.startsWith('/api/')) {
      sendAuthOrServerError(res, err, 'Serverfehler bei der Anfrage.');
      return;
    }
    next(err);
  });

  const httpServer = http.createServer(app);

  // Authoritative Kahoot-style Live Quiz WebSocket Server (/ws/quiz)
  const liveQuiz = new LiveQuizEngine();
  interface QuizSocketClient {
    ws: WebSocket;
    roomId: string | null;
    role: 'host' | 'player' | null;
    playerId?: string;
  }
  const roomClients = new Map<string, Set<QuizSocketClient>>();
  const quizWss = new WebSocketServer({ noServer: true });

  const attachSocketToRoom = (client: QuizSocketClient, roomId: string) => {
    if (client.roomId && client.roomId !== roomId) {
      roomClients.get(client.roomId)?.delete(client);
    }
    client.roomId = roomId;
    if (!roomClients.has(roomId)) {
      roomClients.set(roomId, new Set());
    }
    roomClients.get(roomId)!.add(client);
  };

  const sendJson = (ws: WebSocket, payload: unknown) => {
    if (ws.readyState === 1) {
      ws.send(JSON.stringify(payload));
    }
  };

  const broadcastQuizState = (roomId: string, state: QuizRoomPublicState) => {
    const clients = roomClients.get(roomId);
    if (!clients) return;
    const msg = JSON.stringify({ type: 'quiz:state', state });
    for (const c of clients) {
      if (c.ws.readyState === 1) {
        c.ws.send(msg);
      }
    }
  };

  quizWss.on('connection', (ws) => {
    const client: QuizSocketClient = { ws, roomId: null, role: null };

    ws.on('message', (rawBuf) => {
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(rawBuf.toString('utf8')) as Record<string, unknown>;
      } catch {
        sendJson(ws, { type: 'quiz:error', error: 'Ungültige Nachricht.' });
        return;
      }

      const type = String(msg.type || '');
      if (type === 'quiz:ping') {
        sendJson(ws, { type: 'quiz:pong' });
        return;
      }

      if (type === 'quiz:create') {
        const res = liveQuiz.createRoom({
          password: String(msg.password || ''),
          deckId: String(msg.deckId || 'lesson'),
          deckTitle: String(msg.deckTitle || 'Unterrichts-Quiz'),
          hostName: String(msg.hostName || 'Lehrkraft'),
          questions: Array.isArray(msg.questions) ? msg.questions : [],
        });
        if (!res.ok) {
          sendJson(ws, { type: 'quiz:error', error: res.error });
          return;
        }
        client.role = 'host';
        attachSocketToRoom(client, res.room.roomId);
        sendJson(ws, {
          type: 'quiz:created',
          roomId: res.room.roomId,
          hostSecret: res.hostSecret,
          state: res.state,
        });
        return;
      }

      if (type === 'quiz:reconnect_host') {
        const roomId = String(msg.roomId || '');
        const hostSecret = String(msg.hostSecret || '');
        const room = liveQuiz.getRoomById(roomId);
        if (!room || room.hostSecret !== hostSecret) {
          sendJson(ws, { type: 'quiz:error', error: 'Host-Sitzung nicht gefunden.' });
          return;
        }
        client.role = 'host';
        attachSocketToRoom(client, room.roomId);
        sendJson(ws, { type: 'quiz:state', state: liveQuiz.toPublicState(room) });
        return;
      }

      if (type === 'quiz:join') {
        const res = liveQuiz.joinRoomByPassword({
          password: String(msg.password || ''),
          playerName: String(msg.playerName || ''),
          playerId: typeof msg.playerId === 'string' ? msg.playerId : undefined,
        });
        if (!res.ok) {
          sendJson(ws, { type: 'quiz:error', error: res.error });
          return;
        }
        client.role = 'player';
        client.playerId = res.playerId;
        attachSocketToRoom(client, res.room.roomId);
        sendJson(ws, {
          type: 'quiz:joined',
          playerId: res.playerId,
          state: res.state,
        });
        broadcastQuizState(res.room.roomId, res.state);
        return;
      }

      if (type === 'quiz:start' || type === 'quiz:next') {
        const roomId = String(msg.roomId || client.roomId || '');
        const hostSecret = String(msg.hostSecret || '');
        const res = liveQuiz.startQuestion({
          roomId,
          hostSecret,
          questionIndex:
            typeof msg.questionIndex === 'number' ? msg.questionIndex : undefined,
        });
        if (!res.ok) {
          sendJson(ws, { type: 'quiz:error', error: res.error });
          return;
        }
        broadcastQuizState(roomId, res.state);
        return;
      }

      if (type === 'quiz:answer') {
        const roomId = String(msg.roomId || client.roomId || '');
        const playerId = String(msg.playerId || client.playerId || '');
        const choiceIndex = Number(msg.choiceIndex);
        const res = liveQuiz.submitAnswer({
          roomId,
          playerId,
          choiceIndex,
        });
        if (!res.ok) {
          sendJson(ws, { type: 'quiz:error', error: res.error });
          return;
        }
        sendJson(ws, {
          type: 'quiz:answer_result',
          accepted: res.accepted,
          correct: res.correct,
          pointsAwarded: res.pointsAwarded,
        });
        broadcastQuizState(roomId, res.state);
        return;
      }

      if (type === 'quiz:reveal') {
        const roomId = String(msg.roomId || client.roomId || '');
        const hostSecret = String(msg.hostSecret || '');
        const res = liveQuiz.revealQuestion({ roomId, hostSecret });
        if (!res.ok) {
          sendJson(ws, { type: 'quiz:error', error: res.error });
          return;
        }
        broadcastQuizState(roomId, res.state);
        return;
      }

      if (type === 'quiz:end') {
        const roomId = String(msg.roomId || client.roomId || '');
        const hostSecret = String(msg.hostSecret || '');
        const res = liveQuiz.endQuiz({ roomId, hostSecret });
        if (!res.ok) {
          sendJson(ws, { type: 'quiz:error', error: res.error });
          return;
        }
        broadcastQuizState(roomId, res.state);
      }
    });

    ws.on('close', () => {
      if (client.roomId) {
        roomClients.get(client.roomId)?.delete(client);
        if (client.role === 'player' && client.playerId) {
          const updated = liveQuiz.markPlayerDisconnected(client.roomId, client.playerId);
          if (updated) {
            broadcastQuizState(client.roomId, updated);
          }
        }
      }
    });
  });

  httpServer.on('upgrade', (req, socket, head) => {
    try {
      const parsed = new URL(req.url || '/', 'http://localhost');
      if (parsed.pathname === '/ws/quiz') {
        quizWss.handleUpgrade(req, socket, head, (ws) => {
          quizWss.emit('connection', ws, req);
        });
      }
    } catch {
      socket.destroy();
    }
  });

  if (process.env.NODE_ENV !== 'production' && !process.argv.includes('--prod')) {
    app.get(['/sw.js', '/dev-sw.js'], (_req: Request, res: Response) => {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      res.send(
        `self.addEventListener('install', () => self.skipWaiting());\n` +
          `self.addEventListener('activate', (event) => {\n` +
          `  event.waitUntil((async () => {\n` +
          `    try {\n` +
          `      const keys = await caches.keys();\n` +
          `      await Promise.all(keys.map((k) => caches.delete(k)));\n` +
          `      await self.registration.unregister();\n` +
          `    } finally {\n` +
          `      const clients = await self.clients.matchAll({ type: 'window' });\n` +
          `      for (const client of clients) {\n` +
          `        client.navigate(client.url);\n` +
          `      }\n` +
          `    }\n` +
          `  })());\n` +
          `});\n`
      );
    });

    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr:
          process.env.DISABLE_HMR === 'true'
            ? false
            : { server: httpServer, path: '/vite-hmr' },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(
      express.static(DIST_DIR, {
        setHeaders: (res, filePath) => {
          const base = path.basename(filePath);
          if (
            base === 'index.html' ||
            base === 'sw.js' ||
            base === 'registerSW.js' ||
            base === 'manifest.webmanifest'
          ) {
            res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
          }
        },
      })
    );
    app.get('*', (_req: Request, res: Response) => {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  httpServer.listen(port, '0.0.0.0', () => {
    console.log(`3BT1 server listening on http://0.0.0.0:${port}`);
  });
}

void startServer();
