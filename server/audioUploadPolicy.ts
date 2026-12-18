import path from 'node:path';

export const ALLOWED_AUDIO_EXTENSIONS = [
  '.mp3',
  '.m4a',
  '.wav',
  '.ogg',
  '.aac',
  '.webm',
  '.opus',
] as const;

export type AllowedAudioExtension = (typeof ALLOWED_AUDIO_EXTENSIONS)[number];

export const MAX_AUDIO_SIZE_BYTES = 150 * 1024 * 1024;
export const MAX_CHUNK_BYTES = 8 * 1024 * 1024;
export const MAX_TOTAL_CHUNKS = 64;

const MIME_TO_EXT: Record<string, AllowedAudioExtension> = {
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
};

export function isValidUnitId(value: unknown): value is string {
  return typeof value === 'string' && /^[a-z0-9][a-z0-9-]{1,63}$/.test(value);
}

export function isValidUploadId(value: unknown): value is string {
  return typeof value === 'string' && /^[a-f0-9-]{16,64}$/.test(value);
}

export function extractSafeAudioExtension(
  fileName: string,
  mimeType?: string
): AllowedAudioExtension | null {
  const normalizedName = (fileName || '').trim().toLowerCase();
  const byExt = ALLOWED_AUDIO_EXTENSIONS.find((ext) =>
    normalizedName.endsWith(ext)
  );
  if (byExt) return byExt;

  const normalizedMime = (mimeType || '').split(';')[0].trim().toLowerCase();
  return MIME_TO_EXT[normalizedMime] || null;
}

export function sanitizeDisplayFileName(fileName: string): string {
  const base = path.posix
    .basename((fileName || '').replace(/\\/g, '/'))
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .trim();
  if (!base) return 'audio';
  return base.slice(0, 140);
}

export function resolveContainedPath(
  baseDir: string,
  ...segments: string[]
): string | null {
  const resolvedBase = path.resolve(baseDir);
  const resolvedTarget = path.resolve(resolvedBase, ...segments);
  if (!resolvedTarget.startsWith(resolvedBase + path.sep)) {
    return null;
  }
  return resolvedTarget;
}

export function validateChunkInitRequest(input: {
  unitId: unknown;
  fileName: unknown;
  mimeType: unknown;
  fileSize: unknown;
  totalChunks: unknown;
}):
  | {
      ok: true;
      unitId: string;
      fileName: string;
      ext: AllowedAudioExtension;
      mimeType: string;
      fileSize: number;
      totalChunks: number;
    }
  | { ok: false; error: string } {
  if (!isValidUnitId(input.unitId)) {
    return { ok: false, error: 'Ungültige Lerneinheits-ID.' };
  }

  const rawName = typeof input.fileName === 'string' ? input.fileName : '';
  const rawMime = typeof input.mimeType === 'string' ? input.mimeType : '';
  const ext = extractSafeAudioExtension(rawName, rawMime);
  if (!ext) {
    return {
      ok: false,
      error:
        'Nicht unterstütztes Format. Erlaubt sind MP3, M4A, WAV, OGG, AAC, WEBM oder OPUS.',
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

  return {
    ok: true,
    unitId: input.unitId,
    fileName: sanitizeDisplayFileName(rawName),
    ext,
    mimeType: (rawMime || 'audio/mpeg').split(';')[0].trim().slice(0, 80),
    fileSize,
    totalChunks,
  };
}

export function hasValidAudioSignature(header: Uint8Array): boolean {
  if (!header || header.length < 4) return false;

  // MP3 with ID3v2 header ("ID3")
  if (header[0] === 0x49 && header[1] === 0x44 && header[2] === 0x33) {
    return true;
  }

  // MP3 or AAC ADTS frame sync (11 set bits: 0xFF 0xE0..0xFF)
  if (header[0] === 0xff && (header[1] & 0xe0) === 0xe0) {
    return true;
  }

  // MP4 / M4A ISO Base Media File Format ("....ftyp")
  if (
    header.length >= 8 &&
    header[4] === 0x66 &&
    header[5] === 0x74 &&
    header[6] === 0x79 &&
    header[7] === 0x70
  ) {
    return true;
  }

  // WAV ("RIFF....WAVE")
  if (
    header.length >= 12 &&
    header[0] === 0x52 &&
    header[1] === 0x49 &&
    header[2] === 0x46 &&
    header[3] === 0x46 &&
    header[8] === 0x57 &&
    header[9] === 0x41 &&
    header[10] === 0x56 &&
    header[11] === 0x45
  ) {
    return true;
  }

  // OGG / Opus ("OggS")
  if (
    header[0] === 0x4f &&
    header[1] === 0x67 &&
    header[2] === 0x67 &&
    header[3] === 0x53
  ) {
    return true;
  }

  // WebM / Matroska EBML header
  if (
    header[0] === 0x1a &&
    header[1] === 0x45 &&
    header[2] === 0xdf &&
    header[3] === 0xa3
  ) {
    return true;
  }

  // FLAC ("fLaC")
  if (
    header[0] === 0x66 &&
    header[1] === 0x4c &&
    header[2] === 0x61 &&
    header[3] === 0x43
  ) {
    return true;
  }

  return false;
}
