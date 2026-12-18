import test from 'node:test';
import assert from 'node:assert/strict';
import {
  safeGetLocal,
  safeSetLocal,
  safeGetLocalEntries,
  safeGetSession,
  safeSetSession,
  safeRemoveSession,
} from './storage';

test('safe storage helpers fall back cleanly when window storage throws SecurityError', () => {
  const origWindow = (globalThis as { window?: unknown }).window;
  try {
    (globalThis as { window?: unknown }).window = {
      get localStorage() {
        throw new Error('SecurityError: Access is denied');
      },
      get sessionStorage() {
        throw new Error('SecurityError: Access is denied');
      },
    };

    safeSetLocal('3bt1_test_prefix_a', '42');
    assert.equal(safeGetLocal('3bt1_test_prefix_a'), '42');
    assert.deepEqual(safeGetLocalEntries('3bt1_test_prefix_'), [['3bt1_test_prefix_a', '42']]);

    safeSetSession('3bt1_sess_1', '1');
    assert.equal(safeGetSession('3bt1_sess_1'), '1');
    safeRemoveSession('3bt1_sess_1');
    assert.equal(safeGetSession('3bt1_sess_1'), null);
  } finally {
    (globalThis as { window?: unknown }).window = origWindow;
  }
});
