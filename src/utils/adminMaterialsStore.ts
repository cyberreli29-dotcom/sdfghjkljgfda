import type { SubjectId } from '../types';
import { requireAdminBearerToken } from './adminAuthToken';

export type MaterialVisibility = 'public' | 'admin_only';
export type MaterialCategory = 'audio' | 'document' | 'image' | 'video' | 'note';

export interface AdminMaterialItem {
  id: string;
  kind: 'file' | 'note';
  category: MaterialCategory;
  title: string;
  description: string;
  subject?: SubjectId | null;
  unitId: string | null;
  visibility: MaterialVisibility;
  fileName: string | null;
  storedFileName: string | null;
  url: string | null;
  externalUrl: string | null;
  mimeType: string;
  fileSize: number;
  createdAtIso: string;
  createdByEmail: string;
}

export interface ServerUnitAudioEntry {
  unitId: string;
  url: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  durationSec: number | null;
  uploadedAtIso: string;
  uploadedByEmail: string;
}

const UPLOAD_CHUNK_BYTES = 4 * 1024 * 1024;

function isJsonResponse(res: Response): boolean {
  const ct = res.headers.get('content-type') || '';
  return ct.toLowerCase().includes('application/json');
}

export async function fetchAllUnitAudios(): Promise<Record<string, ServerUnitAudioEntry>> {
  try {
    const res = await fetch('/api/audio', { cache: 'no-store' });
    if (!res.ok || !isJsonResponse(res)) return {};
    const data = (await res.json()) as { items?: Record<string, ServerUnitAudioEntry> };
    return data.items || {};
  } catch {
    return {};
  }
}

export async function fetchPublicMaterials(): Promise<AdminMaterialItem[]> {
  try {
    const res = await fetch('/api/materials', { cache: 'no-store' });
    if (!res.ok || !isJsonResponse(res)) return [];
    const data = (await res.json()) as { items?: AdminMaterialItem[] };
    return Array.isArray(data.items) ? data.items : [];
  } catch {
    return [];
  }
}

export async function fetchAdminMaterials(): Promise<AdminMaterialItem[]> {
  const token = await requireAdminBearerToken();
  const res = await fetch('/api/admin/materials', {
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!isJsonResponse(res)) {
    throw new Error('Material-Server ist im statischen Modus nicht erreichbar.');
  }
  const data = (await res.json()) as { items?: AdminMaterialItem[]; error?: string };
  if (!res.ok) {
    throw new Error(data.error || 'Admin-Materialien konnten nicht geladen werden.');
  }
  return Array.isArray(data.items) ? data.items : [];
}

export async function createAdminMaterialNote(input: {
  title: string;
  description: string;
  externalUrl: string;
  subject?: SubjectId | null;
  unitId: string | null;
  visibility: MaterialVisibility;
}): Promise<AdminMaterialItem> {
  const token = await requireAdminBearerToken();
  const res = await fetch('/api/admin/materials/note', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(input),
  });
  if (!isJsonResponse(res)) {
    throw new Error('Material-Server ist nicht verfügbar.');
  }
  const data = (await res.json()) as { item?: AdminMaterialItem; error?: string };
  if (!res.ok || !data.item) {
    throw new Error(data.error || 'Material-Notiz konnte nicht gespeichert werden.');
  }
  return data.item;
}

export async function uploadAdminMaterialFile(
  input: {
    file: File;
    title: string;
    description: string;
    subject?: SubjectId | null;
    unitId: string | null;
    visibility: MaterialVisibility;
  },
  onProgress?: (percent: number) => void
): Promise<AdminMaterialItem> {
  const { file } = input;
  const totalChunks = Math.max(1, Math.ceil(file.size / UPLOAD_CHUNK_BYTES));
  const idToken = await requireAdminBearerToken();

  const initRes = await fetch('/api/admin/materials/upload/init', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({
      title: input.title,
      description: input.description,
      subject: input.subject || null,
      unitId: input.unitId,
      visibility: input.visibility,
      fileName: file.name,
      mimeType: file.type || 'application/octet-stream',
      fileSize: file.size,
      totalChunks,
    }),
  });

  if (!isJsonResponse(initRes)) {
    throw new Error('Upload-Server ist nicht verfügbar.');
  }
  const initJson = (await initRes.json()) as { uploadId?: string; error?: string };
  if (!initRes.ok || !initJson.uploadId) {
    throw new Error(initJson.error || 'Material-Upload konnte nicht gestartet werden.');
  }

  onProgress?.(5);
  const uploadId = initJson.uploadId;

  for (let index = 0; index < totalChunks; index += 1) {
    const start = index * UPLOAD_CHUNK_BYTES;
    const end = Math.min(file.size, start + UPLOAD_CHUNK_BYTES);
    const slice = file.slice(start, end);
    const freshToken = await requireAdminBearerToken();

    const chunkRes = await fetch(
      `/api/admin/materials/upload/chunk?uploadId=${encodeURIComponent(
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
  const completeRes = await fetch('/api/admin/materials/upload/complete', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${finalToken}`,
    },
    body: JSON.stringify({ uploadId }),
  });

  const completeJson = isJsonResponse(completeRes)
    ? ((await completeRes.json()) as { item?: AdminMaterialItem; error?: string })
    : {};
  if (!completeRes.ok || !completeJson.item) {
    throw new Error(
      completeJson.error || 'Material-Upload konnte nicht abgeschlossen werden.'
    );
  }

  onProgress?.(100);
  return completeJson.item;
}

export async function updateAdminMaterial(
  id: string,
  patch: { visibility?: MaterialVisibility; title?: string; description?: string }
): Promise<AdminMaterialItem> {
  const token = await requireAdminBearerToken();
  const res = await fetch(`/api/admin/materials/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(patch),
  });
  const data = isJsonResponse(res)
    ? ((await res.json()) as { item?: AdminMaterialItem; error?: string })
    : {};
  if (!res.ok || !data.item) {
    throw new Error(data.error || 'Material konnte nicht aktualisiert werden.');
  }
  return data.item;
}

export async function deleteAdminMaterial(id: string): Promise<void> {
  const token = await requireAdminBearerToken();
  const res = await fetch(`/api/admin/materials/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) {
    const data = isJsonResponse(res)
      ? ((await res.json()) as { error?: string })
      : {};
    throw new Error(data.error || 'Material konnte nicht gelöscht werden.');
  }
}
