import type { WorksheetStrokePoint, WorksheetStrokeShape } from '../types';

export interface InkPoint2D {
  x: number;
  y: number;
}

export interface InkSamplePoint {
  x: number;
  y: number;
  p: number;
}

/**
 * Gently smooths incoming raw pointer coordinates against the previous point to
 * suppress hardware jitter without rounding away crisp letter corners.
 */
export function smoothIncomingPoint(
  prevPt: WorksheetStrokePoint | undefined,
  rawPt: WorksheetStrokePoint,
  smoothingFactor = 0.28
): WorksheetStrokePoint {
  if (!prevPt) return rawPt;
  const dist = Math.hypot(rawPt.x - prevPt.x, rawPt.y - prevPt.y);
  // Large fast jumps (or tiny dots) shouldn't lag behind the cursor
  const alpha = dist > 0.045 ? 0.12 : Math.max(0, Math.min(0.6, smoothingFactor));
  const x = Math.min(1, Math.max(0, rawPt.x * (1 - alpha) + prevPt.x * alpha));
  const y = Math.min(1, Math.max(0, rawPt.y * (1 - alpha) + prevPt.y * alpha));
  const p = rawPt.p * (1 - alpha * 0.5) + prevPt.p * (alpha * 0.5);
  return { x, y, p };
}

/**
 * Snaps shape endpoints cleanly when Shift is held (15deg increments for lines/arrows,
 * 1:1 square/circle proportions in visual pixel space), plus subtle 1.5deg magnetic
 * leveling on lines/arrows so near-horizontal/vertical lines draw crisp.
 */
export function snapShapeEndPoint(
  start: WorksheetStrokePoint,
  end: WorksheetStrokePoint,
  shape: WorksheetStrokeShape,
  shiftKey: boolean,
  aspectRatio = 1.414
): WorksheetStrokePoint {
  const safeRatio = Math.max(0.25, Math.min(4, aspectRatio || 1));
  const vx = (end.x - start.x) * safeRatio;
  const vy = end.y - start.y;
  const len = Math.hypot(vx, vy);
  if (len < 1e-5) return end;

  if (shape === 'line' || shape === 'arrow') {
    const angle = Math.atan2(vy, vx);
    if (shiftKey) {
      const step = Math.PI / 12; // 15 deg steps
      const snapped = Math.round(angle / step) * step;
      return {
        x: Math.min(1, Math.max(0, start.x + (Math.cos(snapped) * len) / safeRatio)),
        y: Math.min(1, Math.max(0, start.y + Math.sin(snapped) * len)),
        p: end.p,
      };
    }
    // Gentle 1.5deg magnetic snap to horizontal / vertical axes
    const cardinals = [0, Math.PI / 2, Math.PI, -Math.PI, -Math.PI / 2];
    const magneticRad = (1.5 * Math.PI) / 180;
    for (const c of cardinals) {
      if (Math.abs(angle - c) <= magneticRad) {
        return {
          x: Math.min(1, Math.max(0, start.x + (Math.cos(c) * len) / safeRatio)),
          y: Math.min(1, Math.max(0, start.y + Math.sin(c) * len)),
          p: end.p,
        };
      }
    }
    return end;
  }

  if ((shape === 'rect' || shape === 'circle') && shiftKey) {
    const side = Math.max(Math.abs(vx), Math.abs(vy));
    const sx = vx >= 0 ? 1 : -1;
    const sy = vy >= 0 ? 1 : -1;
    return {
      x: Math.min(1, Math.max(0, start.x + (sx * side) / safeRatio)),
      y: Math.min(1, Math.max(0, start.y + sy * side)),
      p: end.p,
    };
  }

  return end;
}

/**
 * Resamples & applies midpoint spline subdivision to raw normalized points in pixel space,
 * preserving exact start and end coordinates while eliminating polygonal kinks.
 */
export function buildSmoothedPixelPath(
  pts: readonly WorksheetStrokePoint[],
  widthPx: number,
  heightPx: number
): InkSamplePoint[] {
  if (pts.length === 0) return [];
  const raw: InkSamplePoint[] = [];
  for (let i = 0; i < pts.length; i++) {
    const x = pts[i].x * widthPx;
    const y = pts[i].y * heightPx;
    const p = Number.isFinite(pts[i].p) ? Math.min(1, Math.max(0.12, pts[i].p)) : 0.5;
    if (i === 0 || i === pts.length - 1) {
      raw.push({ x, y, p });
    } else {
      const prev = raw[raw.length - 1];
      if (Math.hypot(x - prev.x, y - prev.y) >= 1.1) {
        raw.push({ x, y, p });
      }
    }
  }

  if (raw.length <= 2) return raw;

  // One pass of quadratic midpoint interpolation gives ultra-smooth curves
  // while hugging fast handwriting turns accurately
  const out: InkSamplePoint[] = [raw[0]];
  for (let i = 1; i < raw.length - 1; i++) {
    const p0 = raw[i - 1];
    const p1 = raw[i];
    const p2 = raw[i + 1];
    const mid1x = (p0.x + p1.x) * 0.5;
    const mid1y = (p0.y + p1.y) * 0.5;
    const mid1p = (p0.p + p1.p) * 0.5;
    const mid2x = (p1.x + p2.x) * 0.5;
    const mid2y = (p1.y + p2.y) * 0.5;
    const mid2p = (p1.p + p2.p) * 0.5;

    if (i === 1) {
      out.push({ x: mid1x, y: mid1y, p: mid1p });
    }
    const segLen = Math.hypot(mid2x - mid1x, mid2y - mid1y);
    const steps = segLen > 24 ? 3 : segLen > 8 ? 2 : 1;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      const omt = 1 - t;
      out.push({
        x: omt * omt * mid1x + 2 * omt * t * p1.x + t * t * mid2x,
        y: omt * omt * mid1y + 2 * omt * t * p1.y + t * t * mid2y,
        p: omt * omt * mid1p + 2 * omt * t * p1.p + t * t * mid2p,
      });
    }
  }
  out.push(raw[raw.length - 1]);
  return out;
}

/**
 * Builds a closed variable-width outline polygon for a freehand pen stroke.
 * Blends hardware stylus pressure (when present) with smooth velocity tapering so
 * strokes render with crisp ink flow and zero segment-join notches.
 */
export function buildInkRibbonPolygon(
  pts: readonly WorksheetStrokePoint[],
  widthPx: number,
  heightPx: number,
  baseWidthRatio: number
): InkPoint2D[] {
  const path = buildSmoothedPixelPath(pts, widthPx, heightPx);
  if (path.length === 0) return [];

  const baseDiameter = Math.max(1.3, baseWidthRatio * widthPx);
  const baseRadius = baseDiameter * 0.5;

  if (path.length === 1) {
    const r = baseRadius * (0.65 + path[0].p * 0.7);
    const dot: InkPoint2D[] = [];
    const segs = 12;
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      dot.push({ x: path[0].x + Math.cos(a) * r, y: path[0].y + Math.sin(a) * r });
    }
    return dot;
  }

  let hasHardwarePressure = false;
  for (let i = 0; i < path.length; i++) {
    if (Math.abs(path[i].p - 0.5) > 0.04) {
      hasHardwarePressure = true;
      break;
    }
  }

  // Compute smoothed per-point half-width
  const radii: number[] = new Array(path.length);
  let prevR = baseRadius;
  for (let i = 0; i < path.length; i++) {
    const curr = path[i];
    const prev = path[Math.max(0, i - 1)];
    const stepDist = Math.hypot(curr.x - prev.x, curr.y - prev.y);
    const velocityFactor = Math.max(0.76, Math.min(1.08, 1.08 - Math.min(stepDist, 24) / 75));
    const pressureFactor = 0.62 + curr.p * 0.74;
    const rawR = hasHardwarePressure
      ? baseRadius * (pressureFactor * 0.85 + velocityFactor * 0.15)
      : baseRadius * velocityFactor;

    // Gentle end taper on exit for natural pen lift
    const distFromEnd = path.length - 1 - i;
    const endTaper = distFromEnd === 0 ? 0.72 : distFromEnd === 1 ? 0.86 : 1;
    const targetR = Math.max(0.65, rawR * endTaper);
    prevR = i === 0 ? targetR : prevR * 0.55 + targetR * 0.45;
    radii[i] = prevR;
  }

  const leftPts: InkPoint2D[] = [];
  const rightPts: InkPoint2D[] = [];

  for (let i = 0; i < path.length; i++) {
    const prev = path[Math.max(0, i - 1)];
    const next = path[Math.min(path.length - 1, i + 1)];
    let tx = next.x - prev.x;
    let ty = next.y - prev.y;
    const len = Math.hypot(tx, ty);
    if (len < 1e-5) {
      tx = 1;
      ty = 0;
    } else {
      tx /= len;
      ty /= len;
    }
    const nx = -ty;
    const ny = tx;
    const r = radii[i];
    leftPts.push({ x: path[i].x + nx * r, y: path[i].y + ny * r });
    rightPts.push({ x: path[i].x - nx * r, y: path[i].y - ny * r });
  }

  // Round start cap (sweeping from rightPts[0] at startAngle + PI/2 to leftPts[0] at startAngle - PI/2)
  const startPt = path[0];
  const startNext = path[1];
  const startAngle = Math.atan2(startPt.y - startNext.y, startPt.x - startNext.x);
  const startCap: InkPoint2D[] = [];
  const startR = radii[0];
  for (let s = 1; s <= 5; s++) {
    const a = startAngle + Math.PI / 2 - (s / 6) * Math.PI;
    startCap.push({ x: startPt.x + Math.cos(a) * startR, y: startPt.y + Math.sin(a) * startR });
  }

  // Round end cap
  const endPt = path[path.length - 1];
  const endPrev = path[path.length - 2];
  const endAngle = Math.atan2(endPt.y - endPrev.y, endPt.x - endPrev.x);
  const endCap: InkPoint2D[] = [];
  const endR = radii[radii.length - 1];
  for (let s = 1; s <= 5; s++) {
    const a = endAngle + Math.PI / 2 - (s / 6) * Math.PI;
    endCap.push({ x: endPt.x + Math.cos(a) * endR, y: endPt.y + Math.sin(a) * endR });
  }

  const polygon: InkPoint2D[] = [];
  for (const pt of leftPts) polygon.push(pt);
  for (const pt of endCap) polygon.push(pt);
  for (let i = rightPts.length - 1; i >= 0; i--) polygon.push(rightPts[i]);
  for (const pt of startCap) polygon.push(pt);

  return polygon;
}

/**
 * Builds crisp filled triangular arrowhead vertices and trimmed shaft end coordinates
 * so vector arrows look sharp at any stroke width.
 */
export function buildArrowheadGeometry(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  lineWidth: number
): {
  shaftEnd: InkPoint2D;
  headPolygon: [InkPoint2D, InkPoint2D, InkPoint2D, InkPoint2D] | null;
} {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len <= 4) {
    return { shaftEnd: { x: x2, y: y2 }, headPolygon: null };
  }
  const angle = Math.atan2(dy, dx);
  const headLen = Math.min(30, Math.max(10, lineWidth * 3.6));
  const wingSpread = Math.PI / 6.5;
  const notchDepth = headLen * 0.72;

  const tip: InkPoint2D = { x: x2, y: y2 };
  const wingA: InkPoint2D = {
    x: x2 - headLen * Math.cos(angle - wingSpread),
    y: y2 - headLen * Math.sin(angle - wingSpread),
  };
  const notch: InkPoint2D = {
    x: x2 - notchDepth * Math.cos(angle),
    y: y2 - notchDepth * Math.sin(angle),
  };
  const wingB: InkPoint2D = {
    x: x2 - headLen * Math.cos(angle + wingSpread),
    y: y2 - headLen * Math.sin(angle + wingSpread),
  };
  return {
    shaftEnd: notch,
    headPolygon: [tip, wingA, notch, wingB],
  };
}

/**
 * Builds an expressive fountain-pen / calligraphy ribbon whose stroke thickness modulates
 * smoothly with the angle between writing direction and a classic ~35deg slanted nib.
 */
export function buildCalligraphyPolygon(
  pts: readonly WorksheetStrokePoint[],
  widthPx: number,
  heightPx: number,
  baseWidthRatio: number,
  nibAngleRad = -0.61
): InkPoint2D[] {
  const path = buildSmoothedPixelPath(pts, widthPx, heightPx);
  if (path.length === 0) return [];

  const maxRadius = Math.max(1.5, baseWidthRatio * widthPx * 0.9);
  if (path.length === 1) {
    const p = path[0];
    const rx = maxRadius;
    const ry = Math.max(0.7, maxRadius * 0.34);
    const cosA = Math.cos(nibAngleRad);
    const sinA = Math.sin(nibAngleRad);
    return [
      { x: p.x - rx * cosA + ry * sinA, y: p.y - rx * sinA - ry * cosA },
      { x: p.x + rx * cosA + ry * sinA, y: p.y + rx * sinA - ry * cosA },
      { x: p.x + rx * cosA - ry * sinA, y: p.y + rx * sinA + ry * cosA },
      { x: p.x - rx * cosA - ry * sinA, y: p.y - rx * sinA + ry * cosA },
    ];
  }

  const leftPts: InkPoint2D[] = [];
  const rightPts: InkPoint2D[] = [];
  let prevR = maxRadius * 0.72;

  for (let i = 0; i < path.length; i++) {
    const prev = path[Math.max(0, i - 1)];
    const next = path[Math.min(path.length - 1, i + 1)];
    let tx = next.x - prev.x;
    let ty = next.y - prev.y;
    const len = Math.hypot(tx, ty);
    if (len < 1e-5) {
      tx = 1;
      ty = 0;
    } else {
      tx /= len;
      ty /= len;
    }
    const strokeAngle = Math.atan2(ty, tx);
    // Perpendicular to nib produces bold downstrokes; parallel produces crisp hairlines
    const angleWeight = 0.28 + 0.72 * Math.abs(Math.sin(strokeAngle - nibAngleRad));
    const pressureWeight = 0.72 + path[i].p * 0.56;
    const distFromEnd = path.length - 1 - i;
    const taper = distFromEnd === 0 ? 0.55 : distFromEnd === 1 ? 0.8 : 1;
    const rawR = Math.max(0.65, maxRadius * angleWeight * pressureWeight * taper);
    prevR = i === 0 ? rawR : prevR * 0.45 + rawR * 0.55;

    const nx = -ty;
    const ny = tx;
    leftPts.push({ x: path[i].x + nx * prevR, y: path[i].y + ny * prevR });
    rightPts.push({ x: path[i].x - nx * prevR, y: path[i].y - ny * prevR });
  }

  const polygon: InkPoint2D[] = [];
  for (const pt of leftPts) polygon.push(pt);
  for (let i = rightPts.length - 1; i >= 0; i--) polygon.push(rightPts[i]);
  return polygon;
}

/**
 * Generates deterministic graphite grain offsets along a pencil path so pencil strokes
 * have realistic texture without flickering across redraws.
 */
export function buildPencilGrainDots(
  pts: readonly WorksheetStrokePoint[],
  widthPx: number,
  heightPx: number,
  baseWidthRatio: number,
  seedKey: string
): { x: number; y: number; r: number; alpha: number }[] {
  const path = buildSmoothedPixelPath(pts, widthPx, heightPx);
  if (path.length === 0) return [];
  let hash = 2166136261;
  for (let i = 0; i < seedKey.length; i++) {
    hash ^= seedKey.charCodeAt(i);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  const nextRand = () => {
    hash = (Math.imul(hash, 1664525) + 1013904223) >>> 0;
    return hash / 4294967296;
  };

  const spread = Math.max(1.6, baseWidthRatio * widthPx * 0.72);
  const dots: { x: number; y: number; r: number; alpha: number }[] = [];
  const stride = path.length > 60 ? 2 : 1;
  for (let i = 0; i < path.length; i += stride) {
    const pt = path[i];
    const count = 2;
    for (let g = 0; g < count; g++) {
      const ang = nextRand() * Math.PI * 2;
      const dist = nextRand() * spread;
      dots.push({
        x: pt.x + Math.cos(ang) * dist,
        y: pt.y + Math.sin(ang) * dist,
        r: Math.max(0.55, spread * (0.18 + nextRand() * 0.22)),
        alpha: 0.22 + nextRand() * 0.34,
      });
    }
  }
  return dots;
}
