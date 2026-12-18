import { getAdminBearerToken, requireAdminBearerToken } from './adminAuthToken';

export interface StoredAdminAudio {
  unitId: string;
  url: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  durationSec?: number | null;
  updatedAtIso: string;
  persistedInIndexedDb: boolean;
  storageScope: 'server' | 'local';
}

interface StoredAudioRecord {
  unitId: string;
  blob: Blob;
  fileName: string;
  fileSize: number;
  mimeType: string;
  updatedAtIso: string;
}

interface ServerAudioApiPayload {
  audio?: {
    unitId: string;
    url: string;
    fileName: string;
    fileSize: number;
    mimeType: string;
    durationSec?: number | null;
    uploadedAtIso: string;
  } | null;
  error?: string;
}

const DB_NAME = '3bt1_admin_audio_v1';
const STORE_NAME = 'unit_audio_files';
const UPLOAD_CHUNK_BYTES = 4 * 1024 * 1024; // 4 MB chunks (safe under Cloud Run limits)

function openAudioDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'unitId' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function loadLocalFallbackAudio(unitId: string): Promise<StoredAdminAudio | null> {
  const db = await openAudioDb();
  if (!db) return null;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(unitId);
      req.onsuccess = () => {
        const record = req.result as StoredAudioRecord | undefined;
        db.close();
        if (!record || !record.blob) {
          resolve(null);
          return;
        }
        const url = URL.createObjectURL(record.blob);
        resolve({
          unitId: record.unitId,
          url,
          fileName: record.fileName,
          fileSize: record.fileSize,
          mimeType: record.mimeType,
          durationSec: null,
          updatedAtIso: record.updatedAtIso,
          persistedInIndexedDb: true,
          storageScope: 'local',
        });
      };
      req.onerror = () => {
        db.close();
        resolve(null);
      };
    } catch {
      db.close();
      resolve(null);
    }
  });
}

async function deleteLocalFallbackAudio(unitId: string): Promise<void> {
  const db = await openAudioDb();
  if (!db) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(unitId);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}

async function saveLocalFallbackAudio(
  unitId: string,
  file: File
): Promise<StoredAdminAudio> {
  const mimeType = file.type || 'audio/mpeg';
  const updatedAtIso = new Date().toISOString();
  const url = URL.createObjectURL(file);

  const db = await openAudioDb();
  let persisted = false;

  if (db) {
    persisted = await new Promise<boolean>((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        const record: StoredAudioRecord = {
          unitId,
          blob: file,
          fileName: file.name,
          fileSize: file.size,
          mimeType,
          updatedAtIso,
        };
        store.put(record);
        tx.oncomplete = () => {
          db.close();
          resolve(true);
        };
        tx.onerror = () => {
          db.close();
          resolve(false);
        };
      } catch {
        db.close();
        resolve(false);
      }
    });
  }

  return {
    unitId,
    url,
    fileName: file.name,
    fileSize: file.size,
    mimeType,
    durationSec: null,
    updatedAtIso,
    persistedInIndexedDb: persisted,
    storageScope: 'local',
  };
}

function isJsonResponse(res: Response): boolean {
  const ct = res.headers.get('content-type') || '';
  return ct.toLowerCase().includes('application/json');
}

export async function loadUnitAudio(unitId: string): Promise<StoredAdminAudio | null> {
  if (!unitId) return null;

  try {
    const res = await fetch(`/api/audio/${encodeURIComponent(unitId)}`, {
      cache: 'no-store',
    });
    if (res.ok && isJsonResponse(res)) {
      const data = (await res.json()) as ServerAudioApiPayload;
      if (data.audio) {
        const cacheBuster = encodeURIComponent(data.audio.uploadedAtIso);
        return {
          unitId: data.audio.unitId,
          url: `${data.audio.url}?v=${cacheBuster}`,
          fileName: data.audio.fileName,
          fileSize: data.audio.fileSize,
          mimeType: data.audio.mimeType,
          durationSec: data.audio.durationSec ?? null,
          updatedAtIso: data.audio.uploadedAtIso,
          persistedInIndexedDb: true,
          storageScope: 'server',
        };
      }
    }
  } catch {
    // Server metadata unavailable; fall back to local IndexedDB if present
  }

  return loadLocalFallbackAudio(unitId);
}

export async function saveUnitAudio(
  unitId: string,
  file: File,
  onProgress?: (percent: number) => void
): Promise<StoredAdminAudio> {
  const idToken = await requireAdminBearerToken();
  const totalChunks = Math.max(1, Math.ceil(file.size / UPLOAD_CHUNK_BYTES));
  const mimeType = file.type || 'audio/mpeg';

  let initRes: Response;
  try {
    initRes = await fetch('/api/admin/audio/upload/init', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({
        unitId,
        fileName: file.name,
        mimeType,
        fileSize: file.size,
        totalChunks,
      }),
    });
  } catch {
    // Pure offline/static runtime fallback
    return saveLocalFallbackAudio(unitId, file);
  }

  // If the server is running purely static (e.g., hosted without Express backend),
  // Vite/hosting returns HTML 404/405 rather than JSON. Fall back to local storage cleanly.
  if (!isJsonResponse(initRes)) {
    return saveLocalFallbackAudio(unitId, file);
  }

  const initJson = (await initRes.json()) as { uploadId?: string; error?: string };
  if (!initRes.ok || !initJson.uploadId) {
    throw new Error(initJson.error || 'Server-Upload konnte nicht gestartet werden.');
  }

  const uploadId = initJson.uploadId;
  onProgress?.(5);

  for (let index = 0; index < totalChunks; index += 1) {
    const start = index * UPLOAD_CHUNK_BYTES;
    const end = Math.min(file.size, start + UPLOAD_CHUNK_BYTES);
    const slice = file.slice(start, end);
    const freshToken = await requireAdminBearerToken();

    const chunkRes = await fetch(
      `/api/admin/audio/upload/chunk?uploadId=${encodeURIComponent(
        uploadId
      )}&index=${index}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/octet-stream',
          Authorization: `Bearer ${freshToken}`,
        },
        body: slice,
      }
    );

    const chunkJson = isJsonResponse(chunkRes)
      ? ((await chunkRes.json()) as { error?: string })
      : {};
    if (!chunkRes.ok) {
      throw new Error(chunkJson.error || `Upload-Teil ${index + 1} fehlgeschlagen.`);
    }

    const pct = Math.min(92, Math.round(((index + 1) / totalChunks) * 85) + 5);
    onProgress?.(pct);
  }

  const finalToken = await requireAdminBearerToken();
  const completeRes = await fetch('/api/admin/audio/upload/complete', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${finalToken}`,
    },
    body: JSON.stringify({ uploadId }),
  });

  const completeJson = isJsonResponse(completeRes)
    ? ((await completeRes.json()) as ServerAudioApiPayload)
    : {};
  if (!completeRes.ok || !completeJson.audio) {
    throw new Error(completeJson.error || 'Audiodatei konnte nicht gespeichert werden.');
  }

  onProgress?.(100);
  await deleteLocalFallbackAudio(unitId);

  const cacheBuster = encodeURIComponent(completeJson.audio.uploadedAtIso);
  return {
    unitId: completeJson.audio.unitId,
    url: `${completeJson.audio.url}?v=${cacheBuster}`,
    fileName: completeJson.audio.fileName,
    fileSize: completeJson.audio.fileSize,
    mimeType: completeJson.audio.mimeType,
    durationSec: completeJson.audio.durationSec ?? null,
    updatedAtIso: completeJson.audio.uploadedAtIso,
    persistedInIndexedDb: true,
    storageScope: 'server',
  };
}

export async function deleteUnitAudio(unitId: string): Promise<void> {
  if (!unitId) return;

  const idToken = await getAdminBearerToken();
  if (idToken) {
    try {
      const res = await fetch(`/api/admin/audio/${encodeURIComponent(unitId)}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${idToken}`,
        },
      });
      if (isJsonResponse(res) && !res.ok) {
        const err = (await res.json()) as { error?: string };
        throw new Error(err.error || 'Audiodatei konnte nicht vom Server gelöscht werden.');
      }
    } catch (error) {
      if (error instanceof Error && error.message.includes('Server')) {
        throw error;
      }
    }
  }

  await deleteLocalFallbackAudio(unitId);
}
