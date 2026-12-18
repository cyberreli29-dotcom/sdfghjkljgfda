import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  clampSeekTime,
  computeSeekTargetAfterSkip,
  extractYouTubeVideoId,
  findChapterIndexForTime,
  findSlideIndexForTime,
  formatAudioTime,
  getYouTubeEmbedUrl,
  isChapterBeyondAudioDuration,
  shouldAcceptSeekedTime,
} from './mediaPlayback.ts';

describe('mediaPlayback utilities', () => {
  it('formats audio timestamps reliably', () => {
    assert.equal(formatAudioTime(0), '0:00');
    assert.equal(formatAudioTime(9), '0:09');
    assert.equal(formatAudioTime(65), '1:05');
    assert.equal(formatAudioTime(Number.NaN), '0:00');
    assert.equal(formatAudioTime(-5), '0:00');
  });

  it('clamps seek times across loaded, cold, and short durations', () => {
    assert.equal(clampSeekTime(-10, 300), 0);
    assert.equal(clampSeekTime(42, 300), 42);
    assert.equal(clampSeekTime(350, 300), 299.9);
    // Cold metadata before duration is known preserves requested jump target
    assert.equal(clampSeekTime(42, 0), 42);
    assert.equal(clampSeekTime(42, Number.NaN), 42);
  });

  it('computes +10s / -10s skips cleanly from current playback or target slide', () => {
    assert.equal(computeSeekTargetAfterSkip(25, 10, 120), 35);
    assert.equal(computeSeekTargetAfterSkip(5, -10, 120), 0);
    assert.equal(computeSeekTargetAfterSkip(116, 10, 120), 119.9);
  });

  it('detects chapter jumps past shorter custom MP3s and validates seeked alignment', () => {
    assert.equal(isChapterBeyondAudioDuration(180, 90), true);
    assert.equal(isChapterBeyondAudioDuration(85, 90), false);
    assert.equal(isChapterBeyondAudioDuration(180, 0), false);
    assert.equal(shouldAcceptSeekedTime(42.3, 42), true);
    assert.equal(shouldAcceptSeekedTime(0, 42), false);
  });

  it('resolves slide & chapter index for any playback time', () => {
    const slides = [
      { timestampSec: 0 },
      { timestampSec: 20 },
      { timestampSec: 45 },
      { timestampSec: 80 },
    ];
    assert.equal(findSlideIndexForTime(slides, 0), 0);
    assert.equal(findSlideIndexForTime(slides, 19.8), 1);
    assert.equal(findSlideIndexForTime(slides, 60), 2);
    assert.equal(findSlideIndexForTime(slides, 100), 3);

    const chapters = [{ timeSec: 0 }, { timeSec: 30 }, { timeSec: 65 }];
    assert.equal(findChapterIndexForTime(chapters, 15), 0);
    assert.equal(findChapterIndexForTime(chapters, 30), 1);
    assert.equal(findChapterIndexForTime(chapters, 90), 2);
  });

  it('extracts YouTube embed URLs from watch, share, and shorts links safely', () => {
    assert.equal(
      extractYouTubeVideoId('https://www.youtube.com/watch?v=7vKPToC-oeY'),
      '7vKPToC-oeY'
    );
    assert.equal(extractYouTubeVideoId('https://youtu.be/7vKPToC-oeY?t=12'), '7vKPToC-oeY');
    assert.equal(extractYouTubeVideoId('https://youtube.com/shorts/abcDEF12345'), 'abcDEF12345');
    assert.equal(
      getYouTubeEmbedUrl('https://www.youtube.com/watch?v=7vKPToC-oeY'),
      'https://www.youtube-nocookie.com/embed/7vKPToC-oeY?rel=0&modestbranding=1'
    );
    assert.equal(getYouTubeEmbedUrl('https://example.com/video.mp4'), null);
    assert.equal(getYouTubeEmbedUrl('not-a-url'), null);
  });
});
