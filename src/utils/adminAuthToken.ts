import { auth } from '../firebase';
import type { TeacherSessionInfo } from '../types';

const TEACHER_TOKEN_STORAGE_KEY = '3bt1_teacher_token';
const TEACHER_SESSION_STORAGE_KEY = '3bt1_teacher_session';

let inMemoryTeacherToken: string | null = null;

function readSessionStorage(key: string): string | null {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return null;
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeSessionStorage(key: string, value: string | null): void {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return;
    if (value === null) {
      window.sessionStorage.removeItem(key);
    } else {
      window.sessionStorage.setItem(key, value);
    }
  } catch {
    // Ignore storage access errors in restricted contexts
  }
}

export function setTeacherAuthToken(token: string | null): void {
  const clean = token && token.trim() ? token.trim() : null;
  inMemoryTeacherToken = clean;
  writeSessionStorage(TEACHER_TOKEN_STORAGE_KEY, clean);
  if (!clean) {
    writeSessionStorage(TEACHER_SESSION_STORAGE_KEY, null);
  }
}

export function getTeacherAuthToken(): string | null {
  if (inMemoryTeacherToken) {
    return inMemoryTeacherToken;
  }
  const storedSession = getStoredTeacherSession();
  const storedToken = readSessionStorage(TEACHER_TOKEN_STORAGE_KEY);
  if (storedToken && storedToken.trim() && storedSession) {
    inMemoryTeacherToken = storedToken.trim();
    return inMemoryTeacherToken;
  }
  if (storedToken && !storedSession) {
    writeSessionStorage(TEACHER_TOKEN_STORAGE_KEY, null);
  }
  return null;
}

export function setStoredTeacherSession(session: TeacherSessionInfo | null): void {
  if (!session) {
    writeSessionStorage(TEACHER_SESSION_STORAGE_KEY, null);
    return;
  }
  writeSessionStorage(TEACHER_SESSION_STORAGE_KEY, JSON.stringify(session));
}

export function getStoredTeacherSession(): TeacherSessionInfo | null {
  const raw = readSessionStorage(TEACHER_SESSION_STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<TeacherSessionInfo>;
    if (
      typeof parsed.uid === 'string' &&
      typeof parsed.subject === 'string' &&
      typeof parsed.subjectLabel === 'string' &&
      typeof parsed.teacherName === 'string' &&
      typeof parsed.email === 'string' &&
      typeof parsed.expMs === 'number' &&
      parsed.expMs > Date.now()
    ) {
      return parsed as TeacherSessionInfo;
    }
  } catch {
    // Invalid JSON in sessionStorage
  }
  writeSessionStorage(TEACHER_SESSION_STORAGE_KEY, null);
  writeSessionStorage(TEACHER_TOKEN_STORAGE_KEY, null);
  return null;
}

export async function getAdminBearerToken(): Promise<string | null> {
  const teacherToken = getTeacherAuthToken();
  if (teacherToken) {
    return teacherToken;
  }
  if (auth.currentUser) {
    try {
      return await auth.currentUser.getIdToken();
    } catch {
      return null;
    }
  }
  return null;
}

export async function requireAdminBearerToken(): Promise<string> {
  const token = await getAdminBearerToken();
  if (!token) {
    throw new Error('Bitte melde dich mit deinem Admin- oder Lehrer-Konto an.');
  }
  return token;
}
