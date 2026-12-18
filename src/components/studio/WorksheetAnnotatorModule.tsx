import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  Eraser,
  Eye,
  EyeOff,
  FileText,
  Hand,
  Highlighter,
  Keyboard,
  Maximize2,
  Minimize2,
  Pen,
  Trash2,
  Type,
  Undo2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { WORKSHEET_PAGE_SOLUTIONS } from '../../constants/englishBarChartsUnitData';
import type {
  TestItem,
  WorksheetEraserMode,
  WorksheetStroke,
  WorksheetTextBox,
} from '../../types';
import { safeGetLocal, safeSetLocal } from '../../utils/storage';
import {
  drawEraserCursorOverlay,
  drawPenNibOverlay,
  drawSmoothStroke,
} from '../../utils/inkCanvasRenderer';
import { smoothIncomingPoint } from '../../utils/inkGeometry';
import {
  applyEraserToStrokes,
  clampZoomPercent,
  classifyWorksheetPointer,
  computeCanvasBackingSize,
  computeCommittedScrollOffsets,
  computePinchTransform,
  getTouchDistance,
  getTouchMidpoint,
  MAX_WORKSHEET_ZOOM,
  MIN_WORKSHEET_ZOOM,
  normalizePagePoint,
} from '../../utils/worksheetEngine';
import { WorksheetMobileExercises } from './WorksheetMobileExercises';

export type WorksheetStudioMode = 'sheet' | 'exercises' | 'extra';
type ActiveTool = 'pen' | 'highlighter' | 'eraser' | 'text' | 'pan';

interface PageAnnotations {
  strokes: WorksheetStroke[];
  textBoxes: WorksheetTextBox[];
}

const PEN_COLORS = [
  { id: 'navy', label: 'Dunkelblau', hex: '#0b2545' },
  { id: 'teal', label: 'Teal', hex: '#0d9488' },
  { id: 'red', label: 'Rot', hex: '#dc2626' },
  { id: 'black', label: 'Schwarz', hex: '#111827' },
] as const;

const HIGHLIGHTER_COLORS = [
  { id: 'yellow', label: 'Gelb', hex: '#facc15' },
  { id: 'mint', label: 'Grün', hex: '#34d399' },
  { id: 'sky', label: 'Blau', hex: '#38bdf8' },
] as const;

const PEN_WIDTHS = [
  { id: 'thin', label: 'Fein', ratio: 0.0022, dotSizeClass: 'w-1.5 h-1.5' },
  { id: 'medium', label: 'Mittel', ratio: 0.0036, dotSizeClass: 'w-2.5 h-2.5' },
  { id: 'bold', label: 'Dick', ratio: 0.0058, dotSizeClass: 'w-3.5 h-3.5' },
] as const;

const ERASER_RADII = [
  { id: 'small', label: 'Klein', radius: 0.014 },
  { id: 'medium', label: 'Mittel', radius: 0.024 },
  { id: 'large', label: 'Groß', radius: 0.038 },
] as const;

const ZOOM_STEP_BUTTONS = [100, 130, 165, 200, 240] as const;

function getPageStorageKey(testId: string, pageKey: string | number): string {
  return `3bt1_ws_ink_${testId}_p${pageKey}`;
}

function loadPageAnnotations(key: string): PageAnnotations {
  const raw = safeGetLocal(key);
  if (!raw) return { strokes: [], textBoxes: [] };
  try {
    const parsed = JSON.parse(raw) as Partial<PageAnnotations>;
    return {
      strokes: Array.isArray(parsed.strokes) ? parsed.strokes : [],
      textBoxes: Array.isArray(parsed.textBoxes) ? parsed.textBoxes : [],
    };
  } catch {
    return { strokes: [], textBoxes: [] };
  }
}

interface WorksheetStylusSession {
  activePenPointerId: number | null;
  lastPenActivityMs: number;
  isLiveZooming: boolean;
  isTwoFingerGesture: boolean;
  cancelActiveTouchStroke: (() => void) | null;
  stopInertia: (() => void) | null;
}

const PEN_PALM_COOLDOWN_MS = 450;

function isPenSessionActive(session: WorksheetStylusSession, nowMs = performance.now()): boolean {
  return (
    session.activePenPointerId !== null ||
    nowMs - session.lastPenActivityMs < PEN_PALM_COOLDOWN_MS
  );
}

interface ContinuousWorksheetPageProps {
  testId: string;
  pageKey: string | number;
  pageNumber?: number;
  pageLabel: string;
  backgroundImageUrl?: string;
  backgroundAlt?: string;
  aspectRatio: number;
  linedPaper?: boolean;
  promptBanner?: string;
  activeTool: ActiveTool;
  eraserMode: WorksheetEraserMode;
  eraserRadius: number;
  penColor: string;
  highlighterColor: string;
  penWidthRatio: number;
  stylusOnlyMode: boolean;
  zoomPercent: number;
  showSolutions: boolean;
  undoSignal?: { targetKey: string | number; seq: number } | null;
  stylusSessionRef: React.MutableRefObject<WorksheetStylusSession>;
  onPageInteract: (key: string | number) => void;
  registerPageRef?: (pageNumber: number, el: HTMLDivElement | null) => void;
}

function ContinuousWorksheetPage({
  testId,
  pageKey,
  pageNumber,
  pageLabel,
  backgroundImageUrl,
  backgroundAlt,
  aspectRatio,
  linedPaper = false,
  promptBanner,
  activeTool,
  eraserMode,
  eraserRadius,
  penColor,
  highlighterColor,
  penWidthRatio,
  stylusOnlyMode,
  zoomPercent,
  showSolutions,
  undoSignal,
  stylusSessionRef,
  onPageInteract,
  registerPageRef,
}: ContinuousWorksheetPageProps) {
  const storageKey = getPageStorageKey(testId, pageKey);
  const [annotations, setAnnotations] = useState<PageAnnotations>(() =>
    loadPageAnnotations(storageKey)
  );
  const [editingBoxId, setEditingBoxId] = useState<string | null>(null);
  const [draftText, setDraftText] = useState('');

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
  const strokesRef = useRef<WorksheetStroke[]>(annotations.strokes);
  strokesRef.current = annotations.strokes;
  const historyRef = useRef<PageAnnotations[]>([]);
  const cssSizeRef = useRef<{ width: number; height: number }>({ width: 0, height: 0 });
  const textInputRef = useRef<HTMLTextAreaElement | null>(null);

  const activeToolRef = useRef(activeTool);
  activeToolRef.current = activeTool;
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

  const solution = pageNumber ? WORKSHEET_PAGE_SOLUTIONS[pageNumber] : undefined;

  const pushPageUndoSnapshot = useCallback((snapshot: PageAnnotations) => {
    historyRef.current = [...historyRef.current.slice(-24), snapshot];
  }, []);

  useEffect(() => {
    const loaded = loadPageAnnotations(storageKey);
    setAnnotations(loaded);
    historyRef.current = [];
  }, [storageKey]);

  useEffect(() => {
    safeSetLocal(storageKey, JSON.stringify(annotations));
  }, [annotations, storageKey]);

  // Respond to side-rail or keyboard Undo trigger when this page is the active target
  useEffect(() => {
    if (!undoSignal || undoSignal.targetKey !== pageKey) return;
    if (historyRef.current.length > 0) {
      const previous = historyRef.current[historyRef.current.length - 1];
      historyRef.current = historyRef.current.slice(0, -1);
      setAnnotations(previous);
      setEditingBoxId(null);
      return;
    }
    setAnnotations((prev) => {
      if (prev.strokes.length > 0) {
        return { ...prev, strokes: prev.strokes.slice(0, -1) };
      }
      if (prev.textBoxes.length > 0) {
        return { ...prev, textBoxes: prev.textBoxes.slice(0, -1) };
      }
      return prev;
    });
  }, [undoSignal, pageKey]);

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
    if (hover && !stylusSessionRef.current.isLiveZooming) {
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
      } else if (tool === 'pen' || tool === 'highlighter') {
        drawPenNibOverlay(
          ctx,
          hover.x,
          hover.y,
          tool === 'highlighter' ? 0.022 : penWidthRatioRef.current,
          tool === 'highlighter' ? highlighterColorRef.current : penColorRef.current,
          cssW,
          cssH,
          tool === 'highlighter'
        );
      }
    }
  }, [stylusSessionRef]);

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
    rebuildStaticCache(annotations.strokes);
  }, [annotations.strokes, zoomPercent, rebuildStaticCache]);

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

  // Native non-passive touch blocker on canvas so Apple Pencil / palm / pinch never triggers Safari scroll or callout
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onNativeTouch = (e: TouchEvent) => {
      const hasStylus = Array.from(e.touches).some(
        (t) => (t as Touch & { touchType?: string }).touchType === 'stylus'
      );
      if (
        hasStylus ||
        !stylusOnlyMode ||
        e.touches.length >= 2 ||
        isPenSessionActive(stylusSessionRef.current)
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
  }, [stylusOnlyMode, stylusSessionRef]);

  useEffect(() => {
    if (editingBoxId && textInputRef.current) {
      textInputRef.current.focus();
    }
  }, [editingBoxId]);

  const commitTextBox = () => {
    if (!editingBoxId) return;
    const trimmed = draftText.trim();
    setAnnotations((prev) => {
      pushPageUndoSnapshot(prev);
      return {
        ...prev,
        textBoxes: trimmed
          ? prev.textBoxes.map((b) => (b.id === editingBoxId ? { ...b, text: draftText } : b))
          : prev.textBoxes.filter((b) => b.id !== editingBoxId),
      };
    });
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
      isPenActiveOrRecent: isPenSessionActive(session, now),
      activeTool,
    });

    if (role === 'ignore') {
      // Resting palm while pen is hovering/active: silently ignore
      e.stopPropagation();
      return;
    }

    if (role === 'pan_or_zoom' || (e.pointerType === 'touch' && session.isTwoFingerGesture)) {
      // Let event bubble to scrollViewportRef so 1-finger pan & 2-finger pinch work smoothly
      return;
    }

    onPageInteract(pageKey);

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
        y: Math.min(0.92, Math.max(0.03, pt.y)),
        text: '',
        color: penColor,
        fontSizeRatio: 0.017,
      };
      setAnnotations((prev) => {
        pushPageUndoSnapshot(prev);
        return {
          ...prev,
          textBoxes: [...prev.textBoxes, newBox],
        };
      });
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
        aspectRatio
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

    const newStroke: WorksheetStroke = {
      id: `st-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      tool: activeTool === 'highlighter' ? 'highlighter' : 'pen',
      color: activeTool === 'highlighter' ? highlighterColor : penColor,
      widthRatio: activeTool === 'highlighter' ? 0.022 : penWidthRatio,
      points: [pt],
    };
    activeStrokeRef.current = newStroke;
    scheduleComposite();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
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
        aspectRatio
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
        setAnnotations((prev) => {
          pushPageUndoSnapshot(prev);
          return {
            ...prev,
            strokes: committedErased,
          };
        });
      } else {
        scheduleComposite();
      }
      return;
    }

    const finished = activeStrokeRef.current;
    activeStrokeRef.current = null;
    if (finished && finished.points.length > 0) {
      if (canvas) {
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
      setAnnotations((prev) => {
        pushPageUndoSnapshot(prev);
        return {
          ...prev,
          strokes: [...prev.strokes, finished],
        };
      });
    } else {
      scheduleComposite();
    }
  };

  const hasInk = annotations.strokes.length > 0 || annotations.textBoxes.length > 0;

  return (
    <section
      ref={(el) => {
        if (pageNumber && registerPageRef) {
          registerPageRef(pageNumber, el as HTMLDivElement | null);
        }
      }}
      data-page-number={pageNumber}
      aria-label={pageLabel}
      className="space-y-2"
    >
      {/* Subtle Page Header Strip */}
      <div className="flex items-center justify-between gap-2 px-1">
        <span className="text-[11px] sm:text-xs font-mono font-bold text-slate-600">
          {pageLabel}
        </span>
        <div className="flex items-center gap-2">
          {hasInk && (
            <button
              type="button"
              onClick={() => {
                setAnnotations((prev) => {
                  pushPageUndoSnapshot(prev);
                  return { strokes: [], textBoxes: [] };
                });
                setEditingBoxId(null);
              }}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-semibold text-red-700 hover:bg-red-50 cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              <span>Seite leeren</span>
            </button>
          )}
        </div>
      </div>

      {promptBanner && (
        <div className="px-3.5 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs sm:text-sm font-semibold text-[#0b2545]">
          {promptBanner}
        </div>
      )}

      {/* Page Stage (full width of zoomed stream; unified viewport handles 2D pan/zoom) */}
      <div
        ref={stageRef}
        data-testid={`worksheet-stage-${pageKey}`}
        style={{
          aspectRatio: String(aspectRatio),
          containerType: 'inline-size',
        }}
        className={`relative w-full mx-auto bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden select-none ${
          linedPaper
            ? 'bg-[linear-gradient(to_bottom,transparent_35px,#cbd5e1_36px)] bg-[length:100%_36px]'
            : ''
        }`}
      >
        {backgroundImageUrl && (
          <img
            src={backgroundImageUrl}
            alt={backgroundAlt || pageLabel}
            draggable={false}
            className="w-full h-full object-contain block pointer-events-none select-none"
          />
        )}

        {/* 1:1 Baseline-Anchored Solution Overlays (scale proportionally via cqw, never hide printed text) */}
        {showSolutions && solution && solution.overlays.length > 0 && (
          <div
            data-testid={`solution-overlay-${pageKey}`}
            className="absolute inset-0 z-[5] pointer-events-none"
          >
            {solution.overlays.map((ov, idx) => {
              const variant = ov.variant ?? 'line';
              if (variant === 'circle') {
                return (
                  <span
                    key={`${pageKey}-sol-${idx}`}
                    style={{
                      left: `${ov.x * 100}%`,
                      top: `${ov.y * 100}%`,
                      fontSize: '1.35cqw',
                      transform: 'translate(-10%, -52%)',
                    }}
                    className="absolute font-bold text-emerald-700 leading-none select-text"
                  >
                    {ov.text}
                  </span>
                );
              }

              if (variant === 'block') {
                return (
                  <div
                    key={`${pageKey}-sol-${idx}`}
                    style={{
                      left: `${ov.x * 100}%`,
                      top: `${ov.y * 100}%`,
                      maxWidth: `${(ov.maxW ?? 0.68) * 100}%`,
                      fontSize: '1.3cqw',
                    }}
                    className="absolute px-2 py-1.5 rounded-lg bg-emerald-50/92 border border-emerald-400/70 text-emerald-900 font-medium leading-[1.35] whitespace-pre-line shadow-2xs"
                  >
                    {ov.text}
                  </div>
                );
              }

              return (
                <span
                  key={`${pageKey}-sol-${idx}`}
                  style={{
                    left: `${ov.x * 100}%`,
                    top: `${ov.y * 100}%`,
                    maxWidth: `${(ov.maxW ?? 0.45) * 100}%`,
                    fontSize: '1.32cqw',
                    transform: 'translateY(-86%)',
                  }}
                  className="absolute px-1 py-0 rounded-xs bg-emerald-50/82 text-emerald-800 font-semibold leading-[1.12] border-b border-emerald-500/70 break-normal"
                >
                  {ov.text}
                </span>
              );
            })}
          </div>
        )}

        {/* High-DPI Stylus Drawing Canvas (touch-action:none prevents scroll stealing pen strokes) */}
        <canvas
          ref={canvasRef}
          data-testid={`worksheet-canvas-${pageKey}`}
          onPointerEnter={handlePointerEnterOrHover}
          onPointerMove={(e) => {
            handlePointerEnterOrHover(e);
            handlePointerMove(e);
          }}
          onPointerLeave={handlePointerLeave}
          onPointerDown={handlePointerDown}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
          style={{ touchAction: 'none' }}
          className={`absolute inset-0 w-full h-full z-10 ${
            activeTool === 'pan'
              ? 'cursor-grab active:cursor-grabbing'
              : activeTool === 'text'
              ? 'cursor-text'
              : activeTool === 'eraser' || activeTool === 'pen' || activeTool === 'highlighter'
              ? 'cursor-none'
              : 'cursor-crosshair'
          }`}
        />

          {/* Placed Typed Text Notes directly on the Sheet */}
          {annotations.textBoxes.map((box) => {
            const isEditing = editingBoxId === box.id;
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
                  <div className="bg-white border-2 border-[#0d9488] rounded-xl shadow-lg p-2 min-w-[180px] sm:min-w-[250px] space-y-1.5">
                    <textarea
                      ref={textInputRef}
                      rows={2}
                      value={draftText}
                      onChange={(e) => setDraftText(e.target.value)}
                      placeholder="Text direkt aufs Blatt schreiben..."
                      className="w-full px-2 py-1 text-xs sm:text-sm text-[#0b2545] border border-slate-200 rounded-lg focus:outline-none focus:border-[#0d9488]"
                    />
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setAnnotations((prev) => ({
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
                    onClick={() => {
                      setEditingBoxId(box.id);
                      setDraftText(box.text);
                    }}
                    style={{ color: box.color }}
                    title="Antippen zum Bearbeiten"
                    className="px-2 py-0.5 rounded-md bg-white/90 border border-[#0d9488]/45 shadow-2xs text-left text-xs sm:text-sm font-semibold leading-snug hover:border-[#0b2545] cursor-pointer whitespace-pre-wrap break-words"
                  >
                    {box.text}
                  </button>
                )}
              </div>
            );
          })}
      </div>

      {/* Collapsible / Toggled Full Musterlösung Card Directly Beneath Exercise Pages */}
      {showSolutions && solution && (
        <div
          data-testid={`solution-summary-${pageKey}`}
          className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 sm:p-4 text-xs sm:text-sm text-emerald-950 space-y-1"
        >
          <div className="flex items-center gap-1.5 font-bold text-emerald-900">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>{solution.summaryTitle}</span>
          </div>
          <ul className="space-y-1 pl-1">
            {solution.summaryLines.map((line) => (
              <li key={line} className="leading-relaxed">
                {line}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

interface WorksheetAnnotatorModuleProps {
  test: TestItem;
  initialMode?: WorksheetStudioMode;
  onClose: () => void;
}

export function WorksheetAnnotatorModule({
  test,
  initialMode = 'sheet',
  onClose,
}: WorksheetAnnotatorModuleProps) {
  const worksheet = test.worksheet;
  const [mode, setMode] = useState<WorksheetStudioMode>(initialMode);
  const [visiblePageNum, setVisiblePageNum] = useState(1);
  const [lastInteractedKey, setLastInteractedKey] = useState<string | number>(1);
  const [undoSignal, setUndoSignal] = useState<{
    targetKey: string | number;
    seq: number;
  } | null>(null);

  const [activeTool, setActiveTool] = useState<ActiveTool>('pen');
  const [eraserMode, setEraserMode] = useState<WorksheetEraserMode>('spot');
  const [eraserRadius, setEraserRadius] = useState<number>(ERASER_RADII[1].radius);
  const [penColor, setPenColor] = useState<string>(PEN_COLORS[0].hex);
  const [highlighterColor, setHighlighterColor] = useState<string>(HIGHLIGHTER_COLORS[0].hex);
  const [penWidthRatio, setPenWidthRatio] = useState<number>(PEN_WIDTHS[1].ratio);
  // Default TRUE: Stylus ('pen') & Mouse write, Finger ('touch') pans & pinch-zooms automatically
  const [stylusOnlyMode, setStylusOnlyMode] = useState(true);
  const [zoomPercent, setZoomPercent] = useState<number>(MIN_WORKSHEET_ZOOM);
  const [showSolutions, setShowSolutions] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const scrollViewportRef = useRef<HTMLDivElement | null>(null);
  const zoomLayerRef = useRef<HTMLDivElement | null>(null);
  const streamRef = useRef<HTMLDivElement | null>(null);
  const zoomReadoutRef = useRef<HTMLSpanElement | null>(null);
  const pageRefs = useRef<Record<number, HTMLDivElement | null>>({});

  const [baseStreamWidthPx, setBaseStreamWidthPx] = useState<number>(896);
  const zoomPercentRef = useRef(zoomPercent);
  zoomPercentRef.current = zoomPercent;
  const activeToolRef = useRef(activeTool);
  activeToolRef.current = activeTool;
  const stylusOnlyModeRef = useRef(stylusOnlyMode);
  stylusOnlyModeRef.current = stylusOnlyMode;

  const stylusSessionRef = useRef<WorksheetStylusSession>({
    activePenPointerId: null,
    lastPenActivityMs: -9999,
    isLiveZooming: false,
    isTwoFingerGesture: false,
    cancelActiveTouchStroke: null,
    stopInertia: null,
  });

  const pinchRef = useRef<{
    active: boolean;
    startDist: number;
    startZoom: number;
    committedZoom: number;
    anchorContentX: number;
    anchorContentY: number;
    anchorInStreamX: number;
    scrollLeft0: number;
    scrollTop0: number;
    lastMidX: number;
    lastMidY: number;
    lastTargetZoom: number;
    rafId: number | null;
    pendingTransform: { tx: number; ty: number; relScale: number; targetZoom: number } | null;
  } | null>(null);

  const pendingCommitRef = useRef<{
    anchorInStreamX: number;
    anchorContentY: number;
    committedZoom: number;
    targetZoom: number;
    midX: number;
    midY: number;
  } | null>(null);

  const panStateRef = useRef<{
    pointerId: number | null;
    active: boolean;
    dragging: boolean;
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    startTimeMs: number;
    lastTimeMs: number;
    moveCount: number;
    startScrollLeft: number;
    startScrollTop: number;
    vx: number;
    vy: number;
  }>({
    pointerId: null,
    active: false,
    dragging: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    startTimeMs: 0,
    lastTimeMs: 0,
    moveCount: 0,
    startScrollLeft: 0,
    startScrollTop: 0,
    vx: 0,
    vy: 0,
  });

  const inertiaRafRef = useRef<number | null>(null);
  const activeTouchPointerIdsRef = useRef<Set<number>>(new Set());
  const wheelCommitTimerRef = useRef<number | null>(null);
  const wheelZoomStateRef = useRef<{
    active: boolean;
    committedZoom: number;
    liveZoom: number;
    anchorContentX: number;
    anchorContentY: number;
    anchorInStreamX: number;
    scrollLeft0: number;
    scrollTop0: number;
    cursorX: number;
    cursorY: number;
  } | null>(null);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode, test.id]);

  // Measure consistent base 100% document width so scaling to >100% never jumps
  useEffect(() => {
    if (mode !== 'sheet' && mode !== 'extra') return;
    const vp = scrollViewportRef.current;
    if (!vp) return;
    const updateBase = () => {
      const cap = isFullscreen ? 1040 : 900;
      const avail = Math.max(280, vp.clientWidth - 6);
      setBaseStreamWidthPx(Math.round(Math.min(cap, avail)));
    };
    updateBase();
    if (typeof ResizeObserver === 'undefined') return;
    const obs = new ResizeObserver(updateBase);
    obs.observe(vp);
    return () => obs.disconnect();
  }, [mode, isFullscreen]);

  // Commit zoom scroll position synchronously before browser paint to guarantee 0-frame flicker
  useLayoutEffect(() => {
    const zoomLayer = zoomLayerRef.current;
    if (zoomLayer) {
      zoomLayer.style.transform = '';
      zoomLayer.style.willChange = '';
    }
    stylusSessionRef.current.isLiveZooming = false;
    if (zoomReadoutRef.current) {
      zoomReadoutRef.current.textContent = `${zoomPercent}%`;
    }

    const pending = pendingCommitRef.current;
    pendingCommitRef.current = null;
    const vp = scrollViewportRef.current;
    const stream = streamRef.current;
    if (!pending || !vp || !stream) return;

    const ratio = pending.targetZoom / Math.max(MIN_WORKSHEET_ZOOM, pending.committedZoom);
    const { scrollTop } = computeCommittedScrollOffsets({
      anchorContentX: pending.anchorInStreamX,
      anchorContentY: pending.anchorContentY,
      committedZoomPercent: pending.committedZoom,
      targetZoomPercent: pending.targetZoom,
      currentMidX: pending.midX,
      currentMidY: pending.midY,
    });
    const streamLeft = stream.offsetLeft;
    const targetLeft = Math.max(0, Math.round(streamLeft + pending.anchorInStreamX * ratio - pending.midX));
    vp.scrollLeft = targetLeft;
    vp.scrollTop = scrollTop;
  }, [zoomPercent]);

  // Sync browser fullscreen state cleanly
  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement) {
        setIsFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isFullscreen) {
          setIsFullscreen(false);
          if (document.fullscreenElement) {
            void document.exitFullscreen().catch(() => {});
          }
          return;
        }
        onClose();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        if (
          document.activeElement?.tagName !== 'INPUT' &&
          document.activeElement?.tagName !== 'TEXTAREA'
        ) {
          e.preventDefault();
          setUndoSignal((prev) => ({
            targetKey: lastInteractedKey || visiblePageNum,
            seq: (prev?.seq || 0) + 1,
          }));
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFullscreen, onClose, lastInteractedKey, visiblePageNum]);

  const stopInertia = useCallback(() => {
    if (inertiaRafRef.current !== null) {
      window.cancelAnimationFrame(inertiaRafRef.current);
      inertiaRafRef.current = null;
    }
  }, []);
  stylusSessionRef.current.stopInertia = stopInertia;

  // Zero-Lag GPU 2-Finger Pinch-to-Zoom + Ctrl/Trackpad Wheel Zoom
  useEffect(() => {
    if (mode !== 'sheet' && mode !== 'extra') return;
    const viewport = scrollViewportRef.current;
    if (!viewport) return;

    const schedulePinchFrame = () => {
      const pinch = pinchRef.current;
      if (!pinch || pinch.rafId !== null) return;
      pinch.rafId = window.requestAnimationFrame(() => {
        const activePinch = pinchRef.current;
        if (!activePinch) return;
        activePinch.rafId = null;
        const pending = activePinch.pendingTransform;
        const zoomLayer = zoomLayerRef.current;
        if (!pending || !zoomLayer) return;
        zoomLayer.style.willChange = 'transform';
        zoomLayer.style.transform = `translate3d(${pending.tx}px, ${pending.ty}px, 0) scale(${pending.relScale})`;
        if (zoomReadoutRef.current) {
          zoomReadoutRef.current.textContent = `${pending.targetZoom}%`;
        }
      });
    };

    const commitPinch = () => {
      const pinch = pinchRef.current;
      if (!pinch) return;
      if (pinch.rafId !== null) {
        window.cancelAnimationFrame(pinch.rafId);
      }
      pinchRef.current = null;
      stylusSessionRef.current.isTwoFingerGesture = false;

      const finalZoom = pinch.lastTargetZoom;
      if (finalZoom !== pinch.committedZoom) {
        pendingCommitRef.current = {
          anchorInStreamX: pinch.anchorInStreamX,
          anchorContentY: pinch.anchorContentY,
          committedZoom: pinch.committedZoom,
          targetZoom: finalZoom,
          midX: pinch.lastMidX,
          midY: pinch.lastMidY,
        };
        setZoomPercent(finalZoom);
      } else {
        stylusSessionRef.current.isLiveZooming = false;
        if (zoomLayerRef.current) {
          zoomLayerRef.current.style.transform = '';
          zoomLayerRef.current.style.willChange = '';
        }
        if (zoomReadoutRef.current) {
          zoomReadoutRef.current.textContent = `${finalZoom}%`;
        }
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      const hasStylus = Array.from(e.touches).some(
        (t) => (t as Touch & { touchType?: string }).touchType === 'stylus'
      );
      if (hasStylus || stylusSessionRef.current.activePenPointerId !== null) {
        return;
      }

      if (e.touches.length === 2) {
        e.preventDefault();
        stopInertia();
        panStateRef.current.active = false;
        panStateRef.current.dragging = false;
        stylusSessionRef.current.isTwoFingerGesture = true;
        stylusSessionRef.current.cancelActiveTouchStroke?.();

        const p1 = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        const p2 = { x: e.touches[1].clientX, y: e.touches[1].clientY };
        const dist = getTouchDistance(p1, p2);
        const mid = getTouchMidpoint(p1, p2);
        const rect = viewport.getBoundingClientRect();
        const midX = mid.x - rect.left;
        const midY = mid.y - rect.top;
        const committed = zoomPercentRef.current;
        const streamLeft = streamRef.current?.offsetLeft ?? 0;
        const anchorContentX = viewport.scrollLeft + midX;
        const anchorContentY = viewport.scrollTop + midY;

        stylusSessionRef.current.isLiveZooming = true;
        pinchRef.current = {
          active: true,
          startDist: dist,
          startZoom: committed,
          committedZoom: committed,
          anchorContentX,
          anchorContentY,
          anchorInStreamX: anchorContentX - streamLeft,
          scrollLeft0: viewport.scrollLeft,
          scrollTop0: viewport.scrollTop,
          lastMidX: midX,
          lastMidY: midY,
          lastTargetZoom: committed,
          rafId: null,
          pendingTransform: null,
        };
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      const pinch = pinchRef.current;
      if (!pinch?.active || e.touches.length < 2) return;
      e.preventDefault();

      const p1 = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      const p2 = { x: e.touches[1].clientX, y: e.touches[1].clientY };
      const currDist = getTouchDistance(p1, p2);
      const currMid = getTouchMidpoint(p1, p2);
      const rect = viewport.getBoundingClientRect();
      const midX = currMid.x - rect.left;
      const midY = currMid.y - rect.top;

      const tf = computePinchTransform({
        startDist: pinch.startDist,
        currentDist: currDist,
        startZoomPercent: pinch.startZoom,
        committedZoomPercent: pinch.committedZoom,
        anchorContentX: pinch.anchorContentX,
        anchorContentY: pinch.anchorContentY,
        scrollLeft0: pinch.scrollLeft0,
        scrollTop0: pinch.scrollTop0,
        currentMidX: midX,
        currentMidY: midY,
      });

      pinch.lastMidX = midX;
      pinch.lastMidY = midY;
      pinch.lastTargetZoom = tf.targetZoomPercent;
      pinch.pendingTransform = {
        tx: tf.tx,
        ty: tf.ty,
        relScale: tf.relScale,
        targetZoom: tf.targetZoomPercent,
      };
      schedulePinchFrame();
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (e.touches.length < 2) {
        if (pinchRef.current?.active) {
          commitPinch();
        }
        stylusSessionRef.current.isTwoFingerGesture = false;
      }
    };

    const commitWheelZoom = () => {
      const ws = wheelZoomStateRef.current;
      if (!ws?.active) return;
      wheelZoomStateRef.current = null;
      if (ws.liveZoom !== ws.committedZoom) {
        pendingCommitRef.current = {
          anchorInStreamX: ws.anchorInStreamX,
          anchorContentY: ws.anchorContentY,
          committedZoom: ws.committedZoom,
          targetZoom: ws.liveZoom,
          midX: ws.cursorX,
          midY: ws.cursorY,
        };
        setZoomPercent(ws.liveZoom);
      } else {
        stylusSessionRef.current.isLiveZooming = false;
        if (zoomLayerRef.current) {
          zoomLayerRef.current.style.transform = '';
          zoomLayerRef.current.style.willChange = '';
        }
      }
    };

    const handleWheel = (e: WheelEvent) => {
      stopInertia();
      if (!(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();

      const rect = viewport.getBoundingClientRect();
      const cursorX = e.clientX - rect.left;
      const cursorY = e.clientY - rect.top;

      if (!wheelZoomStateRef.current?.active) {
        const committed = zoomPercentRef.current;
        const streamLeft = streamRef.current?.offsetLeft ?? 0;
        const anchorContentX = viewport.scrollLeft + cursorX;
        const anchorContentY = viewport.scrollTop + cursorY;
        wheelZoomStateRef.current = {
          active: true,
          committedZoom: committed,
          liveZoom: committed,
          anchorContentX,
          anchorContentY,
          anchorInStreamX: anchorContentX - streamLeft,
          scrollLeft0: viewport.scrollLeft,
          scrollTop0: viewport.scrollTop,
          cursorX,
          cursorY,
        };
        stylusSessionRef.current.isLiveZooming = true;
      }

      const ws = wheelZoomStateRef.current;
      const step = Math.abs(e.deltaY) < 40 ? -e.deltaY * 1.1 : e.deltaY < 0 ? 12 : -12;
      ws.liveZoom = clampZoomPercent(ws.liveZoom + step, MIN_WORKSHEET_ZOOM, MAX_WORKSHEET_ZOOM);
      ws.cursorX = cursorX;
      ws.cursorY = cursorY;

      const relScale = ws.liveZoom / Math.max(MIN_WORKSHEET_ZOOM, ws.committedZoom);
      const tx = ws.scrollLeft0 + cursorX - ws.anchorContentX * relScale;
      const ty = ws.scrollTop0 + cursorY - ws.anchorContentY * relScale;

      if (zoomLayerRef.current) {
        zoomLayerRef.current.style.willChange = 'transform';
        zoomLayerRef.current.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${relScale})`;
      }
      if (zoomReadoutRef.current) {
        zoomReadoutRef.current.textContent = `${ws.liveZoom}%`;
      }

      if (wheelCommitTimerRef.current !== null) {
        window.clearTimeout(wheelCommitTimerRef.current);
      }
      wheelCommitTimerRef.current = window.setTimeout(commitWheelZoom, 120);
    };

    viewport.addEventListener('touchstart', handleTouchStart, { passive: false });
    viewport.addEventListener('touchmove', handleTouchMove, { passive: false });
    viewport.addEventListener('touchend', handleTouchEnd);
    viewport.addEventListener('touchcancel', handleTouchEnd);
    viewport.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      if (wheelCommitTimerRef.current !== null) {
        window.clearTimeout(wheelCommitTimerRef.current);
      }
      viewport.removeEventListener('touchstart', handleTouchStart);
      viewport.removeEventListener('touchmove', handleTouchMove);
      viewport.removeEventListener('touchend', handleTouchEnd);
      viewport.removeEventListener('touchcancel', handleTouchEnd);
      viewport.removeEventListener('wheel', handleWheel);
    };
  }, [mode, stopInertia]);

  // Automatically track which page is in view as the user scrolls down continuously
  useEffect(() => {
    if (mode !== 'sheet' && mode !== 'extra') return;
    if (typeof IntersectionObserver === 'undefined') return;

    const rootEl = scrollViewportRef.current;
    const obs = new IntersectionObserver(
      (entries) => {
        if (stylusSessionRef.current.isLiveZooming) return;
        let bestPage: number | null = null;
        let bestRatio = 0;
        entries.forEach((entry) => {
          const p = Number((entry.target as HTMLElement).dataset.pageNumber);
          if (Number.isFinite(p) && entry.intersectionRatio > bestRatio) {
            bestRatio = entry.intersectionRatio;
            bestPage = p;
          }
        });
        if (bestPage !== null && bestRatio > 0.12) {
          setVisiblePageNum(bestPage);
        }
      },
      { root: rootEl, threshold: [0.15, 0.4, 0.7] }
    );

    Object.values(pageRefs.current).forEach((el) => {
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, [mode, worksheet]);

  const toggleFullscreen = async () => {
    if (!isFullscreen) {
      setIsFullscreen(true);
      try {
        if (rootRef.current && rootRef.current.requestFullscreen) {
          await rootRef.current.requestFullscreen();
        }
      } catch {
        // Fallback CSS fullscreen already active via isFullscreen state
      }
    } else {
      setIsFullscreen(false);
      try {
        if (document.fullscreenElement && document.exitFullscreen) {
          await document.exitFullscreen();
        }
      } catch {
        // Ignore
      }
    }
  };

  if (!worksheet) return null;

  const registerPageRef = (pageNumber: number, el: HTMLDivElement | null) => {
    pageRefs.current[pageNumber] = el;
  };

  const scrollToPage = (pageNumber: number) => {
    setMode('sheet');
    window.requestAnimationFrame(() => {
      const target = pageRefs.current[pageNumber];
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const triggerUndo = () => {
    setUndoSignal((prev) => ({
      targetKey: lastInteractedKey || visiblePageNum,
      seq: (prev?.seq || 0) + 1,
    }));
  };

  const applyButtonZoom = (targetZoom: number) => {
    const vp = scrollViewportRef.current;
    const stream = streamRef.current;
    const committed = zoomPercentRef.current;
    if (vp && stream && targetZoom !== committed) {
      const midX = vp.clientWidth / 2;
      const midY = vp.clientHeight / 2;
      pendingCommitRef.current = {
        anchorInStreamX: vp.scrollLeft + midX - stream.offsetLeft,
        anchorContentY: vp.scrollTop + midY,
        committedZoom: committed,
        targetZoom,
        midX,
        midY,
      };
    }
    setZoomPercent(targetZoom);
  };

  const stepZoom = (dir: 1 | -1) => {
    if (dir === 1) {
      const next = ZOOM_STEP_BUTTONS.find((z) => z > zoomPercent) ?? MAX_WORKSHEET_ZOOM;
      applyButtonZoom(next);
    } else {
      const prev =
        [...ZOOM_STEP_BUTTONS].reverse().find((z) => z < zoomPercent) ?? MIN_WORKSHEET_ZOOM;
      applyButtonZoom(prev);
    }
  };

  // Unified 1-Finger & Hand-Tool Panning with Smooth Momentum Inertia
  const handleViewportPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    stopInertia();
    const now = performance.now();
    const session = stylusSessionRef.current;

    if (e.pointerType === 'pen') {
      session.lastPenActivityMs = now;
    }
    if (e.pointerType === 'touch') {
      activeTouchPointerIdsRef.current.add(e.pointerId);
      if (activeTouchPointerIdsRef.current.size >= 2 && session.activePenPointerId === null) {
        session.isTwoFingerGesture = true;
        panStateRef.current.active = false;
        panStateRef.current.dragging = false;
        return;
      }
    }

    const touchType = (e.nativeEvent as unknown as { touchType?: string }).touchType;
    const role = classifyWorksheetPointer({
      pointerType: e.pointerType,
      touchType,
      stylusOnlyMode: stylusOnlyModeRef.current,
      isPenActiveOrRecent: isPenSessionActive(session, now),
      activeTool: activeToolRef.current,
    });

    if (role !== 'pan_or_zoom') return;

    const targetEl = e.target as HTMLElement | null;
    if (targetEl?.closest('button, textarea, input, a')) return;

    const vp = scrollViewportRef.current;
    if (!vp) return;

    panStateRef.current = {
      pointerId: e.pointerId,
      active: true,
      dragging: false,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      startTimeMs: now,
      lastTimeMs: now,
      moveCount: 0,
      startScrollLeft: vp.scrollLeft,
      startScrollTop: vp.scrollTop,
      vx: 0,
      vy: 0,
    };
  };

  const handleViewportPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (stylusSessionRef.current.isTwoFingerGesture || pinchRef.current?.active) return;
    const pan = panStateRef.current;
    const vp = scrollViewportRef.current;
    if (!pan.active || pan.pointerId !== e.pointerId || !vp) return;

    const dxTotal = e.clientX - pan.startX;
    const dyTotal = e.clientY - pan.startY;
    if (!pan.dragging && Math.hypot(dxTotal, dyTotal) < 3) return;
    pan.dragging = true;
    pan.moveCount += 1;

    const now = performance.now();
    const dt = Math.max(12, now - pan.lastTimeMs);
    const stepX = e.clientX - pan.lastX;
    const stepY = e.clientY - pan.lastY;
    // Exponential velocity blend (px / ms) with realistic cap
    pan.vx = pan.vx * 0.45 + (stepX / dt) * 0.55;
    pan.vy = pan.vy * 0.45 + (stepY / dt) * 0.55;
    pan.lastX = e.clientX;
    pan.lastY = e.clientY;
    pan.lastTimeMs = now;

    vp.scrollLeft = Math.max(0, pan.startScrollLeft - dxTotal);
    vp.scrollTop = Math.max(0, pan.startScrollTop - dyTotal);
  };

  const handleViewportPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') {
      activeTouchPointerIdsRef.current.delete(e.pointerId);
      if (activeTouchPointerIdsRef.current.size < 2) {
        stylusSessionRef.current.isTwoFingerGesture = false;
      }
    }

    const pan = panStateRef.current;
    if (!pan.active || pan.pointerId !== e.pointerId) return;
    const wasDragging = pan.dragging;
    const now = performance.now();
    const staleMs = now - pan.lastTimeMs;
    const durationMs = now - pan.startTimeMs;
    const moveCount = pan.moveCount;
    let initVx = pan.vx;
    let initVy = pan.vy;
    pan.active = false;
    pan.dragging = false;
    pan.pointerId = null;

    if (!wasDragging || staleMs > 70 || durationMs < 18 || moveCount < 2) return;
    const rawSpeed = Math.hypot(initVx, initVy);
    if (rawSpeed < 0.16) return;
    if (rawSpeed > 2.2) {
      const clampScale = 2.2 / rawSpeed;
      initVx *= clampScale;
      initVy *= clampScale;
    }

    let vx = initVx;
    let vy = initVy;
    let prevT = performance.now();
    const glide = (t: number) => {
      const vp = scrollViewportRef.current;
      if (!vp) {
        inertiaRafRef.current = null;
        return;
      }
      const dt = Math.min(32, Math.max(1, t - prevT));
      prevT = t;
      vp.scrollLeft = Math.max(0, vp.scrollLeft - vx * dt);
      vp.scrollTop = Math.max(0, vp.scrollTop - vy * dt);

      const damp = Math.pow(0.925, dt / 16.67);
      vx *= damp;
      vy *= damp;
      if (Math.hypot(vx, vy) > 0.08) {
        inertiaRafRef.current = window.requestAnimationFrame(glide);
      } else {
        inertiaRafRef.current = null;
      }
    };
    inertiaRafRef.current = window.requestAnimationFrame(glide);
  };

  const streamWidthPx = Math.round(baseStreamWidthPx * (zoomPercent / 100));

  const showDocumentView = mode === 'sheet' || mode === 'extra';

  return (
    <div
      ref={rootRef}
      data-fullscreen={isFullscreen ? 'true' : 'false'}
      data-stylus-only={stylusOnlyMode ? 'true' : 'false'}
      className="fixed inset-0 z-50 bg-[#eef3f2] flex flex-col overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label={test.title}
    >
      {/* Ultra-Clean Top Reader Bar */}
      <header className="shrink-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div
          className={`${
            isFullscreen ? 'max-w-none px-2.5 sm:px-5' : 'max-w-7xl mx-auto px-2.5 sm:px-5'
          } h-12 sm:h-14 flex items-center justify-between gap-2`}
        >
          <div className="flex items-center gap-2 min-w-0">
            {!isFullscreen && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Zurück zur Übersicht"
                className="inline-flex items-center justify-center gap-1.5 min-w-[38px] min-h-[38px] sm:px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-[#0b2545] cursor-pointer shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="hidden sm:inline">Zurück</span>
              </button>
            )}

            <div className="min-w-0 flex items-center gap-2">
              <h2 className="hidden md:block font-display text-base font-bold text-[#0b2545] truncate">
                {test.title}
              </h2>
              {showDocumentView && (
                <span
                  data-testid="reader-page-indicator"
                  className="font-mono text-xs font-bold text-[#0d9488] tabular-nums shrink-0"
                >
                  S. {visiblePageNum}/{worksheet.pages.length}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Global Solutions Toggle */}
            <button
              type="button"
              aria-pressed={showSolutions}
              onClick={() => setShowSolutions((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 min-h-[38px] rounded-xl border text-xs font-bold cursor-pointer transition-colors whitespace-nowrap ${
                showSolutions
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                  : 'bg-white text-[#0b2545] border-slate-200 hover:border-[#0d9488]'
              }`}
            >
              {showSolutions ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5 text-[#0d9488]" />}
              <span className="sm:hidden">Lösungen</span>
              <span className="hidden sm:inline">
                {showSolutions ? 'Lösungen ausblenden' : 'Lösungen einblenden'}
              </span>
            </button>

            {/* Quick Mode Toggle: PDF Document vs Mobile Typing Form */}
            <button
              type="button"
              onClick={() => setMode((m) => (m === 'exercises' ? 'sheet' : 'exercises'))}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 min-h-[38px] rounded-xl border text-xs font-bold cursor-pointer transition-colors whitespace-nowrap ${
                mode === 'exercises'
                  ? 'bg-[#0b2545] text-white border-[#0b2545]'
                  : 'bg-white text-[#0b2545] border-slate-200 hover:border-[#0d9488]'
              }`}
            >
              {mode === 'exercises' ? (
                <>
                  <FileText className="w-3.5 h-3.5" />
                  <span className="sm:hidden">PDF</span>
                  <span className="hidden sm:inline">Zurück zum PDF</span>
                </>
              ) : (
                <>
                  <Keyboard className="w-3.5 h-3.5 text-[#0d9488]" />
                  <span className="sm:hidden">Eintippen</span>
                  <span className="hidden sm:inline">Handy-Aufgaben</span>
                </>
              )}
            </button>

            {/* Fullscreen Toggle */}
            <button
              type="button"
              aria-pressed={isFullscreen}
              aria-label={isFullscreen ? 'Vollbild beenden' : 'PDF Vollbild öffnen'}
              onClick={toggleFullscreen}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 min-h-[38px] rounded-xl border text-xs font-bold cursor-pointer transition-colors whitespace-nowrap ${
                isFullscreen
                  ? 'bg-[#0b2545] text-white border-[#0b2545]'
                  : 'bg-white text-[#0b2545] border-slate-200 hover:border-[#0d9488]'
              }`}
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Vollbild aus</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5 text-[#0d9488]" />
                  <span className="hidden sm:inline">Vollbild</span>
                </>
              )}
            </button>

            <a
              href={worksheet.pdfUrl}
              download="Bar_Charts_Describing_and_analysing_statistics.pdf"
              aria-label="Original-PDF herunterladen"
              className="hidden sm:inline-flex sm:px-2.5 h-9 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 items-center justify-center gap-1 text-xs font-semibold text-[#0b2545]"
            >
              <Download className="w-4 h-4 text-[#0d9488]" />
              <span className="hidden lg:inline">PDF</span>
            </a>

            {!isFullscreen && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Arbeitsblatt schließen"
                className="hidden sm:flex w-9 h-9 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 items-center justify-center text-slate-700 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      {mode === 'exercises' ? (
        <main className="flex-1 min-h-0 overflow-y-auto px-3 sm:px-6 pt-4 pb-16">
          <div className="max-w-5xl mx-auto">
            <WorksheetMobileExercises
              testId={test.id}
              worksheet={worksheet}
              onOpenPageInAnnotator={scrollToPage}
            />
          </div>
        </main>
      ) : (
        <main
          className={`flex-1 min-h-0 flex items-stretch gap-1.5 sm:gap-4 ${
            isFullscreen ? 'max-w-none px-1.5 sm:px-4' : 'max-w-7xl w-full mx-auto px-1.5 sm:px-5'
          } pt-2 sm:pt-4 pb-2`}
        >
          {/* Unified 2D Scroll, Momentum Pan & GPU Pinch-Zoom PDF Viewport */}
          <div
            ref={scrollViewportRef}
            data-testid="pdf-scroll-viewport"
            onPointerDown={handleViewportPointerDown}
            onPointerMove={handleViewportPointerMove}
            onPointerUp={handleViewportPointerEnd}
            onPointerCancel={handleViewportPointerEnd}
            style={{ touchAction: 'none' }}
            className="flex-1 min-w-0 min-h-0 overflow-auto overscroll-contain rounded-2xl pr-1 pb-12"
          >
            {/* Dedicated GPU Transform Layer (zero DOM reflow / canvas reallocation during active pinch or wheel) */}
            <div
              ref={zoomLayerRef}
              data-testid="pdf-zoom-layer"
              style={{ transformOrigin: '0 0' }}
              className="min-w-full w-fit"
            >
              {/* Continuous Vertically Scrollable 1:1 PDF Pages 1..8 + Separate Sheet */}
              <div
                ref={streamRef}
                data-testid="pdf-continuous-stream"
                style={{
                  width: `${streamWidthPx}px`,
                }}
                className="space-y-6 sm:space-y-8 mx-auto"
              >
                {worksheet.pages.map((page) => (
                  <ContinuousWorksheetPage
                    key={page.pageNumber}
                    testId={test.id}
                    pageKey={page.pageNumber}
                    pageNumber={page.pageNumber}
                    pageLabel={`Seite ${page.pageNumber} / ${worksheet.pages.length} · ${page.title}`}
                    backgroundImageUrl={page.imageUrl}
                    backgroundAlt={page.title}
                    aspectRatio={page.aspectRatio}
                    activeTool={activeTool}
                    eraserMode={eraserMode}
                    eraserRadius={eraserRadius}
                    penColor={penColor}
                    highlighterColor={highlighterColor}
                    penWidthRatio={penWidthRatio}
                    stylusOnlyMode={stylusOnlyMode}
                    zoomPercent={zoomPercent}
                    showSolutions={showSolutions}
                    undoSignal={undoSignal}
                    stylusSessionRef={stylusSessionRef}
                    onPageInteract={setLastInteractedKey}
                    registerPageRef={registerPageRef}
                  />
                ))}

                {/* Continuous Zusatzblatt (Separate Sheet of Paper for Bar Chart 3) at the end of scroll */}
                <div
                  id="worksheet-extra-sheet"
                  className="pt-2 border-t-2 border-dashed border-slate-300 space-y-3"
                >
                  <ContinuousWorksheetPage
                    testId={test.id}
                    pageKey="extra-sheet"
                    pageLabel="Zusatzblatt · Bar Chart 3 (Separate Sheet of Paper)"
                    aspectRatio={1.25}
                    linedPaper
                    promptBanner={`Task: ${worksheet.separateSheetPrompt} (TIP: ${worksheet.separateSheetTip})`}
                    activeTool={activeTool}
                    eraserMode={eraserMode}
                    eraserRadius={eraserRadius}
                    penColor={penColor}
                    highlighterColor={highlighterColor}
                    penWidthRatio={penWidthRatio}
                    stylusOnlyMode={stylusOnlyMode}
                    zoomPercent={zoomPercent}
                    showSolutions={false}
                    undoSignal={undoSignal}
                    stylusSessionRef={stylusSessionRef}
                    onPageInteract={setLastInteractedKey}
                  />

                  {showSolutions && (
                    <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-xs sm:text-sm text-emerald-950 whitespace-pre-line leading-relaxed">
                      <strong className="block mb-1 text-emerald-900">
                        Ausführliche Musterlösung · Zusatzblatt (Bar Chart 3 komplettes Beispiel):
                      </strong>
                      {worksheet.separateSheetSampleAnswer}
                    </div>
                  )}
                </div>

                <p className="text-[11px] text-center text-slate-500 pt-2">
                  {worksheet.sourceCredit}
                </p>
              </div>
            </div>
          </div>

          {/* Sticky Side Pen & Tool Rail (bleibt beim Zoomen & Scrollen immer auf 100% Größe rechts) */}
          <aside
            aria-label="Stifte und Werkzeuge"
            data-testid="side-pen-rail"
            className="shrink-0 self-start z-20 w-12 sm:w-14 bg-white/95 backdrop-blur-md border border-slate-200 rounded-2xl shadow-md p-1.5 flex flex-col items-center gap-1.5 max-h-full overflow-y-auto no-scrollbar"
          >
              {(
                [
                  { id: 'pen', label: 'Stift', icon: Pen },
                  { id: 'highlighter', label: 'Marker', icon: Highlighter },
                  { id: 'eraser', label: 'Radierer', icon: Eraser },
                  { id: 'text', label: 'Text-Notiz setzen', icon: Type },
                  { id: 'pan', label: 'Scrollen ohne Malen', icon: Hand },
                ] as const
              ).map((tool) => {
                const Icon = tool.icon;
                const active = activeTool === tool.id;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    aria-label={tool.label}
                    title={tool.label}
                    aria-pressed={active}
                    onClick={() => setActiveTool(tool.id)}
                    className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                      active
                        ? 'bg-[#0d9488] text-white shadow-xs'
                        : 'bg-slate-50 text-[#0b2545] hover:bg-emerald-50 hover:text-[#0d9488]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </button>
                );
              })}

              <div className="w-7 h-px bg-slate-200 my-0.5 shrink-0" />

              {/* Active Nib / Eraser Preview Badge */}
              <div
                aria-hidden="true"
                title={
                  activeTool === 'eraser'
                    ? 'Aktive Radierergröße'
                    : activeTool === 'highlighter'
                    ? 'Aktive Markerfarbe'
                    : 'Aktive Stiftspitze'
                }
                className="w-8 h-6 rounded-lg bg-slate-50 border border-slate-200/80 flex items-center justify-center shrink-0"
              >
                {activeTool === 'eraser' ? (
                  <span
                    style={{
                      width: `${Math.round(Math.min(18, Math.max(8, eraserRadius * 480)))}px`,
                      height: `${Math.round(Math.min(18, Math.max(8, eraserRadius * 480)))}px`,
                    }}
                    className={`rounded-full bg-rose-500/15 border border-rose-500 block ${
                      eraserMode === 'stroke' ? 'border-dashed' : ''
                    }`}
                  />
                ) : activeTool === 'highlighter' ? (
                  <span
                    style={{ backgroundColor: highlighterColor }}
                    className="w-5 h-2.5 rounded-sm opacity-60 block"
                  />
                ) : (
                  <span
                    style={{
                      backgroundColor: penColor,
                      width: `${Math.round(Math.min(14, Math.max(4, penWidthRatio * 2400)))}px`,
                      height: `${Math.round(Math.min(14, Math.max(4, penWidthRatio * 2400)))}px`,
                    }}
                    className="rounded-full block shadow-2xs"
                  />
                )}
              </div>

              {/* Color Swatches */}
              <div className="flex flex-col items-center gap-1.5" role="group" aria-label="Stiftfarbe">
                {(activeTool === 'highlighter' ? HIGHLIGHTER_COLORS : PEN_COLORS).map((c) => {
                  const selected =
                    activeTool === 'highlighter'
                      ? highlighterColor === c.hex
                      : penColor === c.hex;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      aria-label={`Farbe ${c.label}`}
                      title={c.label}
                      onClick={() =>
                        activeTool === 'highlighter'
                          ? setHighlighterColor(c.hex)
                          : setPenColor(c.hex)
                      }
                      className={`w-7 h-7 rounded-full flex items-center justify-center border-2 transition-transform cursor-pointer shrink-0 ${
                        selected
                          ? 'border-[#0b2545] scale-110 shadow-xs'
                          : 'border-slate-200 hover:scale-105'
                      }`}
                    >
                      <span
                        style={{ backgroundColor: c.hex }}
                        className="w-4.5 h-4.5 rounded-full block"
                      />
                    </button>
                  );
                })}
              </div>

              {/* Eraser Mode & Size Switch when Eraser active */}
              {activeTool === 'eraser' && (
                <>
                  <button
                    type="button"
                    aria-label={
                      eraserMode === 'spot'
                        ? 'Stellen-Radierer aktiv (klicken für ganzen Strich)'
                        : 'Strich-Radierer aktiv (klicken für Stellen-Radierer)'
                    }
                    title={
                      eraserMode === 'spot'
                        ? 'Stellen-Radierer (nur berührte Stelle löschen)'
                        : 'Strich-Radierer (ganzen Strich löschen)'
                    }
                    onClick={() =>
                      setEraserMode((m) => (m === 'spot' ? 'stroke' : 'spot'))
                    }
                    className="w-9 sm:w-10 py-1.5 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[9px] font-extrabold cursor-pointer shrink-0 border bg-rose-50 text-rose-800 border-rose-200 hover:border-rose-400"
                  >
                    <span>{eraserMode === 'spot' ? 'Stelle' : 'Strich'}</span>
                  </button>
                  <div className="flex flex-col items-center gap-1" aria-label="Radiergummi-Größe">
                    {ERASER_RADII.map((er) => (
                      <button
                        key={er.id}
                        type="button"
                        onClick={() => setEraserRadius(er.radius)}
                        title={`Radierer: ${er.label}`}
                        className={`w-8 h-6 rounded-lg text-[9px] font-bold cursor-pointer ${
                          eraserRadius === er.radius
                            ? 'bg-[#0b2545] text-white'
                            : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {er.label.slice(0, 1)}
                      </button>
                    ))}
                  </div>
                  <div className="w-7 h-px bg-slate-200 my-0.5 shrink-0" />
                </>
              )}

              {/* Stroke Thickness Dots */}
              {activeTool === 'pen' && (
                <>
                  <div className="w-7 h-px bg-slate-200 my-0.5 shrink-0" />
                  <div
                    className="flex flex-col items-center gap-1"
                    role="group"
                    aria-label="Strichstärke"
                  >
                    {PEN_WIDTHS.map((w) => {
                      const active = penWidthRatio === w.ratio;
                      return (
                        <button
                          key={w.id}
                          type="button"
                          aria-label={`Strichstärke ${w.label}`}
                          title={`Strich: ${w.label}`}
                          onClick={() => setPenWidthRatio(w.ratio)}
                          className={`w-8 h-7 rounded-lg flex items-center justify-center cursor-pointer transition-colors ${
                            active ? 'bg-[#0b2545] text-white' : 'bg-slate-50 text-[#0b2545] hover:bg-slate-100'
                          }`}
                        >
                          <span className={`${w.dotSizeClass} rounded-full bg-current block`} />
                        </button>
                      );
                    })}
                  </div>
                </>
              )}

              <div className="w-7 h-px bg-slate-200 my-0.5 shrink-0" />

              {/* Stylus vs. Finger Mode Switch (Default AN: Stift schreibt, Finger verschiebt & zoomt) */}
              <button
                type="button"
                aria-pressed={stylusOnlyMode}
                aria-label={
                  stylusOnlyMode
                    ? 'Stift-Modus aktiv: Stift schreibt, Finger verschiebt und zoomt'
                    : 'Finger-Malen aktiv: Finger und Stift schreiben'
                }
                title={
                  stylusOnlyMode
                    ? 'Stift schreibt · Finger verschiebt & zoomt (Tippen für Finger-Malen)'
                    : 'Finger & Stift malen (Tippen für Stift-Schutz)'
                }
                onClick={() => setStylusOnlyMode((v) => !v)}
                className={`w-9 sm:w-10 py-1.5 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[9px] font-extrabold cursor-pointer transition-colors shrink-0 border ${
                  stylusOnlyMode
                    ? 'bg-[#0b2545] text-emerald-300 border-[#0b2545]'
                    : 'bg-amber-50 text-amber-800 border-amber-300 hover:border-[#0d9488]'
                }`}
              >
                <Pen className="w-3.5 h-3.5" />
                <span>{stylusOnlyMode ? 'Stift' : 'Finger'}</span>
              </button>

              {/* Zoom + / - (or 2-Finger Pinch-Zoom) */}
              <button
                type="button"
                aria-label="Hineinzoomen"
                title={`Zoom (${zoomPercent}%)`}
                onClick={() => stepZoom(1)}
                disabled={zoomPercent >= MAX_WORKSHEET_ZOOM}
                className="w-9 h-8 rounded-lg flex items-center justify-center bg-slate-50 text-[#0b2545] hover:bg-slate-100 disabled:opacity-35 cursor-pointer shrink-0"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                title="Zoom auf 100% zurücksetzen"
                aria-label="Zoom zurücksetzen"
                onClick={() => applyButtonZoom(MIN_WORKSHEET_ZOOM)}
                className="text-[10px] font-mono font-bold text-slate-600 tabular-nums hover:text-[#0d9488] cursor-pointer"
              >
                <span ref={zoomReadoutRef} data-testid="zoom-readout">
                  {zoomPercent}%
                </span>
              </button>
              <button
                type="button"
                aria-label="Herauszoomen"
                title="Herauszoomen"
                onClick={() => stepZoom(-1)}
                disabled={zoomPercent <= MIN_WORKSHEET_ZOOM}
                className="w-9 h-8 rounded-lg flex items-center justify-center bg-slate-50 text-[#0b2545] hover:bg-slate-100 disabled:opacity-35 cursor-pointer shrink-0"
              >
                <ZoomOut className="w-4 h-4" />
              </button>

              {/* Quick Undo */}
              <button
                type="button"
                aria-label="Letzten Strich rückgängig"
                title="Rückgängig"
                onClick={triggerUndo}
                className="w-9 h-9 rounded-xl flex items-center justify-center bg-slate-50 text-[#0b2545] hover:bg-slate-100 cursor-pointer shrink-0"
              >
                <Undo2 className="w-4 h-4" />
              </button>
            </aside>
        </main>
      )}
    </div>
  );
}
