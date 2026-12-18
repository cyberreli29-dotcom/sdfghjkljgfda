const memoryLocal = new Map<string, string>();
const memorySession = new Map<string, string>();

function getNativeStorage(kind: 'local' | 'session'): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return kind === 'local' ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

export function safeGetLocal(key: string): string | null {
  const storage = getNativeStorage('local');
  if (storage) {
    try {
      return storage.getItem(key);
    } catch {
      // fall back to in-memory store when iframe storage is blocked
    }
  }
  return memoryLocal.get(key) ?? null;
}

export function safeSetLocal(key: string, value: string): void {
  memoryLocal.set(key, value);
  const storage = getNativeStorage('local');
  if (storage) {
    try {
      storage.setItem(key, value);
    } catch {
      // ignore storage access/quota errors in restricted iframes
    }
  }
}

export function safeGetLocalEntries(prefix: string): Array<[string, string]> {
  const storage = getNativeStorage('local');
  if (storage) {
    try {
      const entries: Array<[string, string]> = [];
      for (let i = 0; i < storage.length; i++) {
        const key = storage.key(i);
        if (!key || !key.startsWith(prefix)) continue;
        const val = storage.getItem(key);
        if (val !== null) {
          entries.push([key, val]);
        }
      }
      return entries;
    } catch {
      // fall back to in-memory entries
    }
  }
  const fallback: Array<[string, string]> = [];
  for (const [k, v] of memoryLocal.entries()) {
    if (k.startsWith(prefix)) fallback.push([k, v]);
  }
  return fallback;
}

export function safeGetSession(key: string): string | null {
  const storage = getNativeStorage('session');
  if (storage) {
    try {
      return storage.getItem(key);
    } catch {
      // fall back to in-memory store
    }
  }
  return memorySession.get(key) ?? null;
}

export function safeSetSession(key: string, value: string): void {
  memorySession.set(key, value);
  const storage = getNativeStorage('session');
  if (storage) {
    try {
      storage.setItem(key, value);
    } catch {
      // ignore storage errors
    }
  }
}

export function safeRemoveSession(key: string): void {
  memorySession.delete(key);
  const storage = getNativeStorage('session');
  if (storage) {
    try {
      storage.removeItem(key);
    } catch {
      // ignore storage errors
    }
  }
}
