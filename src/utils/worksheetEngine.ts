import type { StrokeToolId, WorksheetStroke, WorksheetStrokePoint } from '../types';

export type PointerInputType = 'pen' | 'touch' | 'mouse' | string;
export type WorksheetPointerRole = 'draw' | 'pan_or_zoom' | 'ignore';

/**
 * Determines whether a pointer event should draw on the worksheet canvas.
 * When tablet palm-rejection ("Nur Stift") is active, finger touch events are
 * ignored so the student can scroll/zoom freely while resting their palm,
 * whereas stylus ('pen') and desktop mouse ('mouse') continue to draw.
 */
export function shouldAcceptPointerStroke(
  pointerType: PointerInputType,
  stylusOnlyMode: boolean
): boolean {
  if (!stylusOnlyMode) return true;
  return pointerType === 'pen' || pointerType === 'mouse';
}

/**
 * Classifies any incoming pointer/touch event into 'draw', 'pan_or_zoom', or 'ignore' (palm rejection).
 * Ensures Apple Pencil / S-Pen / stylus ALWAYS writes, while fingers pan & pinch-zoom in Stift mode,
 * and accidental palm touches while the stylus is active or hovering are cleanly ignored.
 */
export function classifyWorksheetPointer(opts: {
  pointerType: PointerInputType;
  touchType?: string;
  stylusOnlyMode: boolean;
  isPenActiveOrRecent: boolean;
  activeTool: string;
}): WorksheetPointerRole {
  const effectiveType: PointerInputType =
    opts.touchType === 'stylus' ? 'pen' : opts.pointerType;

  if (effectiveType === 'pen' || effectiveType === 'mouse') {
    return opts.activeTool === 'pan' ? 'pan_or_zoom' : 'draw';
  }

  // Finger / palm ('touch')
  if (opts.isPenActiveOrRecent) {
    return 'ignore';
  }
  if (opts.stylusOnlyMode || opts.activeTool === 'pan') {
    return 'pan_or_zoom';
  }
  return 'draw';
}

export const MIN_WORKSHEET_ZOOM = 100;
export const MAX_WORKSHEET_ZOOM = 260;

export function clampZoomPercent(
  zoom: number,
  minZoom = MIN_WORKSHEET_ZOOM,
  maxZoom = MAX_WORKSHEET_ZOOM
): number {
  if (!Number.isFinite(zoom)) return minZoom;
  return Math.min(maxZoom, Math.max(minZoom, Math.round(zoom)));
}

export function getTouchDistance(
  p1: { x: number; y: number },
  p2: { x: number; y: number }
): number {
  return Math.hypot(p2.x - p1.x, p2.y - p1.y);
}

export function getTouchMidpoint(
  p1: { x: number; y: number },
  p2: { x: number; y: number }
): { x: number; y: number } {
  return { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
}

export function calculatePinchZoomPercent(
  startDistancePx: number,
  currentDistancePx: number,
  startZoomPercent: number,
  minZoom = MIN_WORKSHEET_ZOOM,
  maxZoom = MAX_WORKSHEET_ZOOM
): number {
  if (!Number.isFinite(startDistancePx) || startDistancePx <= 5) {
    return clampZoomPercent(startZoomPercent, minZoom, maxZoom);
  }
  const ratio = Math.max(0.25, currentDistancePx / startDistancePx);
  return clampZoomPercent(startZoomPercent * ratio, minZoom, maxZoom);
}

/**
 * Computes GPU-composited translate3d + scale parameters during an active 2-finger pinch gesture
 * so zooming runs at 60-120fps without React re-renders, DOM reflow, or canvas reallocation.
 */
export function computePinchTransform(params: {
  startDist: number;
  currentDist: number;
  startZoomPercent: number;
  committedZoomPercent: number;
  anchorContentX: number;
  anchorContentY: number;
  scrollLeft0: number;
  scrollTop0: number;
  currentMidX: number;
  currentMidY: number;
}): {
  targetZoomPercent: number;
  relScale: number;
  tx: number;
  ty: number;
} {
  const targetZoomPercent = calculatePinchZoomPercent(
    params.startDist,
    params.currentDist,
    params.startZoomPercent
  );
  const safeCommitted = Math.max(MIN_WORKSHEET_ZOOM, params.committedZoomPercent);
  const relScale = targetZoomPercent / safeCommitted;
  const tx = params.scrollLeft0 + params.currentMidX - params.anchorContentX * relScale;
  const ty = params.scrollTop0 + params.currentMidY - params.anchorContentY * relScale;
  return { targetZoomPercent, relScale, tx, ty };
}

/**
 * Computes the exact scrollLeft / scrollTop needed immediately after committing a zoomed layout
 * so the focal point beneath the user's fingers never jumps when lifting.
 */
export function computeCommittedScrollOffsets(params: {
  anchorContentX: number;
  anchorContentY: number;
  committedZoomPercent: number;
  targetZoomPercent: number;
  currentMidX: number;
  currentMidY: number;
}): { scrollLeft: number; scrollTop: number } {
  const ratio = params.targetZoomPercent / Math.max(MIN_WORKSHEET_ZOOM, params.committedZoomPercent);
  return {
    scrollLeft: Math.max(0, Math.round(params.anchorContentX * ratio - params.currentMidX)),
    scrollTop: Math.max(0, Math.round(params.anchorContentY * ratio - params.currentMidY)),
  };
}

/**
 * Caps canvas backing bitmap resolution cleanly so zooming to 260% never triggers
 * multi-hundred-megabyte canvas reallocations or browser GPU crashes.
 */
export function computeCanvasBackingSize(
  cssWidth: number,
  cssHeight: number,
  devicePixelRatio: number,
  maxWidthPx = 1650
): { width: number; height: number } {
  const safeW = Math.max(1, cssWidth);
  const safeH = Math.max(1, cssHeight);
  const dpr = Math.min(2, Math.max(1, devicePixelRatio || 1));
  const rawW = safeW * dpr;
  const width = Math.round(Math.min(maxWidthPx, Math.max(safeW, rawW)));
  const height = Math.round((width / safeW) * safeH);
  return { width: Math.max(1, width), height: Math.max(1, height) };
}

/**
 * Clamps a raw pointer coordinate relative to a canvas rect into normalized [0..1]
 * page coordinates so ink strokes stay 1:1 aligned across zoom levels & devices.
 */
export function normalizePagePoint(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
  pressure = 0.5
): WorksheetStrokePoint {
  const safeW = Math.max(1, rect.width);
  const safeH = Math.max(1, rect.height);
  const x = Math.min(1, Math.max(0, (clientX - rect.left) / safeW));
  const y = Math.min(1, Math.max(0, (clientY - rect.top) / safeH));
  const p = Number.isFinite(pressure) && pressure > 0 ? Math.min(1, Math.max(0.15, pressure)) : 0.5;
  return { x, y, p };
}

/**
 * Computes stroke pixel width taking device pressure (for stylus) into account.
 */
export function computeStrokeWidthPx(
  baseWidthRatio: number,
  canvasWidthPx: number,
  pressure: number,
  tool: StrokeToolId
): number {
  const basePx = Math.max(1.2, baseWidthRatio * canvasWidthPx);
  if (tool === 'highlighter' || tool === 'neon') {
    return basePx;
  }
  if (tool === 'fineliner' || tool === 'dashed') {
    return Math.max(1.1, basePx * (tool === 'fineliner' ? 0.78 : 0.92));
  }
  if (tool === 'brush') {
    const factor = 0.55 + Math.min(1, Math.max(0.15, pressure)) * 1.15;
    return Math.max(1.8, basePx * 1.75 * factor);
  }
  if (tool === 'fountain') {
    const factor = 0.72 + Math.min(1, Math.max(0.15, pressure)) * 0.72;
    return Math.max(1.3, basePx * 1.18 * factor);
  }
  const factor = 0.65 + Math.min(1, Math.max(0.15, pressure)) * 0.7;
  return Math.max(1.2, basePx * factor);
}

function distPointToSegmentSq(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  yScale = 1
): number {
  const dx = bx - ax;
  const dy = (by - ay) * yScale;
  const lenSq = dx * dx + dy * dy;
  if (lenSq <= 1e-12) {
    const ex = px - ax;
    const ey = (py - ay) * yScale;
    return ex * ex + ey * ey;
  }
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + ((py - ay) * yScale) * dy) / lenSq));
  const projX = ax + t * dx;
  const projY = ay + t * dy;
  const rx = px - projX;
  const ry = (py - projY) * yScale;
  return rx * rx + ry * ry;
}

/**
 * Returns true if any segment or vertex of `stroke` comes within normalized distance `radius`
 * of `(normX, normY)`. Pass `aspectRatio` (width / height) for exact screen-circular hits.
 */
export function doesEraserHitStroke(
  stroke: WorksheetStroke,
  normX: number,
  normY: number,
  radiusNormalized = 0.022,
  aspectRatio = 1
): boolean {
  const yScale = 1 / Math.max(0.25, Math.min(4, aspectRatio || 1));
  const r2 = radiusNormalized * radiusNormalized;
  const pts = stroke.points;
  if (pts.length === 0) return false;

  if (stroke.shape === 'rect' && pts.length >= 2) {
    const a = pts[0];
    const b = pts[pts.length - 1];
    const minX = Math.min(a.x, b.x);
    const maxX = Math.max(a.x, b.x);
    const minY = Math.min(a.y, b.y);
    const maxY = Math.max(a.y, b.y);
    return (
      distPointToSegmentSq(normX, normY, minX, minY, maxX, minY, yScale) <= r2 ||
      distPointToSegmentSq(normX, normY, maxX, minY, maxX, maxY, yScale) <= r2 ||
      distPointToSegmentSq(normX, normY, maxX, maxY, minX, maxY, yScale) <= r2 ||
      distPointToSegmentSq(normX, normY, minX, maxY, minX, minY, yScale) <= r2
    );
  }

  if (stroke.shape === 'circle' && pts.length >= 2) {
    const a = pts[0];
    const b = pts[pts.length - 1];
    const cx = (a.x + b.x) / 2;
    const cy = (a.y + b.y) / 2;
    const rx = Math.max(0.002, Math.abs(b.x - a.x) / 2);
    const ry = Math.max(0.002, Math.abs(b.y - a.y) / 2);
    const nx = (normX - cx) / rx;
    const ny = (normY - cy) / ry;
    const d = Math.hypot(nx, ny);
    const tol = radiusNormalized / Math.min(rx, ry * yScale);
    return Math.abs(d - 1) <= tol;
  }

  if (pts.length === 1) {
    const dx = pts[0].x - normX;
    const dy = (pts[0].y - normY) * yScale;
    return dx * dx + dy * dy <= r2;
  }

  for (let i = 1; i < pts.length; i++) {
    if (
      distPointToSegmentSq(
        normX,
        normY,
        pts[i - 1].x,
        pts[i - 1].y,
        pts[i].x,
        pts[i].y,
        yScale
      ) <= r2
    ) {
      return true;
    }
  }
  return false;
}

/**
 * Splits a freehand stroke into 0, 1, or multiple sub-strokes by erasing ONLY the
 * points/segments touched inside the circular eraser `(normX, normY, radiusNormalized)`.
 * Shape strokes (`line`, `arrow`, `rect`, `circle`) are removed as a unit if touched.
 */
export function eraseStrokePartial(
  stroke: WorksheetStroke,
  normX: number,
  normY: number,
  radiusNormalized = 0.022,
  aspectRatio = 1
): WorksheetStroke[] {
  const yScale = 1 / Math.max(0.25, Math.min(4, aspectRatio || 1));
  const pts = stroke.points;
  if (pts.length === 0) return [];

  if (!doesEraserHitStroke(stroke, normX, normY, radiusNormalized, aspectRatio)) {
    return [stroke];
  }

  if (stroke.shape && stroke.shape !== 'freehand') {
    return [];
  }

  if (pts.length === 1) {
    const dx = pts[0].x - normX;
    const dy = (pts[0].y - normY) * yScale;
    return dx * dx + dy * dy <= radiusNormalized * radiusNormalized ? [] : [stroke];
  }

  const r2 = radiusNormalized * radiusNormalized;
  const maxSegStep = Math.max(0.0025, radiusNormalized * 0.35);

  // Resample long segments locally so fast pen sweeps split accurately right at the eraser edge
  const dense: WorksheetStrokePoint[] = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const dist = Math.hypot(b.x - a.x, (b.y - a.y) * yScale);
    if (dist > maxSegStep) {
      const steps = Math.min(48, Math.ceil(dist / maxSegStep));
      for (let s = 1; s < steps; s++) {
        const t = s / steps;
        dense.push({
          x: a.x + (b.x - a.x) * t,
          y: a.y + (b.y - a.y) * t,
          p: a.p + (b.p - a.p) * t,
        });
      }
    }
    dense.push(b);
  }

  const segments: WorksheetStrokePoint[][] = [];
  let current: WorksheetStrokePoint[] = [];

  for (let i = 0; i < dense.length; i++) {
    const pt = dense[i];
    const dx = pt.x - normX;
    const dy = (pt.y - normY) * yScale;
    const inside = dx * dx + dy * dy <= r2;
    if (inside) {
      if (current.length >= 2) {
        segments.push(current);
      }
      current = [];
    } else {
      current.push(pt);
    }
  }
  if (current.length >= 2) {
    segments.push(current);
  }

  if (segments.length === 0) return [];
  if (segments.length === 1) {
    return [
      {
        ...stroke,
        points: segments[0],
      },
    ];
  }

  return segments.map((segPts, idx) => ({
    ...stroke,
    id: `${stroke.id}_e${idx}`,
    points: segPts,
  }));
}

/**
 * Applies either `'spot'` (partial) or `'stroke'` (whole-stroke) erasing along a pointer
 * segment from `fromPt` to `toPt` so rapid eraser drags leave zero missed islands.
 */
export function applyEraserToStrokes(
  strokes: readonly WorksheetStroke[],
  fromPt: { x: number; y: number },
  toPt: { x: number; y: number },
  radiusNormalized = 0.022,
  mode: 'spot' | 'stroke' = 'spot',
  aspectRatio = 1
): { strokes: WorksheetStroke[]; changed: boolean } {
  if (strokes.length === 0) {
    return { strokes: [], changed: false };
  }

  const yScale = 1 / Math.max(0.25, Math.min(4, aspectRatio || 1));
  const dist = Math.hypot(toPt.x - fromPt.x, (toPt.y - fromPt.y) * yScale);
  const stepDist = Math.max(0.004, radiusNormalized * 0.45);
  const steps = Math.max(1, Math.min(32, Math.ceil(dist / stepDist)));

  let working = strokes as WorksheetStroke[];
  let changed = false;

  for (let s = 0; s <= steps; s++) {
    const t = steps === 0 ? 1 : s / steps;
    const px = fromPt.x + (toPt.x - fromPt.x) * t;
    const py = fromPt.y + (toPt.y - fromPt.y) * t;

    if (mode === 'stroke') {
      const next = working.filter(
        (st) => !doesEraserHitStroke(st, px, py, radiusNormalized, aspectRatio)
      );
      if (next.length !== working.length) {
        changed = true;
        working = next;
      }
    } else {
      const next: WorksheetStroke[] = [];
      let stepChanged = false;
      for (const st of working) {
        const split = eraseStrokePartial(st, px, py, radiusNormalized, aspectRatio);
        if (split.length !== 1 || split[0] !== st) {
          stepChanged = true;
        }
        for (const piece of split) {
          next.push(piece);
        }
      }
      if (stepChanged) {
        changed = true;
        working = next;
      }
    }

    if (working.length === 0) break;
  }

  return { strokes: changed ? working : (strokes as WorksheetStroke[]), changed };
}

/**
 * Normalizes student English worksheet input for tolerant checking
 * (case-insensitive, trims whitespace, ignores repeated spaces & minor punctuation).
 */
export function normalizeWorksheetAnswer(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, ' ')
    .replace(/^[.,;:!?]+|[.,;:!?]+$/g, '');
}

/**
 * Checks if a user input matches at least one accepted answer or keyword pattern.
 */
export function isWorksheetAnswerMatch(
  userInput: string,
  acceptedPatterns: readonly string[]
): boolean {
  const norm = normalizeWorksheetAnswer(userInput);
  if (!norm) return false;
  return acceptedPatterns.some((pat) => {
    const normPat = normalizeWorksheetAnswer(pat);
    return norm === normPat || norm.includes(normPat);
  });
}

/**
 * Evaluates Bar Chart 2 Exercise 3 sentence-order bubbles.
 * Correct target sentence pair:
 * "The bars for women are yellow and the bars for men are orange. Each bar shows the percentage of women/men who do that task solely."
 */
export function isBarChart2OrderCorrect(selectedIds: readonly string[]): boolean {
  const expected = [
    'bc2-ord-1', // The bars for women
    'bc2-ord-2', // are yellow
    'bc2-ord-3', // and
    'bc2-ord-4', // the bars for men
    'bc2-ord-5', // are orange.
    'bc2-ord-6', // Each bar shows
    'bc2-ord-7', // the percentage of women/men
    'bc2-ord-8', // who do that task solely.
  ];
  if (selectedIds.length !== expected.length) return false;
  return expected.every((id, idx) => selectedIds[idx] === id);
}
