import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  getAdjacentStudioStep,
  resolveStudioSwipeDirection,
  STUDIO_STEP_ORDER,
} from './studioSwipe.ts';

describe('studioSwipe', () => {
  it('detects left swipe as next (+1) and right swipe as previous (-1)', () => {
    assert.equal(resolveStudioSwipeDirection(-90, 10, 240), 1);
    assert.equal(resolveStudioSwipeDirection(95, -15, 220), -1);
  });

  it('ignores short drags, vertical scrolling, and slow touches', () => {
    assert.equal(resolveStudioSwipeDirection(-35, 0, 180), 0);
    assert.equal(resolveStudioSwipeDirection(-80, 90, 200), 0);
    assert.equal(resolveStudioSwipeDirection(-120, 5, 1100), 0);
  });

  it('steps cleanly across all 6 studio views including powerpoint without wrapping out of bounds', () => {
    assert.deepEqual(STUDIO_STEP_ORDER, [
      'media',
      'powerpoint',
      'summary',
      'mindmap',
      'flashcards',
      'practice',
    ]);
    assert.equal(getAdjacentStudioStep('media', -1), null);
    assert.equal(getAdjacentStudioStep('media', 1), 'powerpoint');
    assert.equal(getAdjacentStudioStep('powerpoint', -1), 'media');
    assert.equal(getAdjacentStudioStep('powerpoint', 1), 'summary');
    assert.equal(getAdjacentStudioStep('summary', -1), 'powerpoint');
    assert.equal(getAdjacentStudioStep('summary', 1), 'mindmap');
    assert.equal(getAdjacentStudioStep('practice', 1), null);
    assert.equal(getAdjacentStudioStep('practice', -1), 'flashcards');
  });
});
