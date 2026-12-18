export interface TourScrollInput {
  hasTarget: boolean;
  targetTop: number;
  targetHeight: number;
  scrollY: number;
  viewportHeight: number;
  viewportWidth: number;
  prefer?: 'top' | 'bottom';
  isInHeader?: boolean;
  docHeight?: number;
}

export interface TourScrollResult {
  shouldScroll: boolean;
  targetScrollY: number;
}

const BUBBLE_CLEARANCE_PX = 216;
const SCROLL_EPSILON_PX = 16;

function clampScrollY(value: number, viewportHeight: number, docHeight?: number): number {
  const minClamped = Math.max(0, Math.round(value));
  if (typeof docHeight === 'number' && Number.isFinite(docHeight) && docHeight > viewportHeight) {
    const maxScroll = Math.max(0, Math.round(docHeight - viewportHeight));
    return Math.min(maxScroll, minClamped);
  }
  return minClamped;
}

export function computeTourScrollTargetY(input: TourScrollInput): TourScrollResult {
  const {
    hasTarget,
    targetTop,
    targetHeight,
    scrollY,
    viewportHeight,
    viewportWidth,
    prefer,
    isInHeader = false,
    docHeight,
  } = input;

  if (!hasTarget || isInHeader) {
    if (scrollY > 40) {
      return { shouldScroll: true, targetScrollY: 0 };
    }
    return { shouldScroll: false, targetScrollY: Math.max(0, Math.round(scrollY)) };
  }

  const headerHeight = viewportWidth < 640 ? 56 : 64;
  const bottomNavHeight = viewportWidth < 768 ? 60 : 0;
  const safeTop = headerHeight + 14;
  const safeBottom = viewportHeight - bottomNavHeight - 16;
  const absTop = scrollY + targetTop;
  const isSideBubbleViewport = viewportWidth >= 880;

  // Tall sections (such as the full #test-grid): align the top cleanly instead of centering
  if (targetHeight > viewportHeight * 0.45) {
    const desiredTop =
      prefer === 'top'
        ? Math.min(240, Math.max(safeTop + 12, Math.round(viewportHeight * 0.27)))
        : safeTop + 12;

    const minAllowedTop = prefer === 'top' ? BUBBLE_CLEARANCE_PX - 12 : safeTop;
    const maxAllowedTop = Math.min(safeBottom - 140, desiredTop + 90);

    if (targetTop < minAllowedTop || targetTop > maxAllowedTop) {
      const targetScrollY = clampScrollY(absTop - desiredTop, viewportHeight, docHeight);
      return {
        shouldScroll: Math.abs(targetScrollY - scrollY) > SCROLL_EPSILON_PX,
        targetScrollY,
      };
    }
    return { shouldScroll: false, targetScrollY: clampScrollY(scrollY, viewportHeight, docHeight) };
  }

  const targetBottom = targetTop + targetHeight;
  const needsBottomClearance = prefer === 'bottom' || !isSideBubbleViewport;
  const needsTopClearance = prefer === 'top' && absTop >= BUBBLE_CLEARANCE_PX + 12;

  const isCutOffTop = targetTop < (needsTopClearance ? BUBBLE_CLEARANCE_PX : safeTop);
  const isCutOffBottom =
    targetBottom > (needsBottomClearance ? safeBottom - BUBBLE_CLEARANCE_PX : safeBottom);

  if (!isCutOffTop && !isCutOffBottom) {
    return { shouldScroll: false, targetScrollY: clampScrollY(scrollY, viewportHeight, docHeight) };
  }

  let desiredViewportTop: number;
  if (prefer === 'top') {
    desiredViewportTop = Math.min(
      Math.max(safeTop, safeBottom - targetHeight - 16),
      Math.max(BUBBLE_CLEARANCE_PX + 8, Math.round(viewportHeight * 0.42))
    );
  } else {
    const maxTopWithBubble = safeBottom - targetHeight - (needsBottomClearance ? BUBBLE_CLEARANCE_PX : 12);
    const idealTop = Math.round(viewportHeight * 0.24);
    desiredViewportTop = Math.max(safeTop + 6, Math.min(idealTop, maxTopWithBubble));
  }

  const targetScrollY = clampScrollY(absTop - desiredViewportTop, viewportHeight, docHeight);
  return {
    shouldScroll: Math.abs(targetScrollY - scrollY) > SCROLL_EPSILON_PX,
    targetScrollY,
  };
}
