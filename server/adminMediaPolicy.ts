import path from 'node:path';
import {
  ALLOWED_AUDIO_EXTENSIONS,
  MAX_AUDIO_SIZE_BYTES,
  MAX_CHUNK_BYTES,
  MAX_TOTAL_CHUNKS,
  hasValidAudioSignature,
  isValidUnitId,
  resolveContainedPath,
  sanitizeDisplayFileName,
} from './audioUploadPolicy.ts';

export const ALLOWED_MATERIAL_EXTENSIONS = [
  ...ALLOWED_AUDIO_EXTENSIONS,
  '.pdf',
  '.pptx',
  '.ppt',
  '.docx',
  '.txt',
  '.md',
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
  '.mp4',
] as const;

export type AllowedMaterialExtension = (typeof ALLOWED_MATERIAL_EXTENSIONS)[number];

export type MaterialVisibility = 'public' | 'admin_only';
export type MaterialCategory = 'audio' | 'document' | 'image' | 'video' | 'note';

export interface AdminMaterialItem {
  id: string;
  kind: 'file' | 'note';
  category: MaterialCategory;
  title: string;
  description: string;
  subject?: string | null;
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

const MIME_TO_MATERIAL_EXT: Record<string, AllowedMaterialExtension> = {
  'audio/mpeg': '.mp3',
  'audio/mp3': '.mp3',
  'audio/mp4': '.m4a',
  'audio/x-m4a': '.m4a',
  'audio/m4a': '.m4a',
  'audio/wav': '.wav',
  'audio/x-wav': '.wav',
  'audio/wave': '.wav',
  'audio/ogg': '.ogg',
  'audio/aac': '.aac',
  'audio/webm': '.webm',
  'audio/opus': '.opus',
  'application/pdf': '.pdf',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': '.pptx',
  'application/vnd.ms-powerpoint': '.ppt',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
  'text/plain': '.txt',
  'text/markdown': '.md',
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/webp': '.webp',
  'video/mp4': '.mp4',
  'video/webm': '.webm',
};

export function isValidMaterialId(value: unknown): value is string {
  return typeof value === 'string' && /^[a-z0-9][a-z0-9_-]{4,79}$/.test(value);
}

export function extractSafeMaterialExtension(
  fileName: string,
  mimeType?: string
): AllowedMaterialExtension | null {
  const normalizedName = (fileName || '').trim().toLowerCase();
  const byExt = ALLOWED_MATERIAL_EXTENSIONS.find((ext) =>
    normalizedName.endsWith(ext)
  );
  if (byExt) return byExt;

  const normalizedMime = (mimeType || '').split(';')[0].trim().toLowerCase();
  return MIME_TO_MATERIAL_EXT[normalizedMime] || null;
}

export function categorizeMaterialExtension(
  ext: AllowedMaterialExtension
): MaterialCategory {
  if ((ALLOWED_AUDIO_EXTENSIONS as readonly string[]).includes(ext)) {
    return ext === '.webm' ? 'video' : 'audio';
  }
  if (ext === '.mp4') return 'video';
  if (ext === '.png' || ext === '.jpg' || ext === '.jpeg' || ext === '.webp') {
    return 'image';
  }
  return 'document';
}

export function isValidMaterialSignature(
  ext: AllowedMaterialExtension,
  header: Uint8Array
): boolean {
  if (!header || header.length === 0) return false;

  if ((ALLOWED_AUDIO_EXTENSIONS as readonly string[]).includes(ext)) {
    return hasValidAudioSignature(header);
  }

  if (ext === '.mp4') {
    return (
      header.length >= 8 &&
      header[4] === 0x66 &&
      header[5] === 0x74 &&
      header[6] === 0x79 &&
      header[7] === 0x70
    );
  }

  if (ext === '.pdf') {
    return (
      header.length >= 4 &&
      header[0] === 0x25 &&
      header[1] === 0x50 &&
      header[2] === 0x44 &&
      header[3] === 0x46
    );
  }

  if (ext === '.pptx' || ext === '.docx') {
    return header.length >= 2 && header[0] === 0x50 && header[1] === 0x4b;
  }

  if (ext === '.ppt') {
    // Legacy OLE2 Compound Document ("D0 CF 11 E0")
    return (
      header.length >= 4 &&
      header[0] === 0xd0 &&
      header[1] === 0xcf &&
      header[2] === 0x11 &&
      header[3] === 0xe0
    );
  }

  if (ext === '.png') {
    return (
      header.length >= 4 &&
      header[0] === 0x89 &&
      header[1] === 0x50 &&
      header[2] === 0x4e &&
      header[3] === 0x47
    );
  }

  if (ext === '.jpg' || ext === '.jpeg') {
    return (
      header.length >= 3 &&
      header[0] === 0xff &&
      header[1] === 0xd8 &&
      header[2] === 0xff
    );
  }

  if (ext === '.webp') {
    return (
      header.length >= 12 &&
      header[0] === 0x52 &&
      header[1] === 0x49 &&
      header[2] === 0x46 &&
      header[3] === 0x46 &&
      header[8] === 0x57 &&
      header[9] === 0x45 &&
      header[10] === 0x42 &&
      header[11] === 0x50
    );
  }

  if (ext === '.txt' || ext === '.md') {
    // Reject obvious binary NUL bytes
    return !header.slice(0, 64).includes(0x00);
  }

  return false;
}

export function sanitizeMaterialUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return parsed.toString().slice(0, 600);
  } catch {
    return null;
  }
}

export function normalizeMaterialVisibility(raw: unknown): MaterialVisibility {
  return raw === 'public' ? 'public' : 'admin_only';
}

export const VALID_SUBJECT_IDS = new Set([
  'anatomie',
  'biologie',
  'org_chemie',
  'ana_chemie',
  'italienisch',
  'deutsch',
  'geschichte',
  'englisch',
  'mathematik',
  'physik',
  'religion',
]);

export function normalizeOptionalSubjectId(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.trim().toLowerCase();
  return VALID_SUBJECT_IDS.has(cleaned) ? cleaned : null;
}

export function normalizeOptionalUnitId(raw: unknown): string | null {
  if (typeof raw !== 'string' || !raw.trim()) return null;
  return isValidUnitId(raw.trim()) ? raw.trim() : null;
}

export function validateMaterialChunkInitRequest(input: {
  title: unknown;
  description: unknown;
  subject?: unknown;
  unitId: unknown;
  visibility: unknown;
  fileName: unknown;
  mimeType: unknown;
  fileSize: unknown;
  totalChunks: unknown;
}):
  | {
      ok: true;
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
    }
  | { ok: false; error: string } {
  const rawName = typeof input.fileName === 'string' ? input.fileName : '';
  const rawMime = typeof input.mimeType === 'string' ? input.mimeType : '';
  const ext = extractSafeMaterialExtension(rawName, rawMime);

  if (!ext) {
    return {
      ok: false,
      error:
        'Dateiformat nicht erlaubt. Unterstützt: MP3, M4A, WAV, OGG, PDF, PPTX, DOCX, PNG, JPG, WEBP, MP4, TXT oder MD.',
    };
  }

  const fileSize =
    typeof input.fileSize === 'number' ? input.fileSize : Number(input.fileSize);
  if (
    !Number.isInteger(fileSize) ||
    fileSize <= 0 ||
    fileSize > MAX_AUDIO_SIZE_BYTES
  ) {
    return {
      ok: false,
      error: 'Dateigröße ungültig (erlaubt sind 1 Byte bis 150 MB).',
    };
  }

  const totalChunks =
    typeof input.totalChunks === 'number'
      ? input.totalChunks
      : Number(input.totalChunks);
  if (
    !Number.isInteger(totalChunks) ||
    totalChunks < 1 ||
    totalChunks > MAX_TOTAL_CHUNKS
  ) {
    return { ok: false, error: 'Ungültige Anzahl an Upload-Segmenten.' };
  }

  const cleanFileName = sanitizeDisplayFileName(rawName);
  const rawTitle = typeof input.title === 'string' ? input.title.trim() : '';
  const fallbackTitle = cleanFileName.replace(/\.[a-z0-9]+$/i, '') || 'Material';
  const title = (rawTitle || fallbackTitle).slice(0, 120);
  const description = (
    typeof input.description === 'string' ? input.description.trim() : ''
  ).slice(0, 600);

  return {
    ok: true,
    title,
    description,
    subject: normalizeOptionalSubjectId(input.subject),
    unitId: normalizeOptionalUnitId(input.unitId),
    visibility: normalizeMaterialVisibility(input.visibility),
    fileName: cleanFileName,
    ext,
    category: categorizeMaterialExtension(ext),
    mimeType: (rawMime || 'application/octet-stream')
      .split(';')[0]
      .trim()
      .slice(0, 100),
    fileSize,
    totalChunks,
  };
}

export function filterMaterialsForRole(
  items: AdminMaterialItem[],
  isAdmin: boolean
): AdminMaterialItem[] {
  const sorted = [...items].sort((a, b) =>
    b.createdAtIso.localeCompare(a.createdAtIso)
  );
  if (isAdmin) return sorted;
  return sorted.filter((item) => item.visibility === 'public');
}

export function buildSafeStoredMaterialName(
  id: string,
  ext: AllowedMaterialExtension
): string | null {
  if (!isValidMaterialId(id)) return null;
  const base = path.posix.basename(`${id}${ext}`);
  if (!base.endsWith(ext)) return null;
  return base;
}

export { MAX_CHUNK_BYTES, MAX_AUDIO_SIZE_BYTES, resolveContainedPath };
