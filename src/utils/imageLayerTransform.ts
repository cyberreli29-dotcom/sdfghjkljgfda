import type { MitschriftImageLayer } from '../types';

export type ImageResizeHandle = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w';

function clamp(v: number, min: number, max: number): number {
  if (!Number.isFinite(v)) return min;
  return Math.max(min, Math.min(max, v));
}

export function moveImageLayer(
  img: MitschriftImageLayer,
  deltaX: number,
  deltaY: number
): MitschriftImageLayer {
  const safeW = clamp(img.w, 0.04, 1);
  const safeH = clamp(img.h, 0.04, 1);
  const nextX = clamp(img.x + deltaX, 0, Math.max(0, 1 - safeW));
  const nextY = clamp(img.y + deltaY, 0, Math.max(0, 1 - safeH));
  return {
    ...img,
    x: Number(nextX.toFixed(4)),
    y: Number(nextY.toFixed(4)),
    w: Number(safeW.toFixed(4)),
    h: Number(safeH.toFixed(4)),
  };
}

export function resizeImageLayer(
  img: MitschriftImageLayer,
  handle: ImageResizeHandle,
  deltaX: number,
  deltaY: number,
  minSize = 0.06,
  preserveAspectRatio?: number
): MitschriftImageLayer {
  let left = clamp(img.x, 0, 1 - minSize);
  let top = clamp(img.y, 0, 1 - minSize);
  let right = clamp(img.x + img.w, left + minSize, 1);
  let bottom = clamp(img.y + img.h, top + minSize, 1);

  const movesLeft = handle === 'nw' || handle === 'w' || handle === 'sw';
  const movesRight = handle === 'ne' || handle === 'e' || handle === 'se';
  const movesTop = handle === 'nw' || handle === 'n' || handle === 'ne';
  const movesBottom = handle === 'sw' || handle === 's' || handle === 'se';

  if (movesLeft) {
    left = clamp(left + deltaX, 0, right - minSize);
  }
  if (movesRight) {
    right = clamp(right + deltaX, left + minSize, 1);
  }
  if (movesTop) {
    top = clamp(top + deltaY, 0, bottom - minSize);
  }
  if (movesBottom) {
    bottom = clamp(bottom + deltaY, top + minSize, 1);
  }

  let w = right - left;
  let h = bottom - top;

  // Optional aspect-ratio lock for corner handles (normalized coordinates where w/h ratio holds)
  if (
    preserveAspectRatio &&
    preserveAspectRatio > 0 &&
    (movesLeft || movesRight) &&
    (movesTop || movesBottom)
  ) {
    const candidateH = w / preserveAspectRatio;
    if (candidateH >= minSize && top + candidateH <= 1) {
      h = candidateH;
      if (movesTop) {
        top = clamp(bottom - h, 0, bottom - minSize);
      }
    } else {
      const clampedH = clamp(h, minSize, 1 - top);
      const candidateW = clampedH * preserveAspectRatio;
      if (candidateW >= minSize) {
        w = clamp(candidateW, minSize, 1 - left);
        h = w / preserveAspectRatio;
      }
    }
  }

  return {
    ...img,
    x: Number(left.toFixed(4)),
    y: Number(top.toFixed(4)),
    w: Number(clamp(w, minSize, 1 - left).toFixed(4)),
    h: Number(clamp(h, minSize, 1 - top).toFixed(4)),
  };
}

export function scaleImageLayerAroundCenter(
  img: MitschriftImageLayer,
  factor: number,
  minSize = 0.08,
  maxSize = 0.96
): MitschriftImageLayer {
  const safeFactor = clamp(factor, 0.25, 4);
  const cx = img.x + img.w / 2;
  const cy = img.y + img.h / 2;

  const maxAllowedScale = Math.min(maxSize / Math.max(0.01, img.w), maxSize / Math.max(0.01, img.h));
  const minAllowedScale = Math.max(minSize / Math.max(0.01, img.w), minSize / Math.max(0.01, img.h));
  const effectiveFactor = clamp(safeFactor, minAllowedScale, Math.max(minAllowedScale, maxAllowedScale));

  const nextW = clamp(img.w * effectiveFactor, minSize, maxSize);
  const nextH = clamp(img.h * effectiveFactor, minSize, maxSize);
  const nextX = clamp(cx - nextW / 2, 0, Math.max(0, 1 - nextW));
  const nextY = clamp(cy - nextH / 2, 0, Math.max(0, 1 - nextH));

  return {
    ...img,
    x: Number(nextX.toFixed(4)),
    y: Number(nextY.toFixed(4)),
    w: Number(nextW.toFixed(4)),
    h: Number(nextH.toFixed(4)),
  };
}

export function reorderImageLayer(
  images: readonly MitschriftImageLayer[],
  imageId: string,
  direction: 'front' | 'back'
): MitschriftImageLayer[] {
  const idx = images.findIndex((i) => i.id === imageId);
  if (idx === -1 || images.length < 2) return [...images];
  const target = images[idx];
  const rest = images.filter((i) => i.id !== imageId);
  return direction === 'front' ? [...rest, target] : [target, ...rest];
}

export function findTopmostImageAtPoint(
  images: readonly MitschriftImageLayer[],
  normX: number,
  normY: number,
  hitPadding = 0.008
): MitschriftImageLayer | null {
  for (let i = images.length - 1; i >= 0; i--) {
    const img = images[i];
    if (
      normX >= img.x - hitPadding &&
      normX <= img.x + img.w + hitPadding &&
      normY >= img.y - hitPadding &&
      normY <= img.y + img.h + hitPadding
    ) {
      return img;
    }
  }
  return null;
}

export function computeDroppedImageBox(
  normX: number | null,
  normY: number | null,
  imageAspectRatio = 16 / 9,
  existingCount = 0,
  pageAspectRatio = 1.414
): { x: number; y: number; w: number; h: number } {
  const safeImgAspect = clamp(imageAspectRatio || 16 / 9, 0.35, 3.0);
  const safePageAspect = clamp(pageAspectRatio || 1.414, 0.5, 2.5);

  const defaultW = 0.44;
  // Convert normalized width to normalized height taking page aspect into account
  const rawH = (defaultW * safePageAspect) / safeImgAspect;
  const w = clamp(rawH > 0.55 ? (0.55 * safeImgAspect) / safePageAspect : defaultW, 0.16, 0.72);
  const h = clamp((w * safePageAspect) / safeImgAspect, 0.12, 0.55);

  const offset = (existingCount % 3) * 0.04;
  const targetCenterX = normX !== null && Number.isFinite(normX) ? normX : 0.42 + offset;
  const targetCenterY = normY !== null && Number.isFinite(normY) ? normY : 0.36 + offset;

  const x = clamp(targetCenterX - w / 2, 0.02, Math.max(0.02, 0.98 - w));
  const y = clamp(targetCenterY - h / 2, 0.02, Math.max(0.02, 0.98 - h));

  return {
    x: Number(x.toFixed(4)),
    y: Number(y.toFixed(4)),
    w: Number(w.toFixed(4)),
    h: Number(h.toFixed(4)),
  };
}
