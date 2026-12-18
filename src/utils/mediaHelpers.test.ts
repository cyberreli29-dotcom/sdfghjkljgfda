import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  extractYouTubeEmbedUrl,
  extractYouTubeVideoId,
  formatAudioFileSize,
  formatSecondsAsClock,
  validateAudioFile,
} from './mediaHelpers.ts';

describe('mediaHelpers', () => {
  it('parses standard, short, and embed YouTube URLs into embed URLs', () => {
    assert.equal(
      extractYouTubeVideoId('https://www.youtube.com/watch?v=7vKPToC-oeY'),
      '7vKPToC-oeY'
    );
    assert.equal(
      extractYouTubeEmbedUrl('https://www.youtube.com/watch?v=7vKPToC-oeY'),
      'https://www.youtube.com/embed/7vKPToC-oeY?rel=0'
    );
    assert.equal(
      extractYouTubeEmbedUrl('https://youtu.be/7vKPToC-oeY?t=12'),
      'https://www.youtube.com/embed/7vKPToC-oeY?rel=0'
    );
    assert.equal(extractYouTubeEmbedUrl('https://example.com/video.mp4'), null);
    assert.equal(extractYouTubeEmbedUrl(''), null);
  });

  it('validates uploaded audio files by extension, mime type, and size', () => {
    assert.deepEqual(
      validateAudioFile({ name: 'gefaesssystem.mp3', type: 'audio/mpeg', size: 12_000_000 }),
      { ok: true }
    );
    assert.deepEqual(
      validateAudioFile({ name: 'podcast.M4A', type: '', size: 4_500_000 }),
      { ok: true }
    );

    const badType = validateAudioFile({ name: 'slides.pdf', type: 'application/pdf', size: 1000 });
    assert.equal(badType.ok, false);

    const empty = validateAudioFile({ name: 'empty.mp3', type: 'audio/mpeg', size: 0 });
    assert.equal(empty.ok, false);

    const tooBig = validateAudioFile({
      name: 'huge.wav',
      type: 'audio/wav',
      size: 200 * 1024 * 1024,
    });
    assert.equal(tooBig.ok, false);
  });

  it('formats audio file sizes and clock timestamps cleanly', () => {
    assert.equal(formatAudioFileSize(512 * 1024), '512 KB');
    assert.equal(formatAudioFileSize(12.4 * 1024 * 1024), '12,4 MB');
    assert.equal(formatSecondsAsClock(0), '0:00');
    assert.equal(formatSecondsAsClock(125), '2:05');
  });
});
