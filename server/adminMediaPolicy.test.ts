import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import {
  buildSafeStoredMaterialName,
  categorizeMaterialExtension,
  extractSafeMaterialExtension,
  filterMaterialsForRole,
  isValidMaterialId,
  isValidMaterialSignature,
  resolveContainedPath,
  sanitizeMaterialUrl,
  validateMaterialChunkInitRequest,
  type AdminMaterialItem,
} from './adminMediaPolicy.ts';

test('extractSafeMaterialExtension allows safe media/document extensions and rejects html/js/svg', () => {
  assert.equal(extractSafeMaterialExtension('knochen.mp3', 'audio/mpeg'), '.mp3');
  assert.equal(extractSafeMaterialExtension('folien.pptx', ''), '.pptx');
  assert.equal(extractSafeMaterialExtension('skript.pdf', 'application/pdf'), '.pdf');
  assert.equal(extractSafeMaterialExtension('evil.html', 'text/html'), null);
  assert.equal(extractSafeMaterialExtension('vector.svg', 'image/svg+xml'), null);
  assert.equal(extractSafeMaterialExtension('payload.js', 'application/javascript'), null);
});

test('isValidMaterialSignature verifies MP3, PDF, PNG, PPTX magic bytes and blocks HTML spoofing', () => {
  assert.equal(
    isValidMaterialSignature('.mp3', new Uint8Array([0x49, 0x44, 0x33, 0x04])),
    true
  );
  assert.equal(
    isValidMaterialSignature('.pdf', new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d])),
    true
  );
  assert.equal(
    isValidMaterialSignature('.pptx', new Uint8Array([0x50, 0x4b, 0x03, 0x04])),
    true
  );
  assert.equal(
    isValidMaterialSignature('.png', new Uint8Array([0x89, 0x50, 0x4e, 0x47])),
    true
  );
  // HTML payload renamed to .pdf or .mp3 must be rejected
  const htmlBytes = new TextEncoder().encode('<script>alert(1)</script>');
  assert.equal(isValidMaterialSignature('.pdf', htmlBytes), false);
  assert.equal(isValidMaterialSignature('.mp3', htmlBytes), false);
  // NUL bytes rejected for .txt/.md
  assert.equal(isValidMaterialSignature('.txt', new Uint8Array([0x41, 0x00, 0x42])), false);
});

test('resolveContainedPath prevents directory traversal', () => {
  const base = path.resolve('/tmp/materials-test');
  assert.ok(resolveContainedPath(base, 'mat_abc123.mp3'));
  assert.equal(resolveContainedPath(base, '../secret.txt'), null);
  assert.equal(resolveContainedPath(base, '../../etc/passwd'), null);
});

test('validateMaterialChunkInitRequest validates payload and defaults title', () => {
  const res = validateMaterialChunkInitRequest({
    title: '',
    description: 'Neue Aufnahme',
    unitId: 'anatomie-knochen-1',
    visibility: 'public',
    fileName: '../Ordner/Knochen Podcast.mp3',
    mimeType: 'audio/mpeg',
    fileSize: 1024 * 500,
    totalChunks: 1,
  });

  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.fileName, 'Knochen Podcast.mp3');
    assert.equal(res.title, 'Knochen Podcast');
    assert.equal(res.category, 'audio');
    assert.equal(res.visibility, 'public');
    assert.equal(res.unitId, 'anatomie-knochen-1');
  }
});

test('filterMaterialsForRole hides admin_only items from students', () => {
  const items: AdminMaterialItem[] = [
    {
      id: 'mat_public_1',
      kind: 'file',
      category: 'audio',
      title: 'Knochen MP3',
      description: '',
      unitId: 'anatomie-knochen-1',
      visibility: 'public',
      fileName: 'knochen.mp3',
      storedFileName: 'mat_public_1.mp3',
      url: '/assets/materials/mat_public_1.mp3',
      externalUrl: null,
      mimeType: 'audio/mpeg',
      fileSize: 1024,
      createdAtIso: '2026-01-02T10:00:00.000Z',
      createdByEmail: 'cyber.reli29@gmail.com',
    },
    {
      id: 'mat_admin_2',
      kind: 'note',
      category: 'note',
      title: 'Material für KI-Erstellung',
      description: 'Neuer Link',
      unitId: null,
      visibility: 'admin_only',
      fileName: null,
      storedFileName: null,
      url: null,
      externalUrl: 'https://notebooklm.link.google/test',
      mimeType: 'text/plain',
      fileSize: 0,
      createdAtIso: '2026-01-03T10:00:00.000Z',
      createdByEmail: 'cyber.reli29@gmail.com',
    },
  ];

  assert.equal(filterMaterialsForRole(items, false).length, 1);
  assert.equal(filterMaterialsForRole(items, false)[0]?.id, 'mat_public_1');
  assert.equal(filterMaterialsForRole(items, true).length, 2);
  assert.equal(filterMaterialsForRole(items, true)[0]?.id, 'mat_admin_2');
});

test('material ID, URL, and stored file naming helpers reject unsafe values', () => {
  assert.equal(isValidMaterialId('mat_ab12345'), true);
  assert.equal(isValidMaterialId('../bad'), false);
  assert.equal(buildSafeStoredMaterialName('mat_ab12345', '.mp3'), 'mat_ab12345.mp3');
  assert.equal(categorizeMaterialExtension('.mp4'), 'video');
  assert.equal(sanitizeMaterialUrl('https://notebooklm.link.google/RgAEht0D9WpL'), 'https://notebooklm.link.google/RgAEht0D9WpL');
  assert.equal(sanitizeMaterialUrl('javascript:alert(1)'), null);
});
