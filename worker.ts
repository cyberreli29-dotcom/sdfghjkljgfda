import crypto from 'node:crypto';
import {
  TEACHER_TOKEN_PREFIX,
  type TeacherDirectoryMap,
  maskTeacherDirectory,
  mintTeacherSessionToken,
  normalizeTeacherSubject,
  resolveTeacherEmailForLogin,
  sanitizeTeacherDirectory,
  verifyTeacherPasscodeAsync,
  verifyTeacherSessionToken,
} from './server/teacherPolicy.ts';

interface AssetsBinding {
  fetch(request: Request): Promise<Response>;
}

interface KvNamespaceLike {
  get(key: string): Promise<string | null>;
  put(key: string, value: string): Promise<void>;
}

export interface WorkerEnv {
  ASSETS?: AssetsBinding;
  TEACHER_KV?: KvNamespaceLike;
  TEACHER_PASSCODES_JSON?: string;
  TEACHER_SESSION_SECRET?: string;
}

const TEACHER_KV_KEY = '3bt1:teacher-emails';
const MAX_LOGIN_BODY_BYTES = 16 * 1024;

let fallbackSecret: Buffer | null = null;
let memoryDirectory: TeacherDirectoryMap = {};

function getWorkerSessionSecret(env: WorkerEnv): Buffer {
  const configured = env.TEACHER_SESSION_SECRET?.trim();
  if (configured) {
    return crypto.createHash('sha256').update(configured).digest();
  }
  if (!fallbackSecret) {
    fallbackSecret = crypto.randomBytes(32);
  }
  return fallbackSecret;
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

async function readDirectory(env: WorkerEnv): Promise<TeacherDirectoryMap> {
  if (env.TEACHER_KV) {
    try {
      const raw = await env.TEACHER_KV.get(TEACHER_KV_KEY);
      if (raw) {
        memoryDirectory = sanitizeTeacherDirectory(JSON.parse(raw));
        return memoryDirectory;
      }
    } catch {
      // fall back to isolate memory directory
    }
  }
  return memoryDirectory;
}

async function writeDirectory(
  env: WorkerEnv,
  nextDir: TeacherDirectoryMap
): Promise<TeacherDirectoryMap> {
  const sanitized = sanitizeTeacherDirectory(nextDir);
  memoryDirectory = sanitized;
  if (env.TEACHER_KV) {
    try {
      await env.TEACHER_KV.put(TEACHER_KV_KEY, JSON.stringify(sanitized));
    } catch {
      // keep updated in-memory directory even if KV write fails
    }
  }
  return sanitized;
}

async function readJsonBody(request: Request): Promise<Record<string, unknown> | null> {
  const rawText = await request.text();
  if (!rawText || Buffer.byteLength(rawText, 'utf8') > MAX_LOGIN_BODY_BYTES) {
    return null;
  }
  try {
    const parsed = JSON.parse(rawText);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return null;
    }
    return parsed as Record<string, unknown>;
  } catch {
    return null;
  }
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);
    const { pathname } = url;

    if (pathname === '/api/health' && request.method === 'GET') {
      return jsonResponse({ ok: true });
    }

    if (pathname === '/api/audio' && request.method === 'GET') {
      return jsonResponse({ items: {} });
    }

    if (pathname.startsWith('/api/audio/') && request.method === 'GET') {
      return jsonResponse({ audio: null });
    }

    if (pathname === '/api/materials' && request.method === 'GET') {
      return jsonResponse({ items: [] });
    }

    if (pathname === '/api/teacher/directory' && request.method === 'GET') {
      const subjects = await readDirectory(env);
      const authHeader = request.headers.get('authorization') || '';
      const match = /^Bearer\s+(.+)$/i.exec(authHeader.trim());
      let isAuthorized = false;
      if (match && match[1].startsWith(TEACHER_TOKEN_PREFIX)) {
        const verified = verifyTeacherSessionToken(match[1], getWorkerSessionSecret(env));
        isAuthorized = Boolean(verified);
      }
      return jsonResponse({
        subjects: isAuthorized ? subjects : maskTeacherDirectory(subjects),
      });
    }

    if (pathname === '/api/teacher/login' && request.method === 'POST') {
      const body = await readJsonBody(request);
      if (!body) {
        return jsonResponse({ error: 'Ungültige Anmelde-Anfrage.' }, 400);
      }

      const subject = normalizeTeacherSubject(body.subject);
      if (!subject) {
        return jsonResponse(
          { error: 'Bitte wähle ein gültiges Unterrichtsfach aus.' },
          400
        );
      }

      const teacherName = await verifyTeacherPasscodeAsync(
        subject,
        body.password,
        env.TEACHER_PASSCODES_JSON
      );
      if (!teacherName) {
        return jsonResponse(
          { error: 'Das Lehrer-Passwort stimmt für dieses Fach nicht.' },
          401
        );
      }

      const directory = await readDirectory(env);
      const emailCheck = resolveTeacherEmailForLogin(
        directory,
        subject,
        body.email,
        body.useSiblingEmail === true
      );
      if (!emailCheck.ok) {
        return jsonResponse({ error: emailCheck.error }, 400);
      }

      const nextDirectory = await writeDirectory(env, {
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
        getWorkerSessionSecret(env)
      );
      return jsonResponse({ token, session, directory: nextDirectory });
    }

    if (pathname.startsWith('/api/')) {
      return jsonResponse({ error: 'API-Endpunkt nicht gefunden.' }, 404);
    }

    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }
    return new Response('Not found', { status: 404 });
  },
};
