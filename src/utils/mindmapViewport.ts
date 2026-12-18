export const MIN_MINDMAP_ZOOM = 0.25;
export const MAX_MINDMAP_ZOOM = 2.6;

export interface Point2D {
  x: number;
  y: number;
}

export interface ViewportTransform {
  pan: Point2D;
  zoom: number;
}

export function clampMindmapZoom(zoom: number): number {
  if (!Number.isFinite(zoom)) return 1;
  const clamped = Math.min(MAX_MINDMAP_ZOOM, Math.max(MIN_MINDMAP_ZOOM, zoom));
  return Math.round(clamped * 1000) / 1000;
}

export function clampMindmapPan({
  pan,
  zoom,
  viewportWidth,
  viewportHeight,
  canvasWidth,
  canvasHeight,
}: {
  pan: Point2D;
  zoom: number;
  viewportWidth: number;
  viewportHeight: number;
  canvasWidth: number;
  canvasHeight: number;
}): Point2D {
  if (viewportWidth <= 0 || viewportHeight <= 0) {
    return { x: Math.round(pan.x), y: Math.round(pan.y) };
  }

  const scaledW = canvasWidth * zoom;
  const scaledH = canvasHeight * zoom;

  const minVisibleX = Math.min(120, viewportWidth * 0.35, scaledW * 0.85);
  const minVisibleY = Math.min(100, viewportHeight * 0.35, scaledH * 0.85);

  const minX = minVisibleX - scaledW;
  const maxX = viewportWidth - minVisibleX;
  const minY = minVisibleY - scaledH;
  const maxY = viewportHeight - minVisibleY;

  const clampedX =
    minX <= maxX
      ? Math.min(maxX, Math.max(minX, pan.x))
      : (viewportWidth - scaledW) / 2;
  const clampedY =
    minY <= maxY
      ? Math.min(maxY, Math.max(minY, pan.y))
      : (viewportHeight - scaledH) / 2;

  return {
    x: Math.round(clampedX),
    y: Math.round(clampedY),
  };
}

export function zoomAtFocalPoint({
  pan,
  zoom,
  nextZoom,
  focalX,
  focalY,
}: {
  pan: Point2D;
  zoom: number;
  nextZoom: number;
  focalX: number;
  focalY: number;
}): ViewportTransform {
  const safeZoom = Math.max(MIN_MINDMAP_ZOOM, zoom || 1);
  const clampedNext = clampMindmapZoom(nextZoom);

  const worldX = (focalX - pan.x) / safeZoom;
  const worldY = (focalY - pan.y) / safeZoom;

  return {
    zoom: clampedNext,
    pan: {
      x: Math.round(focalX - worldX * clampedNext),
      y: Math.round(focalY - worldY * clampedNext),
    },
  };
}

export function computePinchTransform({
  startDist,
  currentDist,
  startZoom,
  startPan,
  startMidX,
  startMidY,
  currentMidX,
  currentMidY,
}: {
  startDist: number;
  currentDist: number;
  startZoom: number;
  startPan: Point2D;
  startMidX: number;
  startMidY: number;
  currentMidX: number;
  currentMidY: number;
}): ViewportTransform {
  const safeStartDist = Math.max(8, startDist);
  const safeCurrentDist = Math.max(8, currentDist);
  const safeStartZoom = Math.max(MIN_MINDMAP_ZOOM, startZoom);

  const nextZoom = clampMindmapZoom(safeStartZoom * (safeCurrentDist / safeStartDist));
  const worldX = (startMidX - startPan.x) / safeStartZoom;
  const worldY = (startMidY - startPan.y) / safeStartZoom;

  return {
    zoom: nextZoom,
    pan: {
      x: Math.round(currentMidX - worldX * nextZoom),
      y: Math.round(currentMidY - worldY * nextZoom),
    },
  };
}

export function computeFitViewport({
  viewportWidth,
  viewportHeight,
  canvasWidth,
  canvasHeight,
}: {
  viewportWidth: number;
  viewportHeight: number;
  canvasWidth: number;
  canvasHeight: number;
}): ViewportTransform {
  if (viewportWidth <= 0 || viewportHeight <= 0 || canvasWidth <= 0 || canvasHeight <= 0) {
    return { pan: { x: 16, y: 16 }, zoom: 0.75 };
  }

  const padX = viewportWidth < 640 ? 16 : 36;
  const padY = viewportWidth < 640 ? 16 : 32;
  const availW = Math.max(120, viewportWidth - padX * 2);
  const availH = Math.max(120, viewportHeight - padY * 2);

  const scaleX = availW / canvasWidth;
  const scaleY = availH / canvasHeight;
  const nextZoom = clampMindmapZoom(Math.min(1.05, Math.max(0.28, Math.min(scaleX, scaleY))));

  const renderedW = canvasWidth * nextZoom;
  const renderedH = canvasHeight * nextZoom;

  return {
    zoom: nextZoom,
    pan: {
      x: Math.round(Math.max(12, (viewportWidth - renderedW) / 2)),
      y: Math.round(Math.max(12, (viewportHeight - renderedH) / 2)),
    },
  };
}

export function computeInitialMindmapViewport({
  viewportWidth,
  viewportHeight,
  canvasWidth,
  canvasHeight,
  rootNode,
}: {
  viewportWidth: number;
  viewportHeight: number;
  canvasWidth: number;
  canvasHeight: number;
  rootNode: { x: number; y: number; width: number; height: number } | null;
}): ViewportTransform {
  // Desktop / tablet: fit whole graph neatly
  if (viewportWidth >= 640 || !rootNode) {
    return computeFitViewport({
      viewportWidth,
      viewportHeight,
      canvasWidth,
      canvasHeight,
    });
  }

  // Mobile (< 640px): start at a readable scale focused on root + level-1 branches
  // instead of microscopic ~28% zoom, while keeping pinch-zoom and "Einpassen" available.
  const readableZoom = clampMindmapZoom(
    Math.min(0.8, Math.max(0.56, (viewportWidth - 28) / 560))
  );
  const targetX = Math.round(14 - rootNode.x * readableZoom);
  const rootCenterY = rootNode.y + rootNode.height / 2;
  const targetY = Math.round(viewportHeight / 2 - rootCenterY * readableZoom);

  return {
    zoom: readableZoom,
    pan: clampMindmapPan({
      pan: { x: targetX, y: targetY },
      zoom: readableZoom,
      viewportWidth,
      viewportHeight,
      canvasWidth,
      canvasHeight,
    }),
  };
}

export function computeFocusNodeTransform({
  nodeX,
  nodeY,
  nodeWidth,
  nodeHeight,
  viewportWidth,
  viewportHeight,
  canvasWidth,
  canvasHeight,
  currentZoom,
  minFocusZoom,
}: {
  nodeX: number;
  nodeY: number;
  nodeWidth: number;
  nodeHeight: number;
  viewportWidth: number;
  viewportHeight: number;
  canvasWidth: number;
  canvasHeight: number;
  currentZoom: number;
  minFocusZoom?: number;
}): ViewportTransform {
  const defaultMin = viewportWidth < 640 ? 0.9 : 0.85;
  const nextZoom = clampMindmapZoom(Math.max(currentZoom, minFocusZoom ?? defaultMin));

  const centerX = nodeX + nodeWidth / 2;
  const centerY = nodeY + nodeHeight / 2;

  // Position slightly left of horizontal center so child branches to the right remain visible
  const anchorX = viewportWidth < 640 ? viewportWidth * 0.42 : viewportWidth * 0.45;
  const anchorY = viewportHeight * 0.5;

  const rawPan = {
    x: anchorX - centerX * nextZoom,
    y: anchorY - centerY * nextZoom,
  };

  return {
    zoom: nextZoom,
    pan: clampMindmapPan({
      pan: rawPan,
      zoom: nextZoom,
      viewportWidth,
      viewportHeight,
      canvasWidth,
      canvasHeight,
    }),
  };
}
