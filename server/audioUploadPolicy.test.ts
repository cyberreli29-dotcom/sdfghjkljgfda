import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import {
  extractSafeAudioExtension,
  hasValidAudioSignature,
  isValidUnitId,
  isValidUploadId,
  resolveContainedPath,
  sanitizeDisplayFileName,
  validateChunkInitRequest,
} from './audioUploadPolicy.ts';

describe('audioUploadPolicy', () => {
  it('validates unitId and uploadId strictly against allowlist patterns', () => {
    assert.equal(isValidUnitId('vascular-unit-3'), true);
    assert.equal(isValidUnitId('bone-unit-1'), true);
    assert.equal(isValidUnitId('../etc/passwd'), false);
    assert.equal(isValidUnitId('unit_with_underscore'), false);
    assert.equal(isValidUnitId(''), false);

    assert.equal(isValidUploadId('550e8400-e29b-41d4-a716-446655440000'), true);
    assert.equal(isValidUploadId('../../bad'), false);
    assert.equal(isValidUploadId('short'), false);
  });

  it('prevents path traversal outside base audio directory', () => {
    const baseDir = path.resolve('/tmp/test-audio-dir');
    assert.equal(
      resolveContainedPath(baseDir, 'vascular-unit-3.mp3'),
      path.join(baseDir, 'vascular-unit-3.mp3')
    );
    assert.equal(resolveContainedPath(baseDir, '../secret.txt'), null);
    assert.equal(resolveContainedPath(baseDir, '/etc/passwd'), null);
    assert.equal(resolveContainedPath(baseDir, ''), null);
  });

  it('extracts safe audio extensions and sanitizes display filenames', () => {
    assert.equal(extractSafeAudioExtension('Gefaesssystem.MP3', ''), '.mp3');
    assert.equal(extractSafeAudioExtension('voice', 'audio/mp4'), '.m4a');
    assert.equal(extractSafeAudioExtension('malware.exe', 'application/octet-stream'), null);
    assert.equal(
      sanitizeDisplayFileName('C:\\fakepath\\Mein Podcast (Lerneinheit 3).mp3'),
      'Mein Podcast (Lerneinheit 3).mp3'
    );
  });

  it('validates chunk upload initialization payloads', () => {
    const valid = validateChunkInitRequest({
      unitId: 'vascular-unit-3',
      fileName: 'Lerneinheit_3_Audio.mp3',
      mimeType: 'audio/mpeg',
      fileSize: 12_500_000,
      totalChunks: 4,
    });
    assert.equal(valid.ok, true);

    const invalidExt = validateChunkInitRequest({
      unitId: 'vascular-unit-3',
      fileName: 'script.js',
      mimeType: 'application/javascript',
      fileSize: 1024,
      totalChunks: 1,
    });
    assert.equal(invalidExt.ok, false);

    const tooManyChunks = validateChunkInitRequest({
      unitId: 'vascular-unit-3',
      fileName: 'big.mp3',
      mimeType: 'audio/mpeg',
      fileSize: 10_000_000,
      totalChunks: 500,
    });
    assert.equal(tooManyChunks.ok, false);
  });

  it('detects valid audio container magic bytes and rejects non-audio files', () => {
    assert.equal(hasValidAudioSignature(Uint8Array.from([0x49, 0x44, 0x33, 0x04])), true); // ID3 MP3
    assert.equal(hasValidAudioSignature(Uint8Array.from([0xff, 0xfb, 0x90, 0x64])), true); // Raw MP3 frame
    assert.equal(
      hasValidAudioSignature(
        Uint8Array.from([0x00, 0x00, 0x00, 0x20, 0x66, 0x74, 0x79, 0x70])
      ),
      true
    ); // M4A ftyp
    assert.equal(
      hasValidAudioSignature(
        Uint8Array.from([
          0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00, 0x57, 0x41, 0x56, 0x45,
        ])
      ),
      true
    ); // WAV
    assert.equal(hasValidAudioSignature(Uint8Array.from([0x4f, 0x67, 0x67, 0x53])), true); // OggS
    assert.equal(hasValidAudioSignature(Uint8Array.from([0x3c, 0x68, 0x74, 0x6d])), false); // "<htm"
    assert.equal(hasValidAudioSignature(Uint8Array.from([0x4d, 0x5a, 0x90, 0x00])), false); // PE EXE
  });
});
