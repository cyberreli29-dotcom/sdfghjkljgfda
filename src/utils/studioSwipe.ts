export type StudioStepId =
  | 'media'
  | 'powerpoint'
  | 'summary'
  | 'mindmap'
  | 'flashcards'
  | 'practice';

export const STUDIO_STEP_ORDER: StudioStepId[] = [
  'media',
  'powerpoint',
  'summary',
  'mindmap',
  'flashcards',
  'practice',
];

const MIN_SWIPE_DISTANCE_PX = 60;
const HORIZONTAL_DOMINANCE_RATIO = 1.4;
const MAX_SWIPE_DURATION_MS = 750;

/**
 * Resolves a horizontal touch swipe inside the Learning Studio.
 * Swiping finger LEFT (deltaX < 0) advances to the next step (+1).
 * Swiping finger RIGHT (deltaX > 0) returns to the previous step (-1).
 */
export function resolveStudioSwipeDirection(
  deltaX: number,
  deltaY: number,
  elapsedMs: number
): -1 | 0 | 1 {
  if (!Number.isFinite(deltaX) || !Number.isFinite(deltaY) || !Number.isFinite(elapsedMs)) {
    return 0;
  }
  if (elapsedMs < 0 || elapsedMs > MAX_SWIPE_DURATION_MS) {
    return 0;
  }
  if (Math.abs(deltaX) < MIN_SWIPE_DISTANCE_PX) {
    return 0;
  }
  if (Math.abs(deltaX) <= Math.abs(deltaY) * HORIZONTAL_DOMINANCE_RATIO) {
    return 0;
  }
  return deltaX < 0 ? 1 : -1;
}

export function getAdjacentStudioStep(
  currentStep: StudioStepId,
  direction: -1 | 1,
  stepOrder: readonly StudioStepId[] = STUDIO_STEP_ORDER
): StudioStepId | null {
  const currentIdx = stepOrder.indexOf(currentStep);
  if (currentIdx === -1) return null;
  const nextIdx = currentIdx + direction;
  if (nextIdx < 0 || nextIdx >= stepOrder.length) {
    return null;
  }
  return stepOrder[nextIdx];
}
