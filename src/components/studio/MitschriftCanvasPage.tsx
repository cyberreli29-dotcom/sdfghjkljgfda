import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDownToLine,
  ArrowUpToLine,
  Move,
  PenTool,
  RotateCw,
  Trash2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type {
  MitschriftImageLayer,
  MitschriftPage,
  MitschriftTemplate,
  StrokeToolId,
  WorksheetEraserMode,
  WorksheetStroke,
  WorksheetStrokeShape,
  WorksheetTextBox,
} from '../../types';
import {
  parseDraggedAsset,
  type MitschriftDraggedAsset,
} from '../../utils/assetDragDrop';
import { compressImageUrlToDataUrl, rotateImageDataUrl90 } from '../../utils/imageCompress';
import {
  moveImageLayer,
  reorderImageLayer,
  resizeImageLayer,
  scaleImageLayerAroundCenter,
  type ImageResizeHandle,
} from '../../utils/imageLayerTransform';
import {
  drawEraserCursorOverlay,
  drawPenNibOverlay,
  drawSmoothStroke,
  isHighlighterStrokeTool,
} from '../../utils/inkCanvasRenderer';
import {
  smoothIncomingPoint,
  snapShapeEndPoint,
} from '../../utils/inkGeometry';
import { BLUEPRINT_LIMITS } from '../../utils/validation';
import {
  applyEraserToStrokes,
  classifyWorksheetPointer,
  computeCanvasBackingSize,
  normalizePagePoint,
} from '../../utils/worksheetEngine';

export type MitschriftActiveTool =
  | StrokeToolId
  | 'select'
  | 'line'
  | 'arrow'
  | 'rect'
  | 'circle'
  | 'eraser'
  | 'text'
  | 'pan';

export function isInkStrokeTool(tool: MitschriftActiveTool): tool is StrokeToolId {
  return (
    tool === 'pen' ||
    tool === 'fineliner' ||
    tool === 'fountain' ||
    tool === 'pencil' ||
    tool === 'brush' ||
    tool === 'dashed' ||
    tool === 'highlighter' ||
    tool === 'neon'
  );
}

export interface MitschriftStylusSession {
  activePenPointerId: number | null;
  lastPenActivityMs: number;
  isLiveZooming: boolean;
  isTwoFingerGesture: boolean;
  cancelActiveTouchStroke: (() => void) | null;
  stopInertia: (() => void) | null;
}

const PEN_PALM_COOLDOWN_MS = 450;

export function isMitschriftPenSessionActive(
  session: MitschriftStylusSession,
  nowMs = performance.now()
): boolean {
  return (
    session.activePenPointerId !== null ||
    nowMs - session.lastPenActivityMs < PEN_PALM_COOLDOWN_MS
  );
}

function getPaperPatternStyle(template: MitschriftTemplate): React.CSSProperties {
  if (template === 'lined') {
    return {
      backgroundColor: '#ffffff',
      backgroundImage:
        'linear-gradient(to right, transparent 62px, #fecaca 62px, #fecaca 64px, transparent 64px), linear-gradient(to bottom, transparent 31px, #dbe4ee 32px)',
      backgroundSize: '100% 100%, 100% 32px',
    };
  }
  if (template === 'grid') {
    return {
      backgroundColor: '#ffffff',
      backgroundImage:
        'linear-gradient(to right, #e2e8f0 1px, transparent 1px), linear-gradient(to bottom, #e2e8f0 1px, transparent 1px)',
      backgroundSize: '26px 26px',
    };
  }
  if (template === 'dotted') {
    return {
      backgroundColor: '#ffffff',
      backgroundImage: 'radial-gradient(#94a3b8 1.15px, transparent 1.15px)',
      backgroundSize: '22px 22px',
    };
  }
  return { backgroundColor: '#ffffff' };
}

const RESIZE_HANDLES: {
  id: ImageResizeHandle;
  style: React.CSSProperties;
  cursorClass: string;
  label: string;
}[] = [
  { id: 'nw', style: { left: 0, top: 0, transform: 'translate(-50%, -50%)' }, cursorClass: 'cursor-nwse-resize', label: 'Oben links skalieren' },
  { id: 'n', style: { left: '50%', top: 0, transform: 'translate(-50%, -50%)' }, cursorClass: 'cursor-ns-resize', label: 'Oben skalieren' },
  { id: 'ne', style: { left: '100%', top: 0, transform: 'translate(-50%, -50%)' }, cursorClass: 'cursor-nesw-resize', label: 'Oben rechts skalieren' },
  { id: 'e', style: { left: '100%', top: '50%', transform: 'translate(-50%, -50%)' }, cursorClass: 'cursor-ew-resize', label: 'Rechts skalieren' },
  { id: 'se', style: { left: '100%', top: '100%', transform: 'translate(-50%, -50%)' }, cursorClass: 'cursor-nwse-resize', label: 'Unten rechts skalieren' },
  { id: 's', style: { left: '50%', top: '100%', transform: 'translate(-50%, -50%)' }, cursorClass: 'cursor-ns-resize', label: 'Unten skalieren' },
  { id: 'sw', style: { left: 0, top: '100%', transform: 'translate(-50%, -50%)' }, cursorClass: 'cursor-nesw-resize', label: 'Unten links skalieren' },
  { id: 'w', style: { left: 0, top: '50%', transform: 'translate(-50%, -50%)' }, cursorClass: 'cursor-ew-resize', label: 'Links skalieren' },
];

interface MitschriftCanvasPageProps {
  page: MitschriftPage;
  totalPages: number;
  readOnly?: boolean;
  activeTool: MitschriftActiveTool;
  lastInkTool?: StrokeToolId;
  eraserMode: WorksheetEraserMode;
  eraserRadius: number;
  penColor: string;
  highlighterColor: string;
  penWidthRatio: number;
  stylusOnlyMode: boolean;
  zoomPercent: number;
  selectedImageId: string | null;
  stylusSessionRef: React.MutableRefObject<MitschriftStylusSession>;
  onPageInteract: (pageNumber: number) => void;
  onSelectImage: (imageId: string | null) => void;
  onActivateSelectTool?: () => void;
  onReturnToPen?: () => void;
  onDropAssetOnPage?: (
    pageNumber: number,
    asset: MitschriftDraggedAsset,
    normX: number,
    normY: number
  ) => void;
  onChangePage: (pageNumber: number, updater: (prev: MitschriftPage) => MitschriftPage) => void;
  onDeletePage?: (pageNumber: number) => void;
  registerPageRef?: (pageNumber: number, el: HTMLDivElement | null) => void;
  registerCanvasRef?: (pageNumber: number, el: HTMLCanvasElement | null) => void;
}

export function MitschriftCanvasPage({
  page,
  totalPages,
  readOnly = false,
  activeTool,
  lastInkTool = 'pen',
  eraserMode,
  eraserRadius,
  penColor,
  highlighterColor,
  penWidthRatio,
  stylusOnlyMode,
  zoomPercent,
  selectedImageId,
  stylusSessionRef,
  onPageInteract,
  onSelectImage,
  onActivateSelectTool,
  onReturnToPen,
  onDropAssetOnPage,
  onChangePage,
  onDeletePage,
  registerPageRef,
  registerCanvasRef,
}: MitschriftCanvasPageProps) {
  const [editingBoxId, setEditingBoxId] = useState<string | null>(null);
  const [draftText, setDraftText] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);
  const [rotatingImageId, setRotatingImageId] = useState<string | null>(null);
  const [draftImageRect, setDraftImageRect] = useState<{
    id: string;
    box: MitschriftImageLayer;
  } | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const staticCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeStrokeRef = useRef<WorksheetStroke | null>(null);
  const draftEraserStrokesRef = useRef<WorksheetStroke[] | null>(null);
  const draftEraserChangedRef = useRef(false);
  const lastEraserPtRef = useRef<{ x: number; y: number } | null>(null);
  const hoverCursorRef = useRef<{ x: number; y: number } | null>(null);
  const compositeRafRef = useRef<number | null>(null);
  const activePointerIdRef = useRef<number | null>(null);
  const activePointerTypeRef = useRef<string | null>(null);
  const strokeStartMsRef = useRef<number>(0);
  const strokesRef = useRef<WorksheetStroke[]>(page.strokes);
  strokesRef.current = page.strokes;
  const cssSizeRef = useRef<{ width: number; height: number }>({ width: 0, height: 0 });
  const textInputRef = useRef<HTMLTextAreaElement | null>(null);

  const imgDragRef = useRef<{
    pointerId: number;
    imageId: string;
    mode: 'move' | ImageResizeHandle;
    startClientX: number;
    startClientY: number;
    originImg: MitschriftImageLayer;
    stageWidth: number;
    stageHeight: number;
    latestBox: MitschriftImageLayer;
  } | null>(null);

  const pageAspect = page.aspectRatio || 1.414;

  const activeToolRef = useRef(activeTool);
  activeToolRef.current = activeTool;
  const lastInkToolRef = useRef(lastInkTool);
  lastInkToolRef.current = lastInkTool;
  const eraserModeRef = useRef(eraserMode);
  eraserModeRef.current = eraserMode;
  const eraserRadiusRef = useRef(eraserRadius);
  eraserRadiusRef.current = eraserRadius;
  const penColorRef = useRef(penColor);
  penColorRef.current = penColor;
  const highlighterColorRef = useRef(highlighterColor);
  highlighterColorRef.current = highlighterColor;
  const penWidthRatioRef = useRef(penWidthRatio);
  penWidthRatioRef.current = penWidthRatio;

  const compositeVisibleFrame = useCallback(() => {
    const canvas = canvasRef.current;
    const staticCanvas = staticCanvasRef.current;
    const { width: cssW, height: cssH } = cssSizeRef.current;
    if (!canvas || cssW <= 0 || cssH <= 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(canvas.width / cssW, 0, 0, canvas.height / cssH, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);

    if (staticCanvas && staticCanvas.width > 0 && staticCanvas.height > 0) {
      ctx.drawImage(staticCanvas, 0, 0, cssW, cssH);
    }

    if (activeStrokeRef.current) {
      drawSmoothStroke(ctx, activeStrokeRef.current, cssW, cssH);
    }

    const hover = hoverCursorRef.current;
    if (hover && !readOnly && !stylusSessionRef.current.isLiveZooming) {
      const tool = activeToolRef.current;
      if (tool === 'eraser') {
        drawEraserCursorOverlay(
          ctx,
          hover.x,
          hover.y,
          eraserRadiusRef.current,
          cssW,
          cssH,
          eraserModeRef.current
        );
      } else if (isInkStrokeTool(tool)) {
        const isHl = isHighlighterStrokeTool(tool);
        drawPenNibOverlay(
          ctx,
          hover.x,
          hover.y,
          isHl ? 0.022 : penWidthRatioRef.current,
          isHl ? highlighterColorRef.current : penColorRef.current,
          cssW,
          cssH,
          tool
        );
      }
    }
  }, [readOnly, stylusSessionRef]);

  const scheduleComposite = useCallback(() => {
    if (compositeRafRef.current !== null) return;
    compositeRafRef.current = window.requestAnimationFrame(() => {
      compositeRafRef.current = null;
      compositeVisibleFrame();
    });
  }, [compositeVisibleFrame]);

  useEffect(() => {
    return () => {
      if (compositeRafRef.current !== null) {
        window.cancelAnimationFrame(compositeRafRef.current);
      }
    };
  }, []);

  const rebuildStaticCache = useCallback(
    (sourceStrokes?: readonly WorksheetStroke[]) => {
      const canvas = canvasRef.current;
      const stage = stageRef.current;
      if (!canvas || !stage) return;

      const cssWidth = stage.clientWidth;
      const cssHeight = stage.clientHeight;
      if (cssWidth <= 0 || cssHeight <= 0) return;
      cssSizeRef.current = { width: cssWidth, height: cssHeight };

      const { width: targetW, height: targetH } = computeCanvasBackingSize(
        cssWidth,
        cssHeight,
        window.devicePixelRatio || 1,
        1650
      );

      if (Math.abs(canvas.width - targetW) >= 2 || Math.abs(canvas.height - targetH) >= 2) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      if (!staticCanvasRef.current) {
        staticCanvasRef.current = document.createElement('canvas');
      }
      const staticCanvas = staticCanvasRef.current;
      if (staticCanvas.width !== canvas.width || staticCanvas.height !== canvas.height) {
        staticCanvas.width = canvas.width;
        staticCanvas.height = canvas.height;
      }

      const sctx = staticCanvas.getContext('2d');
      if (sctx) {
        sctx.setTransform(staticCanvas.width / cssWidth, 0, 0, staticCanvas.height / cssHeight, 0, 0);
        sctx.clearRect(0, 0, cssWidth, cssHeight);
        const list = sourceStrokes ?? draftEraserStrokesRef.current ?? strokesRef.current;
        for (const s of list) {
          drawSmoothStroke(sctx, s, cssWidth, cssHeight);
        }
      }

      compositeVisibleFrame();
    },
    [compositeVisibleFrame]
  );

  useEffect(() => {
    rebuildStaticCache(page.strokes);
  }, [page.strokes, zoomPercent, rebuildStaticCache]);

  useEffect(() => {
    scheduleComposite();
  }, [activeTool, eraserMode, eraserRadius, penColor, highlighterColor, penWidthRatio, scheduleComposite]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || typeof ResizeObserver === 'undefined') return;
    const obs = new ResizeObserver(() => {
      if (stylusSessionRef.current.isLiveZooming) return;
      rebuildStaticCache();
    });
    obs.observe(stage);
    return () => obs.disconnect();
  }, [rebuildStaticCache, stylusSessionRef]);

  useEffect(() => {
    if (readOnly) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onNativeTouch = (e: TouchEvent) => {
      if (activeToolRef.current === 'select') return;
      const hasStylus = Array.from(e.touches).some(
        (t) => (t as Touch & { touchType?: string }).touchType === 'stylus'
      );
      if (
        hasStylus ||
        !stylusOnlyMode ||
        e.touches.length >= 2 ||
        isMitschriftPenSessionActive(stylusSessionRef.current)
      ) {
        e.preventDefault();
      }
    };
    canvas.addEventListener('touchstart', onNativeTouch, { passive: false });
    canvas.addEventListener('touchmove', onNativeTouch, { passive: false });
    return () => {
      canvas.removeEventListener('touchstart', onNativeTouch);
      canvas.removeEventListener('touchmove', onNativeTouch);
    };
  }, [readOnly, stylusOnlyMode, stylusSessionRef]);

  useEffect(() => {
    if (editingBoxId && textInputRef.current) {
      textInputRef.current.focus();
    }
  }, [editingBoxId]);

  const commitTextBox = () => {
    if (!editingBoxId) return;
    const trimmed = draftText.trim();
    onChangePage(page.pageNumber, (prev) => ({
      ...prev,
      textBoxes: trimmed
        ? prev.textBoxes.map((b) => (b.id === editingBoxId ? { ...b, text: draftText } : b))
        : prev.textBoxes.filter((b) => b.id !== editingBoxId),
    }));
    setEditingBoxId(null);
    setDraftText('');
  };

  const cancelTouchStrokeIfPinching = useCallback(() => {
    if (activePointerIdRef.current === null || activePointerTypeRef.current !== 'touch') {
      return;
    }
    const canvas = canvasRef.current;
    const pid = activePointerIdRef.current;
    activePointerIdRef.current = null;
    activePointerTypeRef.current = null;
    activeStrokeRef.current = null;
    draftEraserStrokesRef.current = null;
    draftEraserChangedRef.current = false;
    hoverCursorRef.current = null;
    if (canvas) {
      try {
        if (canvas.hasPointerCapture(pid)) {
          canvas.releasePointerCapture(pid);
        }
      } catch {
        // Ignore
      }
    }
    rebuildStaticCache(strokesRef.current);
  }, [rebuildStaticCache]);

  const handlePointerEnterOrHover = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (readOnly) return;
    if (e.pointerType === 'pen') {
      stylusSessionRef.current.lastPenActivityMs = performance.now();
    }
    if (
      activePointerIdRef.current === null &&
      (e.pointerType === 'mouse' || e.pointerType === 'pen')
    ) {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const pt = normalizePagePoint(
        e.clientX,
        e.clientY,
        canvas.getBoundingClientRect(),
        e.pressure
      );
      hoverCursorRef.current = { x: pt.x, y: pt.y };
      scheduleComposite();
    }
  };

  const handlePointerLeave = () => {
    if (hoverCursorRef.current !== null && activePointerIdRef.current === null) {
      hoverCursorRef.current = null;
      scheduleComposite();
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (readOnly) return;
    if (activeTool === 'select') {
      onPageInteract(page.pageNumber);
      onSelectImage(null);
      return;
    }

    const now = performance.now();
    const session = stylusSessionRef.current;
    if (e.pointerType === 'pen') {
      session.lastPenActivityMs = now;
    }

    const touchType = (e.nativeEvent as unknown as { touchType?: string }).touchType;
    const role = classifyWorksheetPointer({
      pointerType: e.pointerType,
      touchType,
      stylusOnlyMode,
      isPenActiveOrRecent: isMitschriftPenSessionActive(session, now),
      activeTool: activeTool === 'pan' ? 'pan' : 'pen',
    });

    if (role === 'ignore') {
      e.stopPropagation();
      return;
    }
    if (role === 'pan_or_zoom' || (e.pointerType === 'touch' && session.isTwoFingerGesture)) {
      return;
    }

    onPageInteract(page.pageNumber);
    if (selectedImageId) {
      onSelectImage(null);
    }

    if (activeTool === 'text') {
      const canvas = canvasRef.current;
      if (!canvas) return;
      e.stopPropagation();
      const pt = normalizePagePoint(
        e.clientX,
        e.clientY,
        canvas.getBoundingClientRect(),
        e.pressure
      );
      const newBox: WorksheetTextBox = {
        id: `tb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        x: Math.min(0.75, Math.max(0.04, pt.x)),
        y: Math.min(0.9, Math.max(0.03, pt.y)),
        text: '',
        color: penColor,
        fontSizeRatio: 0.017,
      };
      onChangePage(page.pageNumber, (prev) => ({
        ...prev,
        textBoxes: [...prev.textBoxes, newBox],
      }));
      setEditingBoxId(newBox.id);
      setDraftText('');
      return;
    }

    if (e.button !== 0 && e.pointerType === 'mouse') return;
    session.stopInertia?.();
    e.preventDefault();
    e.stopPropagation();

    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic capture failures
    }

    if (e.pointerType === 'pen') {
      session.activePenPointerId = e.pointerId;
      session.lastPenActivityMs = now;
    }

    const pt = normalizePagePoint(
      e.clientX,
      e.clientY,
      canvas.getBoundingClientRect(),
      e.pressure
    );
    hoverCursorRef.current = { x: pt.x, y: pt.y };

    if (activeTool === 'eraser') {
      activePointerIdRef.current = e.pointerId;
      activePointerTypeRef.current = e.pointerType;
      lastEraserPtRef.current = { x: pt.x, y: pt.y };
      const initial = strokesRef.current;
      const res = applyEraserToStrokes(
        initial,
        pt,
        pt,
        eraserRadius,
        eraserMode,
        pageAspect
      );
      draftEraserStrokesRef.current = res.strokes;
      draftEraserChangedRef.current = res.changed;
      if (res.changed) {
        rebuildStaticCache(res.strokes);
      } else {
        scheduleComposite();
      }
      return;
    }

    activePointerIdRef.current = e.pointerId;
    activePointerTypeRef.current = e.pointerType;
    strokeStartMsRef.current = now;
    if (e.pointerType === 'touch') {
      session.cancelActiveTouchStroke = () => {
        if (performance.now() - strokeStartMsRef.current < 160) {
          cancelTouchStrokeIfPinching();
        }
      };
    }

    const shape: WorksheetStrokeShape =
      activeTool === 'line' ||
      activeTool === 'arrow' ||
      activeTool === 'rect' ||
      activeTool === 'circle'
        ? activeTool
        : 'freehand';

    const resolvedStrokeTool: StrokeToolId = isInkStrokeTool(activeTool)
      ? activeTool
      : isHighlighterStrokeTool(lastInkToolRef.current)
      ? 'pen'
      : lastInkToolRef.current;
    const isHl = isHighlighterStrokeTool(resolvedStrokeTool);

    const newStroke: WorksheetStroke = {
      id: `st-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      tool: resolvedStrokeTool,
      color: isHl ? highlighterColor : penColor,
      widthRatio: isHl ? 0.022 : penWidthRatio,
      points: [pt],
      shape,
    };
    activeStrokeRef.current = newStroke;
    scheduleComposite();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (readOnly) return;
    const now = performance.now();
    const session = stylusSessionRef.current;
    if (e.pointerType === 'pen') {
      session.lastPenActivityMs = now;
    }
    if (activePointerIdRef.current !== e.pointerId) return;

    if (e.pointerType === 'touch' && session.isTwoFingerGesture) {
      cancelTouchStrokeIfPinching();
      return;
    }

    e.preventDefault();
    e.stopPropagation();

    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();

    const coalesced =
      typeof (e.nativeEvent as PointerEvent).getCoalescedEvents === 'function'
        ? (e.nativeEvent as PointerEvent).getCoalescedEvents()
        : null;
    const eventList = coalesced && coalesced.length > 0 ? coalesced : [e.nativeEvent];

    if (activeTool === 'eraser') {
      const lastEv = eventList[eventList.length - 1];
      const pt = normalizePagePoint(lastEv.clientX, lastEv.clientY, rect, lastEv.pressure);
      const prevPt = lastEraserPtRef.current || pt;
      lastEraserPtRef.current = { x: pt.x, y: pt.y };
      hoverCursorRef.current = { x: pt.x, y: pt.y };

      const currentStrokes = draftEraserStrokesRef.current ?? strokesRef.current;
      const res = applyEraserToStrokes(
        currentStrokes,
        prevPt,
        pt,
        eraserRadius,
        eraserMode,
        pageAspect
      );
      if (res.changed) {
        draftEraserStrokesRef.current = res.strokes;
        draftEraserChangedRef.current = true;
        rebuildStaticCache(res.strokes);
      } else {
        scheduleComposite();
      }
      return;
    }

    const active = activeStrokeRef.current;
    if (!active) return;

    if (active.shape && active.shape !== 'freehand') {
      const lastEv = eventList[eventList.length - 1];
      const rawPt = normalizePagePoint(lastEv.clientX, lastEv.clientY, rect, lastEv.pressure);
      const snappedPt = snapShapeEndPoint(
        active.points[0],
        rawPt,
        active.shape,
        Boolean(e.shiftKey),
        pageAspect
      );
      if (active.points.length === 1) {
        active.points.push(snappedPt);
      } else {
        active.points[1] = snappedPt;
      }
      hoverCursorRef.current = { x: snappedPt.x, y: snappedPt.y };
      scheduleComposite();
      return;
    }

    const minDist = 0.0012 / Math.max(1, zoomPercent / 100);
    const prevLen = active.points.length;
    for (let i = 0; i < eventList.length; i++) {
      const ev = eventList[i];
      const rawPt = normalizePagePoint(ev.clientX, ev.clientY, rect, ev.pressure);
      const lastPt = active.points[active.points.length - 1];
      if (!lastPt || Math.hypot(rawPt.x - lastPt.x, rawPt.y - lastPt.y) >= minDist) {
        active.points.push(smoothIncomingPoint(lastPt, rawPt, 0.26));
      }
    }

    if (active.points.length !== prevLen) {
      const latest = active.points[active.points.length - 1];
      hoverCursorRef.current = { x: latest.x, y: latest.y };
      scheduleComposite();
    }
  };

  const finishStroke = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (readOnly) return;
    const session = stylusSessionRef.current;
    if (e.pointerType === 'pen') {
      if (session.activePenPointerId === e.pointerId) {
        session.activePenPointerId = null;
      }
      session.lastPenActivityMs = performance.now();
    }
    if (session.cancelActiveTouchStroke) {
      session.cancelActiveTouchStroke = null;
    }

    if (activePointerIdRef.current !== e.pointerId) return;
    activePointerIdRef.current = null;
    activePointerTypeRef.current = null;
    lastEraserPtRef.current = null;

    const canvas = canvasRef.current;
    if (canvas) {
      try {
        if (canvas.hasPointerCapture(e.pointerId)) {
          canvas.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore
      }
    }

    if (e.pointerType === 'touch') {
      hoverCursorRef.current = null;
    }

    if (draftEraserStrokesRef.current !== null) {
      const committedErased = draftEraserStrokesRef.current;
      const didChange = draftEraserChangedRef.current;
      draftEraserStrokesRef.current = null;
      draftEraserChangedRef.current = false;
      if (didChange) {
        onChangePage(page.pageNumber, (prev) => ({
          ...prev,
          strokes: committedErased,
        }));
      } else {
        scheduleComposite();
      }
      return;
    }

    const finished = activeStrokeRef.current;
    activeStrokeRef.current = null;
    if (finished && finished.points.length > 0) {
      if (canvas && (!finished.shape || finished.shape === 'freehand')) {
        const endPt = normalizePagePoint(
          e.clientX,
          e.clientY,
          canvas.getBoundingClientRect(),
          e.pressure
        );
        const lastPt = finished.points[finished.points.length - 1];
        if (Math.hypot(endPt.x - lastPt.x, endPt.y - lastPt.y) >= 0.0008) {
          finished.points.push(endPt);
        }
      }
      onChangePage(page.pageNumber, (prev) => ({
        ...prev,
        strokes: [...prev.strokes, finished],
      }));
    } else {
      scheduleComposite();
    }
  };

  // Interactive Photo Move & 8-Handle Resize Handlers
  const beginImageDrag = (
    e: React.PointerEvent<HTMLElement>,
    img: MitschriftImageLayer,
    mode: 'move' | ImageResizeHandle
  ) => {
    if (readOnly) return;
    e.preventDefault();
    e.stopPropagation();
    onPageInteract(page.pageNumber);
    onSelectImage(img.id);
    if (activeTool !== 'select') {
      onActivateSelectTool?.();
    }

    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic capture failures
    }

    imgDragRef.current = {
      pointerId: e.pointerId,
      imageId: img.id,
      mode,
      startClientX: e.clientX,
      startClientY: e.clientY,
      originImg: img,
      stageWidth: Math.max(1, rect.width),
      stageHeight: Math.max(1, rect.height),
      latestBox: img,
    };
    setDraftImageRect({ id: img.id, box: img });
  };

  const updateImageDrag = (e: React.PointerEvent<HTMLElement>) => {
    const drag = imgDragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    e.preventDefault();
    e.stopPropagation();

    const dx = (e.clientX - drag.startClientX) / drag.stageWidth;
    const dy = (e.clientY - drag.startClientY) / drag.stageHeight;

    const nextBox =
      drag.mode === 'move'
        ? moveImageLayer(drag.originImg, dx, dy)
        : resizeImageLayer(
            drag.originImg,
            drag.mode,
            dx,
            dy,
            0.06,
            e.shiftKey ? drag.originImg.w / Math.max(0.01, drag.originImg.h) : undefined
          );
    drag.latestBox = nextBox;
    setDraftImageRect({ id: drag.imageId, box: nextBox });
  };

  const endImageDrag = (e: React.PointerEvent<HTMLElement>) => {
    const drag = imgDragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    e.stopPropagation();
    imgDragRef.current = null;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }

    const finalBox = drag.latestBox;
    setDraftImageRect(null);

    if (
      finalBox.x !== drag.originImg.x ||
      finalBox.y !== drag.originImg.y ||
      finalBox.w !== drag.originImg.w ||
      finalBox.h !== drag.originImg.h
    ) {
      onChangePage(page.pageNumber, (prev) => ({
        ...prev,
        images: prev.images.map((item) => (item.id === drag.imageId ? finalBox : item)),
      }));
    }
  };

  const handleScaleSelectedImage = (img: MitschriftImageLayer, factor: number) => {
    const scaled = scaleImageLayerAroundCenter(img, factor, 0.08, 0.96);
    onChangePage(page.pageNumber, (prev) => ({
      ...prev,
      images: prev.images.map((item) => (item.id === img.id ? scaled : item)),
    }));
  };

  const handleRotateSelectedImage90 = async (img: MitschriftImageLayer) => {
    if (rotatingImageId) return;
    setRotatingImageId(img.id);
    try {
      const rotatedDataUrl = await rotateImageDataUrl90(
        img.dataUrl,
        BLUEPRINT_LIMITS.NOTE_IMAGE_MAX_CHARS
      );
      const cx = img.x + img.w / 2;
      const cy = img.y + img.h / 2;
      const nextW = Math.min(0.92, Math.max(0.08, (img.h / pageAspect)));
      const nextH = Math.min(0.92, Math.max(0.08, img.w * pageAspect));
      const nextX = Math.max(0, Math.min(1 - nextW, cx - nextW / 2));
      const nextY = Math.max(0, Math.min(1 - nextH, cy - nextH / 2));

      onChangePage(page.pageNumber, (prev) => ({
        ...prev,
        images: prev.images.map((item) =>
          item.id === img.id
            ? {
                ...item,
                dataUrl: rotatedDataUrl,
                x: Number(nextX.toFixed(4)),
                y: Number(nextY.toFixed(4)),
                w: Number(nextW.toFixed(4)),
                h: Number(nextH.toFixed(4)),
              }
            : item
        ),
      }));
    } catch {
      // Keep original if canvas rotation fails
    } finally {
      setRotatingImageId(null);
    }
  };

  const handleStageDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    if (readOnly) return;
    if (
      e.dataTransfer.types.includes('application/x-3bt1-asset') ||
      e.dataTransfer.types.includes('text/uri-list') ||
      e.dataTransfer.types.includes('Files')
    ) {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
      if (!isDragOver) setIsDragOver(true);
    }
  };

  const handleStageDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      setIsDragOver(false);
    }
  };

  const handleStageDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    setIsDragOver(false);
    if (readOnly) return;
    const stage = stageRef.current;
    if (!stage) return;

    const rect = stage.getBoundingClientRect();
    const normX = Math.max(0.05, Math.min(0.95, (e.clientX - rect.left) / Math.max(1, rect.width)));
    const normY = Math.max(0.05, Math.min(0.95, (e.clientY - rect.top) / Math.max(1, rect.height)));

    const asset = parseDraggedAsset(e.dataTransfer);
    if (asset && onDropAssetOnPage) {
      e.preventDefault();
      e.stopPropagation();
      onPageInteract(page.pageNumber);
      onDropAssetOnPage(page.pageNumber, asset, normX, normY);
      return;
    }

    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      e.preventDefault();
      e.stopPropagation();
      onPageInteract(page.pageNumber);
      const reader = new FileReader();
      reader.onload = async (ev) => {
        try {
          const url = String(ev.target?.result || '');
          const { dataUrl, aspectRatio } = await compressImageUrlToDataUrl(
            url,
            BLUEPRINT_LIMITS.NOTE_IMAGE_MAX_CHARS
          );
          if (onDropAssetOnPage) {
            onDropAssetOnPage(
              page.pageNumber,
              {
                kind: 'image',
                title: file.name,
                imageUrl: dataUrl,
                unitTitle: String(aspectRatio),
              },
              normX,
              normY
            );
          }
        } catch {
          // Ignore invalid dropped file
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const hasContent =
    page.strokes.length > 0 || page.textBoxes.length > 0 || page.images.length > 0;

  return (
    <section
      ref={(el) => {
        if (registerPageRef) {
          registerPageRef(page.pageNumber, el as HTMLDivElement | null);
        }
      }}
      data-page-number={page.pageNumber}
      aria-label={`Seite ${page.pageNumber}: ${page.title}`}
      className="space-y-2"
    >
      <div className="flex items-center justify-between gap-2 px-1">
        <span className="text-[11px] sm:text-xs font-mono font-bold text-slate-600">
          Seite {page.pageNumber} / {totalPages} · {page.title}
        </span>
        {!readOnly && (
          <div className="flex items-center gap-2">
            {hasContent && (
              <button
                type="button"
                onClick={() => {
                  onChangePage(page.pageNumber, (prev) => ({
                    ...prev,
                    strokes: [],
                    textBoxes: [],
                    images: [],
                  }));
                  setEditingBoxId(null);
                  onSelectImage(null);
                }}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-semibold text-red-700 hover:bg-red-50 cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
                <span>Leeren</span>
              </button>
            )}
            {totalPages > 1 && onDeletePage && (
              <button
                type="button"
                onClick={() => onDeletePage(page.pageNumber)}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-semibold text-slate-500 hover:bg-slate-200/70 hover:text-slate-800 cursor-pointer"
              >
                <X className="w-3 h-3" />
                <span>Seite entfernen</span>
              </button>
            )}
          </div>
        )}
      </div>

      <div
        ref={stageRef}
        data-testid={`mitschrift-stage-p${page.pageNumber}`}
        onDragOver={handleStageDragOver}
        onDragLeave={handleStageDragLeave}
        onDrop={(e) => void handleStageDrop(e)}
        style={{
          aspectRatio: String(page.aspectRatio || 1.414),
          containerType: 'inline-size',
          ...(page.backgroundDataUrl ? { backgroundColor: '#ffffff' } : getPaperPatternStyle(page.template)),
        }}
        className={`relative w-full mx-auto rounded-xl shadow-md border overflow-hidden select-none transition-all ${
          isDragOver
            ? 'border-2 border-dashed border-[#0d9488] ring-4 ring-[#0d9488]/20'
            : 'border-slate-200'
        }`}
      >
        {page.backgroundDataUrl && (
          <img
            src={page.backgroundDataUrl}
            alt={page.title}
            draggable={false}
            className="w-full h-full object-contain block pointer-events-none select-none"
          />
        )}

        {/* Placed User Photos / Dragged Slides on Page (Visual Layer at z-[5]) */}
        {page.images.map((rawImg) => {
          const img =
            draftImageRect && draftImageRect.id === rawImg.id ? draftImageRect.box : rawImg;
          return (
            <div
              key={img.id}
              data-testid={`placed-image-${img.id}`}
              style={{
                left: `${img.x * 100}%`,
                top: `${img.y * 100}%`,
                width: `${img.w * 100}%`,
                height: `${img.h * 100}%`,
              }}
              className="absolute z-[5] rounded-lg overflow-hidden border border-slate-200/80 shadow-xs pointer-events-none"
            >
              <img
                src={img.dataUrl}
                alt="Eingefügtes Bild"
                draggable={false}
                className="w-full h-full object-contain bg-white"
              />
            </div>
          );
        })}

        {/* High-DPI Drawing Canvas */}
        <canvas
          ref={(el) => {
            canvasRef.current = el;
            if (registerCanvasRef) {
              registerCanvasRef(page.pageNumber, el);
            }
          }}
          data-testid={`mitschrift-canvas-p${page.pageNumber}`}
          onPointerEnter={handlePointerEnterOrHover}
          onPointerMove={(e) => {
            handlePointerEnterOrHover(e);
            handlePointerMove(e);
          }}
          onPointerLeave={handlePointerLeave}
          onPointerDown={handlePointerDown}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
          style={{ touchAction: readOnly ? 'auto' : 'none' }}
          className={`absolute inset-0 w-full h-full z-10 ${
            readOnly
              ? 'pointer-events-none'
              : activeTool === 'select'
              ? 'cursor-default'
              : activeTool === 'pan'
              ? 'cursor-grab active:cursor-grabbing'
              : activeTool === 'text'
              ? 'cursor-text'
              : activeTool === 'eraser' || isInkStrokeTool(activeTool)
              ? 'cursor-none'
              : 'cursor-crosshair'
          }`}
        />

        {/* Dropzone Overlay Hint when Dragging Slide/Photo Over Page */}
        {isDragOver && (
          <div className="pointer-events-none absolute inset-0 z-30 bg-[#0d9488]/10 flex items-center justify-center">
            <div className="px-4 py-2 rounded-xl bg-[#0b2545] text-white text-xs sm:text-sm font-bold shadow-lg">
              Hier auf Seite {page.pageNumber} loslassen zum Einfügen
            </div>
          </div>
        )}

        {/* Interactive Image Transform Handles & Quick-Edit Badges (z-20) */}
        {!readOnly &&
          page.images.map((rawImg, imgIdx) => {
            const img =
              draftImageRect && draftImageRect.id === rawImg.id ? draftImageRect.box : rawImg;
            const isSelected = selectedImageId === img.id;
            const isEditableSurface = activeTool === 'select' || isSelected;
            const showToolbarBelow = img.y < 0.14;

            return (
              <React.Fragment key={`ctrl-${img.id}`}>
                {/* Interactive move & selection frame when in select mode or currently selected */}
                {isEditableSurface ? (
                  <div
                    data-testid={`image-transform-box-${img.id}`}
                    onPointerDown={(e) => beginImageDrag(e, rawImg, 'move')}
                    onPointerMove={updateImageDrag}
                    onPointerUp={endImageDrag}
                    onPointerCancel={endImageDrag}
                    style={{
                      left: `${img.x * 100}%`,
                      top: `${img.y * 100}%`,
                      width: `${img.w * 100}%`,
                      height: `${img.h * 100}%`,
                      touchAction: 'none',
                    }}
                    className={`absolute z-20 cursor-move ${
                      isSelected
                        ? 'border-2 border-[#0d9488] bg-[#0d9488]/5 ring-2 ring-[#0d9488]/20'
                        : 'border border-dashed border-slate-400/80 hover:border-[#0d9488]'
                    }`}
                  >
                    {/* 8 Corner + Edge Resize Handles */}
                    {isSelected &&
                      RESIZE_HANDLES.map((h) => (
                        <button
                          key={h.id}
                          type="button"
                          data-testid={`resize-handle-${h.id}`}
                          aria-label={h.label}
                          title={`${h.label} (Shift = Seitenverhältnis)`}
                          onPointerDown={(e) => beginImageDrag(e, rawImg, h.id)}
                          onPointerMove={updateImageDrag}
                          onPointerUp={endImageDrag}
                          onPointerCancel={endImageDrag}
                          style={{ ...h.style, touchAction: 'none' }}
                          className={`absolute w-3.5 h-3.5 rounded-xs bg-white border-2 border-[#0d9488] shadow-sm ${h.cursorClass}`}
                        />
                      ))}

                    {/* Floating Transform Mini-Toolbar */}
                    {isSelected && (
                      <div
                        data-testid="image-transform-toolbar"
                        onPointerDown={(e) => e.stopPropagation()}
                        style={{
                          left: '50%',
                          ...(showToolbarBelow
                            ? { top: 'calc(100% + 8px)' }
                            : { bottom: 'calc(100% + 8px)' }),
                          transform: 'translateX(-50%)',
                        }}
                        className="absolute z-30 flex items-center gap-1 px-1.5 py-1 rounded-xl bg-[#0b2545] text-white shadow-xl border border-white/15 whitespace-nowrap"
                      >
                        <button
                          type="button"
                          aria-label="Bild vergrößern"
                          title="Vergrößern"
                          onClick={() => handleScaleSelectedImage(rawImg, 1.18)}
                          className="w-7 h-7 rounded-lg hover:bg-white/15 flex items-center justify-center cursor-pointer"
                        >
                          <ZoomIn className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label="Bild verkleinern"
                          title="Verkleinern"
                          onClick={() => handleScaleSelectedImage(rawImg, 0.85)}
                          className="w-7 h-7 rounded-lg hover:bg-white/15 flex items-center justify-center cursor-pointer"
                        >
                          <ZoomOut className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label="Bild um 90 Grad drehen"
                          title="90° drehen"
                          disabled={rotatingImageId === img.id}
                          onClick={() => void handleRotateSelectedImage90(rawImg)}
                          className="w-7 h-7 rounded-lg hover:bg-white/15 flex items-center justify-center cursor-pointer disabled:opacity-40"
                        >
                          <RotateCw className="w-3.5 h-3.5" />
                        </button>

                        {page.images.length > 1 && (
                          <>
                            <button
                              type="button"
                              aria-label="Nach vorne"
                              title="Nach vorne"
                              disabled={imgIdx === page.images.length - 1}
                              onClick={() =>
                                onChangePage(page.pageNumber, (prev) => ({
                                  ...prev,
                                  images: reorderImageLayer(prev.images, img.id, 'front'),
                                }))
                              }
                              className="w-7 h-7 rounded-lg hover:bg-white/15 flex items-center justify-center cursor-pointer disabled:opacity-35"
                            >
                              <ArrowUpToLine className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              aria-label="Nach hinten"
                              title="Nach hinten"
                              disabled={imgIdx === 0}
                              onClick={() =>
                                onChangePage(page.pageNumber, (prev) => ({
                                  ...prev,
                                  images: reorderImageLayer(prev.images, img.id, 'back'),
                                }))
                              }
                              className="w-7 h-7 rounded-lg hover:bg-white/15 flex items-center justify-center cursor-pointer disabled:opacity-35"
                            >
                              <ArrowDownToLine className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}

                        <button
                          type="button"
                          aria-label="Eingefügtes Bild entfernen"
                          title="Bild löschen"
                          onClick={() => {
                            onChangePage(page.pageNumber, (prev) => ({
                              ...prev,
                              images: prev.images.filter((item) => item.id !== img.id),
                            }));
                            onSelectImage(null);
                          }}
                          className="w-7 h-7 rounded-lg hover:bg-red-500/80 text-rose-200 flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>

                        {onReturnToPen && (
                          <button
                            type="button"
                            onClick={() => {
                              onSelectImage(null);
                              onReturnToPen();
                            }}
                            title="Zurück zum Stift"
                            className="ml-0.5 px-2 h-7 rounded-lg bg-[#0d9488] hover:bg-[#0f766e] text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <PenTool className="w-3 h-3" />
                            <span className="hidden sm:inline">Stift</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  /* Corner quick-grab button while drawing so pen strokes over images still work */
                  <button
                    type="button"
                    aria-label="Bild bearbeiten (verschieben oder Größe ändern)"
                    title="Bild verschieben / Größe ändern"
                    onClick={(e) => {
                      e.stopPropagation();
                      onPageInteract(page.pageNumber);
                      onSelectImage(img.id);
                      onActivateSelectTool?.();
                    }}
                    style={{
                      left: `${Math.min(97, (img.x + img.w) * 100)}%`,
                      top: `${Math.max(1, img.y * 100)}%`,
                      transform: 'translate(-100%, 4px)',
                    }}
                    className="absolute z-20 px-1.5 h-6 rounded-md bg-white/95 border border-slate-300 text-[#0b2545] hover:border-[#0d9488] hover:text-[#0d9488] shadow-sm flex items-center gap-1 text-[10px] font-bold cursor-pointer"
                  >
                    <Move className="w-3 h-3" />
                    <span className="hidden sm:inline">Foto</span>
                  </button>
                )}
              </React.Fragment>
            );
          })}

        {/* Typed Text Notes */}
        {page.textBoxes.map((box) => {
          const isEditing = !readOnly && editingBoxId === box.id;
          return (
            <div
              key={box.id}
              style={{
                left: `${box.x * 100}%`,
                top: `${box.y * 100}%`,
              }}
              className="absolute z-20 max-w-[46%]"
            >
              {isEditing ? (
                <div className="bg-white border-2 border-[#0d9488] rounded-xl shadow-lg p-2 min-w-[180px] sm:min-w-[240px] space-y-1.5">
                  <textarea
                    ref={textInputRef}
                    rows={2}
                    value={draftText}
                    onChange={(e) => setDraftText(e.target.value)}
                    placeholder="Text auf die Mitschrift schreiben..."
                    className="w-full px-2 py-1 text-xs sm:text-sm text-[#0b2545] border border-slate-200 rounded-lg focus:outline-none focus:border-[#0d9488]"
                  />
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onChangePage(page.pageNumber, (prev) => ({
                          ...prev,
                          textBoxes: prev.textBoxes.filter((b) => b.id !== box.id),
                        }));
                        setEditingBoxId(null);
                      }}
                      className="px-2 py-1 text-[11px] font-bold text-red-600 hover:bg-red-50 rounded-md cursor-pointer"
                    >
                      Löschen
                    </button>
                    <button
                      type="button"
                      onClick={commitTextBox}
                      className="px-2.5 py-1 text-[11px] font-bold bg-[#0d9488] text-white rounded-md cursor-pointer"
                    >
                      Fertig
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={readOnly}
                  onClick={() => {
                    if (readOnly) return;
                    setEditingBoxId(box.id);
                    setDraftText(box.text);
                  }}
                  style={{ color: box.color }}
                  title={readOnly ? box.text : 'Antippen zum Bearbeiten'}
                  className="px-2 py-0.5 rounded-md bg-white/90 border border-[#0d9488]/45 shadow-2xs text-left text-xs sm:text-sm font-semibold leading-snug hover:border-[#0b2545] disabled:cursor-default cursor-pointer whitespace-pre-wrap break-words"
                >
                  {box.text}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
