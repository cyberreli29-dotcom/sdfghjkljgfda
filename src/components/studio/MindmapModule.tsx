import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Crosshair,
  ExternalLink,
  GitBranch,
  ListTree,
  Maximize2,
  Minimize2,
  Network,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  X,
} from 'lucide-react';
import type { MindmapNode } from '../../types';
import {
  MAX_MINDMAP_ZOOM,
  MIN_MINDMAP_ZOOM,
  clampMindmapPan,
  clampMindmapZoom,
  computeFitViewport,
  computeFocusNodeTransform,
  computeInitialMindmapViewport,
  computePinchTransform,
  zoomAtFocalPoint,
} from '../../utils/mindmapViewport';
import { RichMathText } from './MathDisplay';

interface MindmapModuleProps {
  root: MindmapNode;
  externalUrl: string;
  externalLabel: string;
}

interface BranchTheme {
  id: string;
  stroke: string;
  cardBg: string;
  cardBorder: string;
  cardText: string;
  activeBg: string;
  activeBorder: string;
  activeText: string;
  toggleBg: string;
  toggleBorder: string;
  toggleText: string;
  dotColor: string;
}

const ROOT_THEME: BranchTheme = {
  id: 'root',
  stroke: '#64748b',
  cardBg: 'bg-[#0b2545]',
  cardBorder: 'border-[#0b2545]',
  cardText: 'text-white',
  activeBg: 'bg-[#0b2545]',
  activeBorder: 'border-[#0d9488]',
  activeText: 'text-white',
  toggleBg: 'bg-white',
  toggleBorder: 'border-[#0b2545]',
  toggleText: 'text-[#0b2545]',
  dotColor: '#0b2545',
};

const BRANCH_THEMES: Record<string, BranchTheme> = {
  'm-funktion': {
    id: 'm-funktion',
    stroke: '#0d9488',
    cardBg: 'bg-[#ecfdf5]',
    cardBorder: 'border-[#99f6e4]',
    cardText: 'text-[#064e3b]',
    activeBg: 'bg-[#0d9488]',
    activeBorder: 'border-[#0f766e]',
    activeText: 'text-white',
    toggleBg: 'bg-white',
    toggleBorder: 'border-[#5eead4]',
    toggleText: 'text-[#0f766e]',
    dotColor: '#0d9488',
  },
  'm-roehre': {
    id: 'm-roehre',
    stroke: '#0284c7',
    cardBg: 'bg-[#eff6ff]',
    cardBorder: 'border-[#bfdbfe]',
    cardText: 'text-[#1e3a8a]',
    activeBg: 'bg-[#0284c7]',
    activeBorder: 'border-[#0369a1]',
    activeText: 'text-white',
    toggleBg: 'bg-white',
    toggleBorder: 'border-[#93c5fd]',
    toggleText: 'text-[#0369a1]',
    dotColor: '#0284c7',
  },
  'm-baender': {
    id: 'm-baender',
    stroke: '#d97706',
    cardBg: 'bg-[#fffbeb]',
    cardBorder: 'border-[#fde68a]',
    cardText: 'text-[#78350f]',
    activeBg: 'bg-[#d97706]',
    activeBorder: 'border-[#b45309]',
    activeText: 'text-white',
    toggleBg: 'bg-white',
    toggleBorder: 'border-[#fcd34d]',
    toggleText: 'text-[#b45309]',
    dotColor: '#d97706',
  },
  'm-typen': {
    id: 'm-typen',
    stroke: '#4f46e5',
    cardBg: 'bg-[#eef2ff]',
    cardBorder: 'border-[#c7d2fe]',
    cardText: 'text-[#312e81]',
    activeBg: 'bg-[#4f46e5]',
    activeBorder: 'border-[#4338ca]',
    activeText: 'text-white',
    toggleBg: 'bg-white',
    toggleBorder: 'border-[#a5b4fc]',
    toggleText: 'text-[#4338ca]',
    dotColor: '#4f46e5',
  },
};

const FALLBACK_THEMES = Object.values(BRANCH_THEMES);

function getThemeForBranch(branchId: string, branchIndex: number): BranchTheme {
  if (branchId === 'root') return ROOT_THEME;
  if (BRANCH_THEMES[branchId]) return BRANCH_THEMES[branchId];
  return FALLBACK_THEMES[branchIndex % FALLBACK_THEMES.length];
}

interface PositionedNode {
  node: MindmapNode;
  depth: number;
  x: number;
  y: number;
  width: number;
  height: number;
  centerY: number;
  branchId: string;
  branchIndex: number;
  hasChildren: boolean;
  isExpanded: boolean;
  childCount: number;
  descendantCount: number;
}

interface PositionedEdge {
  id: string;
  fromId: string;
  toId: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  stroke: string;
}

function collectAllIds(node: MindmapNode): string[] {
  const ids = [node.id];
  node.children?.forEach((child) => {
    ids.push(...collectAllIds(child));
  });
  return ids;
}

function countDescendants(node: MindmapNode): number {
  if (!node.children || node.children.length === 0) return 0;
  return node.children.reduce((sum, child) => sum + 1 + countDescendants(child), 0);
}

function findNodeAndPath(
  node: MindmapNode,
  targetId: string,
  trail: MindmapNode[] = []
): { node: MindmapNode; path: MindmapNode[] } | null {
  const nextTrail = [...trail, node];
  if (node.id === targetId) {
    return { node, path: nextTrail };
  }
  if (!node.children) return null;
  for (const child of node.children) {
    const found = findNodeAndPath(child, targetId, nextTrail);
    if (found) return found;
  }
  return null;
}

function getColumnConfig(depth: number): { x: number; width: number } {
  switch (depth) {
    case 0:
      return { x: 40, width: 220 };
    case 1:
      return { x: 332, width: 234 };
    case 2:
      return { x: 638, width: 228 };
    default:
      return { x: 938, width: 274 };
  }
}

function estimateNodeHeight(node: MindmapNode, depth: number, width: number): number {
  const hasChildren = Boolean(node.children && node.children.length > 0);
  const textWidth = width - (hasChildren ? 46 : 26);
  const avgCharPx = depth === 0 ? 7.8 : depth === 1 ? 7.3 : 6.9;
  const charsPerLine = Math.max(14, Math.floor(textWidth / avgCharPx));
  const lines = Math.max(1, Math.ceil(node.title.length / charsPerLine));
  if (depth === 0) {
    return Math.max(66, 28 + lines * 20);
  }
  if (depth === 1) {
    return Math.max(48, 22 + lines * 18);
  }
  return Math.max(40, 18 + lines * 17);
}

function computeMindmapLayout(
  root: MindmapNode,
  expandedIds: Record<string, boolean>
): {
  nodes: PositionedNode[];
  edges: PositionedEdge[];
  canvasWidth: number;
  canvasHeight: number;
} {
  const V_GAP = 10;
  const BRANCH_GAP = 22;

  interface MeasureBox {
    node: MindmapNode;
    depth: number;
    width: number;
    height: number;
    subtreeHeight: number;
    branchId: string;
    branchIndex: number;
    isExpanded: boolean;
    children: MeasureBox[];
  }

  const measure = (
    node: MindmapNode,
    depth: number,
    branchId: string,
    branchIndex: number
  ): MeasureBox => {
    const { width } = getColumnConfig(depth);
    const height = estimateNodeHeight(node, depth, width);
    const hasChildren = Boolean(node.children && node.children.length > 0);
    const isExpanded = hasChildren && Boolean(expandedIds[node.id]);

    const measuredChildren: MeasureBox[] = isExpanded
      ? (node.children || []).map((child, idx) =>
          measure(
            child,
            depth + 1,
            depth === 0 ? child.id : branchId,
            depth === 0 ? idx : branchIndex
          )
        )
      : [];

    let subtreeHeight = height;
    if (measuredChildren.length > 0) {
      const gap = depth === 0 ? BRANCH_GAP : V_GAP;
      const childrenTotal =
        measuredChildren.reduce((sum, c) => sum + c.subtreeHeight, 0) +
        (measuredChildren.length - 1) * gap;
      subtreeHeight = Math.max(height, childrenTotal);
    }

    return {
      node,
      depth,
      width,
      height,
      subtreeHeight,
      branchId,
      branchIndex,
      isExpanded,
      children: measuredChildren,
    };
  };

  const rootBox = measure(root, 0, 'root', 0);
  const nodes: PositionedNode[] = [];
  const edges: PositionedEdge[] = [];
  const PADDING_TOP = 36;
  const PADDING_RIGHT = 48;
  const PADDING_BOTTOM = 40;

  const place = (box: MeasureBox, startY: number): PositionedNode => {
    const { x } = getColumnConfig(box.depth);
    let centerY: number;

    if (box.children.length === 0) {
      centerY = startY + box.subtreeHeight / 2;
    } else {
      const gap = box.depth === 0 ? BRANCH_GAP : V_GAP;
      const childrenTotal =
        box.children.reduce((sum, c) => sum + c.subtreeHeight, 0) +
        (box.children.length - 1) * gap;
      let cursorY = startY + (box.subtreeHeight - childrenTotal) / 2;
      const placedChildren: PositionedNode[] = [];

      box.children.forEach((childBox) => {
        const placedChild = place(childBox, cursorY);
        placedChildren.push(placedChild);
        cursorY += childBox.subtreeHeight + gap;
      });

      const firstCenter = placedChildren[0].centerY;
      const lastCenter = placedChildren[placedChildren.length - 1].centerY;
      centerY = (firstCenter + lastCenter) / 2;

      const theme = getThemeForBranch(
        box.depth === 0 ? '' : box.branchId,
        box.branchIndex
      );

      placedChildren.forEach((childPlaced) => {
        const childTheme = getThemeForBranch(
          childPlaced.branchId,
          childPlaced.branchIndex
        );
        edges.push({
          id: `${box.node.id}->${childPlaced.node.id}`,
          fromId: box.node.id,
          toId: childPlaced.node.id,
          x1: x + box.width + 12,
          y1: centerY,
          x2: childPlaced.x,
          y2: childPlaced.centerY,
          stroke: box.depth === 0 ? childTheme.stroke : theme.stroke,
        });
      });
    }

    const placed: PositionedNode = {
      node: box.node,
      depth: box.depth,
      x,
      y: centerY - box.height / 2,
      width: box.width,
      height: box.height,
      centerY,
      branchId: box.branchId,
      branchIndex: box.branchIndex,
      hasChildren: Boolean(box.node.children && box.node.children.length > 0),
      isExpanded: box.isExpanded,
      childCount: box.node.children?.length || 0,
      descendantCount: countDescendants(box.node),
    };

    nodes.push(placed);
    return placed;
  };

  place(rootBox, PADDING_TOP);

  const maxX = nodes.reduce((max, n) => Math.max(max, n.x + n.width + (n.hasChildren ? 24 : 0)), 0);
  const maxY = nodes.reduce((max, n) => Math.max(max, n.y + n.height), 0);

  return {
    nodes,
    edges,
    canvasWidth: maxX + PADDING_RIGHT,
    canvasHeight: maxY + PADDING_BOTTOM,
  };
}

export function MindmapModule({
  root,
  externalUrl,
  externalLabel,
}: MindmapModuleProps) {
  const allIds = useMemo(() => collectAllIds(root), [root]);

  // Completely expanded by default
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    allIds.forEach((id) => {
      initial[id] = true;
    });
    return initial;
  });

  const [selectedNodeId, setSelectedNodeId] = useState<string>(root.id);
  const [viewMode, setViewMode] = useState<'canvas' | 'outline'>('canvas');
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Pan & Zoom state + live refs for smooth multi-touch gesture math
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [zoom, setZoom] = useState(0.75);
  const [pan, setPan] = useState({ x: 20, y: 20 });
  const zoomRef = useRef(0.75);
  const panRef = useRef({ x: 20, y: 20 });

  const [isGestureActive, setIsGestureActive] = useState(false);
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());

  const dragRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startX: number;
    startY: number;
    origPanX: number;
    origPanY: number;
    moved: boolean;
    captured: boolean;
  }>({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    origPanX: 0,
    origPanY: 0,
    moved: false,
    captured: false,
  });

  const pinchRef = useRef<{
    active: boolean;
    startDist: number;
    startZoom: number;
    startPan: { x: number; y: number };
    startMidX: number;
    startMidY: number;
  }>({
    active: false,
    startDist: 0,
    startZoom: 1,
    startPan: { x: 0, y: 0 },
    startMidX: 0,
    startMidY: 0,
  });

  const lastTapRef = useRef<{ timeMs: number; x: number; y: number } | null>(null);
  const suppressNextClickRef = useRef(false);
  const suppressTimeoutRef = useRef<number | null>(null);

  const layout = useMemo(
    () => computeMindmapLayout(root, expandedIds),
    [root, expandedIds]
  );

  const layoutRef = useRef(layout);
  useEffect(() => {
    layoutRef.current = layout;
  }, [layout]);

  const applyTransform = useCallback(
    (nextZoom: number, nextPan: { x: number; y: number }, clampPan = true) => {
      const clampedZ = clampMindmapZoom(nextZoom);
      const el = viewportRef.current;
      const rect = el?.getBoundingClientRect();
      const resolvedPan =
        clampPan && rect && rect.width > 0 && rect.height > 0
          ? clampMindmapPan({
              pan: nextPan,
              zoom: clampedZ,
              viewportWidth: rect.width,
              viewportHeight: rect.height,
              canvasWidth: layoutRef.current.canvasWidth,
              canvasHeight: layoutRef.current.canvasHeight,
            })
          : { x: Math.round(nextPan.x), y: Math.round(nextPan.y) };

      zoomRef.current = clampedZ;
      panRef.current = resolvedPan;
      setZoom(clampedZ);
      setPan(resolvedPan);
    },
    []
  );

  const selectedMatch = useMemo(
    () => findNodeAndPath(root, selectedNodeId) || { node: root, path: [root] },
    [root, selectedNodeId]
  );

  const highlightedIdSet = useMemo(() => {
    const set = new Set<string>();
    selectedMatch.path.forEach((p) => set.add(p.id));
    selectedMatch.node.children?.forEach((c) => set.add(c.id));
    return set;
  }, [selectedMatch]);

  const fitToViewport = useCallback(
    (useMobileReadableDefault = false) => {
      const el = viewportRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const rootPlaced = layoutRef.current.nodes.find((n) => n.depth === 0) || null;
      const result = useMobileReadableDefault
        ? computeInitialMindmapViewport({
            viewportWidth: rect.width,
            viewportHeight: rect.height,
            canvasWidth: layoutRef.current.canvasWidth,
            canvasHeight: layoutRef.current.canvasHeight,
            rootNode: rootPlaced,
          })
        : computeFitViewport({
            viewportWidth: rect.width,
            viewportHeight: rect.height,
            canvasWidth: layoutRef.current.canvasWidth,
            canvasHeight: layoutRef.current.canvasHeight,
          });

      applyTransform(result.zoom, result.pan, false);
    },
    [applyTransform]
  );

  const focusNode = useCallback(
    (nodeId: string, minFocusZoom?: number) => {
      const el = viewportRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const placed = layoutRef.current.nodes.find((n) => n.node.id === nodeId);
      if (!placed) return;

      const result = computeFocusNodeTransform({
        nodeX: placed.x,
        nodeY: placed.y,
        nodeWidth: placed.width,
        nodeHeight: placed.height,
        viewportWidth: rect.width,
        viewportHeight: rect.height,
        canvasWidth: layoutRef.current.canvasWidth,
        canvasHeight: layoutRef.current.canvasHeight,
        currentZoom: zoomRef.current,
        minFocusZoom,
      });

      applyTransform(result.zoom, result.pan, true);
    },
    [applyTransform]
  );

  // Fit on initial mount, unit change, or switching canvas/fullscreen — NOT when collapsing/expanding branches
  useEffect(() => {
    if (viewMode !== 'canvas') return;
    const raf = requestAnimationFrame(() => {
      fitToViewport(true);
    });
    return () => cancelAnimationFrame(raf);
  }, [root.id, viewMode, isFullscreen, fitToViewport]);

  useEffect(() => {
    if (!isFullscreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isFullscreen]);

  const suppressClicksBriefly = () => {
    suppressNextClickRef.current = true;
    if (suppressTimeoutRef.current !== null) {
      window.clearTimeout(suppressTimeoutRef.current);
    }
    suppressTimeoutRef.current = window.setTimeout(() => {
      suppressNextClickRef.current = false;
      suppressTimeoutRef.current = null;
    }, 90);
  };

  const toggleExpand = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const expandAll = () => {
    const next: Record<string, boolean> = {};
    allIds.forEach((id) => {
      next[id] = true;
    });
    setExpandedIds(next);
  };

  const collapseToBranches = () => {
    const next: Record<string, boolean> = { [root.id]: true };
    root.children?.forEach((branch) => {
      next[branch.id] = false;
    });
    setExpandedIds(next);
    setSelectedNodeId(root.id);
    requestAnimationFrame(() => {
      fitToViewport(false);
    });
  };

  const adjustZoom = useCallback(
    (delta: number, clientFocalX?: number, clientFocalY?: number) => {
      const el = viewportRef.current;
      if (!el) {
        applyTransform(zoomRef.current + delta, panRef.current, false);
        return;
      }
      const rect = el.getBoundingClientRect();
      const focalX = clientFocalX !== undefined ? clientFocalX - rect.left : rect.width / 2;
      const focalY = clientFocalY !== undefined ? clientFocalY - rect.top : rect.height / 2;

      const result = zoomAtFocalPoint({
        pan: panRef.current,
        zoom: zoomRef.current,
        nextZoom: zoomRef.current + delta,
        focalX,
        focalY,
      });

      applyTransform(result.zoom, result.pan, true);
    },
    [applyTransform]
  );

  const toggleReadableOrFit = () => {
    const el = viewportRef.current;
    if (!el) return;
    if (Math.abs(zoomRef.current - 1) < 0.08) {
      fitToViewport(false);
    } else {
      const rect = el.getBoundingClientRect();
      const result = zoomAtFocalPoint({
        pan: panRef.current,
        zoom: zoomRef.current,
        nextZoom: 1,
        focalX: rect.width / 2,
        focalY: rect.height / 2,
      });
      applyTransform(result.zoom, result.pan, true);
    }
  };

  const beginPinchFromActivePointers = () => {
    const pts = Array.from(activePointersRef.current.values());
    if (pts.length < 2 || !viewportRef.current) return;
    const rect = viewportRef.current.getBoundingClientRect();
    const p1 = pts[0];
    const p2 = pts[1];
    const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    const midX = (p1.x + p2.x) / 2 - rect.left;
    const midY = (p1.y + p2.y) / 2 - rect.top;

    dragRef.current.active = false;
    pinchRef.current = {
      active: true,
      startDist: Math.max(8, dist),
      startZoom: zoomRef.current,
      startPan: { ...panRef.current },
      startMidX: midX,
      startMidY: midY,
    };
    setIsGestureActive(true);
    suppressClicksBriefly();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const targetEl = e.target as HTMLElement;
    // Leave floating zoom pill & chevrons completely untouched
    if (targetEl.closest('[data-mindmap-control="true"]')) return;

    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointersRef.current.size >= 2) {
      beginPinchFromActivePointers();
      return;
    }

    // Single pointer down anywhere on the canvas (including over a node button):
    // Wait until movement > 6px before capturing/panning so quick taps still select nodes cleanly.
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origPanX: panRef.current.x,
      origPanY: panRef.current.y,
      moved: false,
      captured: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!activePointersRef.current.has(e.pointerId)) return;
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    // Two-finger pinch-to-zoom + simultaneous two-finger pan
    if (activePointersRef.current.size >= 2 && pinchRef.current.active && viewportRef.current) {
      const pts = Array.from(activePointersRef.current.values());
      const rect = viewportRef.current.getBoundingClientRect();
      const p1 = pts[0];
      const p2 = pts[1];
      const currentDist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      const currentMidX = (p1.x + p2.x) / 2 - rect.left;
      const currentMidY = (p1.y + p2.y) / 2 - rect.top;

      const result = computePinchTransform({
        startDist: pinchRef.current.startDist,
        currentDist,
        startZoom: pinchRef.current.startZoom,
        startPan: pinchRef.current.startPan,
        startMidX: pinchRef.current.startMidX,
        startMidY: pinchRef.current.startMidY,
        currentMidX,
        currentMidY,
      });

      applyTransform(result.zoom, result.pan, true);
      return;
    }

    // Single-finger / mouse pan
    if (!dragRef.current.active || dragRef.current.pointerId !== e.pointerId) return;

    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (!dragRef.current.moved && Math.hypot(dx, dy) > 6) {
      dragRef.current.moved = true;
      setIsGestureActive(true);
      if (!dragRef.current.captured) {
        dragRef.current.captured = true;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // ignore if unavailable
        }
      }
    }

    if (dragRef.current.moved) {
      applyTransform(
        zoomRef.current,
        {
          x: dragRef.current.origPanX + dx,
          y: dragRef.current.origPanY + dy,
        },
        true
      );
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const wasPinching = pinchRef.current.active;
    const wasDragMoved = dragRef.current.moved;
    const targetEl = e.target as HTMLElement;

    activePointersRef.current.delete(e.pointerId);

    if (dragRef.current.captured) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore if already released
      }
    }

    // Hand off seamlessly from 2-finger pinch back to 1-finger pan if one finger remains
    if (wasPinching && activePointersRef.current.size === 1) {
      const [remainingId, remainingPt] = Array.from(activePointersRef.current.entries())[0];
      pinchRef.current.active = false;
      dragRef.current = {
        active: true,
        pointerId: remainingId,
        startX: remainingPt.x,
        startY: remainingPt.y,
        origPanX: panRef.current.x,
        origPanY: panRef.current.y,
        moved: true,
        captured: false,
      };
      suppressClicksBriefly();
      return;
    }

    if (activePointersRef.current.size === 0) {
      pinchRef.current.active = false;

      if (wasDragMoved || wasPinching) {
        suppressClicksBriefly();
      } else if (
        e.type === 'pointerup' &&
        e.pointerType !== 'mouse' &&
        !targetEl.closest('[data-mindmap-control="true"]') &&
        !targetEl.closest('[data-mindmap-toggle="true"]')
      ) {
        // Quick double-tap gesture on touch devices
        const now = Date.now();
        const prevTap = lastTapRef.current;
        if (
          prevTap &&
          now - prevTap.timeMs < 320 &&
          Math.hypot(e.clientX - prevTap.x, e.clientY - prevTap.y) < 32
        ) {
          lastTapRef.current = null;
          suppressClicksBriefly();
          if (zoomRef.current < 1.05 && viewportRef.current) {
            const rect = viewportRef.current.getBoundingClientRect();
            const res = zoomAtFocalPoint({
              pan: panRef.current,
              zoom: zoomRef.current,
              nextZoom: 1.35,
              focalX: e.clientX - rect.left,
              focalY: e.clientY - rect.top,
            });
            applyTransform(res.zoom, res.pan, true);
          } else {
            fitToViewport(true);
          }
        } else {
          lastTapRef.current = { timeMs: now, x: e.clientX, y: e.clientY };
        }
      }

      dragRef.current.active = false;
      dragRef.current.pointerId = null;
      dragRef.current.moved = false;
      dragRef.current.captured = false;
      setIsGestureActive(false);
    }
  };

  const handleDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const targetEl = e.target as HTMLElement;
    if (
      targetEl.closest('[data-mindmap-control="true"]') ||
      targetEl.closest('[data-mindmap-toggle="true"]')
    ) {
      return;
    }
    if (!viewportRef.current) return;
    if (zoomRef.current < 1.05) {
      const rect = viewportRef.current.getBoundingClientRect();
      const res = zoomAtFocalPoint({
        pan: panRef.current,
        zoom: zoomRef.current,
        nextZoom: 1.35,
        focalX: e.clientX - rect.left,
        focalY: e.clientY - rect.top,
      });
      applyTransform(res.zoom, res.pan, true);
    } else {
      fitToViewport(true);
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!isFullscreen && !e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.14 : -0.14;
    adjustZoom(delta, e.clientX, e.clientY);
  };

  const renderCanvasWorkspace = (fullscreenMode: boolean) => (
    <div
      data-no-studio-swipe="true"
      className={
        fullscreenMode
          ? 'fixed inset-0 z-[60] bg-[#f8fafc] flex flex-col'
          : 'bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs'
      }
    >
      {/* Canvas Top Control Bar */}
      <div className="px-3 sm:px-5 py-2 sm:py-3 border-b border-slate-200 bg-white flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={expandAll}
            aria-label="Komplett öffnen"
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 min-h-[40px] rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-[#0b2545] cursor-pointer whitespace-nowrap"
          >
            <GitBranch className="w-3.5 h-3.5 text-[#0d9488]" />
            <span className="sm:hidden">Alle öffnen</span>
            <span className="hidden sm:inline">Komplett öffnen</span>
          </button>
          <button
            type="button"
            onClick={collapseToBranches}
            aria-label="Nur Hauptäste"
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 min-h-[40px] rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer whitespace-nowrap"
          >
            <Minimize2 className="w-3.5 h-3.5 text-slate-500" />
            <span className="sm:hidden">Hauptäste</span>
            <span className="hidden sm:inline">Nur Hauptäste</span>
          </button>
          <span className="hidden lg:inline text-xs text-slate-500 pl-1">
            Klicke <span className="font-semibold text-[#0b2545]">&lt; / &gt;</span> zum Auf- &amp; Zuklappen
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {!fullscreenMode && (
            <div className="flex items-center p-0.5 sm:p-1 bg-slate-100 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => setViewMode('canvas')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  viewMode === 'canvas'
                    ? 'bg-white text-[#0b2545] shadow-xs'
                    : 'text-slate-600 hover:text-[#0b2545]'
                }`}
              >
                <Network className="w-3.5 h-3.5" />
                <span>Grafik</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('outline')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  viewMode === 'outline'
                    ? 'bg-white text-[#0b2545] shadow-xs'
                    : 'text-slate-600 hover:text-[#0b2545]'
                }`}
              >
                <ListTree className="w-3.5 h-3.5" />
                <span>Gliederung</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setIsFullscreen((prev) => !prev)}
            aria-label={fullscreenMode ? 'Vollbild schließen' : 'Mindmap im Vollbild öffnen'}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 min-h-[40px] rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-[#0b2545] cursor-pointer whitespace-nowrap"
          >
            {fullscreenMode ? (
              <>
                <X className="w-4 h-4" />
                <span>Schließen</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Vollbild</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Interactive Mindmap Stage */}
      {viewMode === 'canvas' || fullscreenMode ? (
        <div className="relative flex-1 flex flex-col min-h-0">
          {/* Concise Mobile Touch Instructions Bar (never obscures nodes on narrow phones) */}
          <div className="sm:hidden px-3.5 py-1.5 bg-slate-50 border-b border-slate-200/80 text-[11px] font-medium text-slate-600 flex items-center justify-between gap-2">
            <span>1 Finger: Bewegen · 2 Finger: Zoomen</span>
            <span className="text-slate-400">Doppeltipp: Zoom</span>
          </div>

          <div
            ref={viewportRef}
            data-testid="mindmap-viewport"
            data-no-studio-swipe="true"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onDoubleClick={handleDoubleClick}
            onWheel={handleWheel}
            style={{
              backgroundImage:
                'radial-gradient(circle, rgba(148, 163, 184, 0.35) 1px, transparent 1px)',
              backgroundSize: '22px 22px',
              touchAction: 'none',
            }}
            className={`relative w-full overflow-hidden select-none bg-[#f8fafc] ${
              fullscreenMode
                ? 'flex-1 min-h-[260px]'
                : 'h-[54vh] min-h-[380px] max-h-[540px] sm:h-[580px] sm:max-h-none lg:h-[670px]'
            } ${isGestureActive ? 'cursor-grabbing' : 'cursor-grab'}`}
          >
            {/* Transformed Mindmap Graph Layer */}
            <div
              data-testid="mindmap-transform-layer"
              data-zoom={zoom.toFixed(3)}
              data-pan-x={pan.x}
              data-pan-y={pan.y}
              style={{
                width: layout.canvasWidth,
                height: layout.canvasHeight,
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                transformOrigin: '0 0',
              }}
              className={`relative ${
                isGestureActive ? '' : 'transition-transform duration-150 ease-out'
              }`}
            >
              {/* Curved Bezier Connectors */}
              <svg
                width={layout.canvasWidth}
                height={layout.canvasHeight}
                className="absolute inset-0 pointer-events-none overflow-visible"
                aria-hidden="true"
              >
                {layout.edges.map((edge) => {
                  const dx = Math.max(36, (edge.x2 - edge.x1) * 0.52);
                  const pathData = `M ${edge.x1} ${edge.y1} C ${edge.x1 + dx} ${edge.y1}, ${edge.x2 - dx} ${edge.y2}, ${edge.x2} ${edge.y2}`;
                  const isHighlighted =
                    highlightedIdSet.has(edge.fromId) &&
                    highlightedIdSet.has(edge.toId);
                  return (
                    <path
                      key={edge.id}
                      d={pathData}
                      fill="none"
                      stroke={edge.stroke}
                      strokeWidth={isHighlighted ? 3 : 2}
                      strokeOpacity={isHighlighted ? 0.95 : 0.48}
                      strokeLinecap="round"
                    />
                  );
                })}
              </svg>

              {/* Positioned Interactive Nodes */}
              {layout.nodes.map((item) => {
                const { node, depth, x, y, width, height, branchId, branchIndex } = item;
                const theme = getThemeForBranch(
                  depth === 0 ? 'root' : branchId,
                  branchIndex
                );
                const isSelected = selectedNodeId === node.id;

                return (
                  <div
                    key={node.id}
                    style={{
                      left: x,
                      top: y,
                      width,
                      height,
                    }}
                    className="absolute flex items-center"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        if (suppressNextClickRef.current) return;
                        setSelectedNodeId(node.id);
                      }}
                      style={{ width, height }}
                      className={`group relative w-full h-full px-3.5 py-2 rounded-xl border text-left flex items-center justify-between gap-2 transition-all cursor-pointer shadow-xs ${
                        isSelected
                          ? `${theme.activeBg} ${theme.activeBorder} ${theme.activeText} ring-2 ring-offset-2 ring-[#0b2545]/25`
                          : `${theme.cardBg} ${theme.cardBorder} ${theme.cardText} hover:brightness-[0.98] hover:shadow-sm`
                      }`}
                    >
                      <span
                        className={`font-display leading-snug line-clamp-2 ${
                          depth === 0
                            ? 'text-[14px] font-bold'
                            : depth === 1
                            ? 'text-[13px] font-bold'
                            : 'text-[12.5px] font-semibold'
                        }`}
                      >
                        {node.title}
                      </span>

                      {item.hasChildren && (
                        <span className="w-5 shrink-0" aria-hidden="true" />
                      )}
                    </button>

                    {/* Circular expand/collapse chevron right on node edge */}
                    {item.hasChildren && (
                      <button
                        type="button"
                        data-mindmap-toggle="true"
                        onClick={(e) => toggleExpand(node.id, e)}
                        aria-label={
                          item.isExpanded
                            ? `${node.title} einklappen`
                            : `${node.title} aufklappen (${item.childCount} Unterpunkte)`
                        }
                        title={
                          item.isExpanded
                            ? 'Zweig einklappen'
                            : `${item.childCount} Unterpunkte aufklappen`
                        }
                        className={`-ml-3.5 relative z-10 w-8 h-8 sm:w-7 sm:h-7 rounded-full border flex items-center justify-center shadow-xs transition-transform hover:scale-110 cursor-pointer shrink-0 ${theme.toggleBg} ${theme.toggleBorder} ${theme.toggleText}`}
                      >
                        {item.isExpanded ? (
                          <ChevronLeft className="w-4 h-4" />
                        ) : (
                          <ChevronRight className="w-4 h-4" />
                        )}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Bottom-Right Thumb-Friendly Zoom & Fit Floating Control Bar */}
            <div
              data-mindmap-control="true"
              className="absolute bottom-3 right-3 z-20 flex items-center gap-0.5 sm:gap-1 bg-white/95 backdrop-blur-md border border-slate-200 rounded-xl p-1 shadow-md"
            >
              <button
                type="button"
                onClick={() => adjustZoom(-0.2)}
                disabled={zoom <= MIN_MINDMAP_ZOOM + 0.01}
                aria-label="Herauszoomen"
                className="w-11 h-11 sm:w-9 sm:h-9 rounded-lg hover:bg-slate-100 disabled:opacity-35 flex items-center justify-center text-slate-700 cursor-pointer disabled:cursor-not-allowed"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={toggleReadableOrFit}
                title="Zwischen 100% und Komplettansicht wechseln"
                aria-label={`Aktueller Zoom ${Math.round(zoom * 100)} Prozent, tippen für 100 Prozent`}
                className="px-2 h-11 sm:h-9 rounded-lg hover:bg-slate-100 text-xs font-mono font-semibold text-slate-700 tabular-nums min-w-[48px] text-center cursor-pointer"
              >
                {Math.round(zoom * 100)}%
              </button>
              <button
                type="button"
                onClick={() => adjustZoom(0.2)}
                disabled={zoom >= MAX_MINDMAP_ZOOM - 0.01}
                aria-label="Hineinzoomen"
                className="w-11 h-11 sm:w-9 sm:h-9 rounded-lg hover:bg-slate-100 disabled:opacity-35 flex items-center justify-center text-slate-700 cursor-pointer disabled:cursor-not-allowed"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <div className="w-px h-5 bg-slate-200 mx-0.5" aria-hidden="true" />
              <button
                type="button"
                onClick={() => focusNode(selectedNodeId)}
                aria-label="Ausgewählten Knoten zentrieren"
                title="Ausgewählten Knoten zentrieren"
                className="w-11 h-11 sm:w-9 sm:h-9 rounded-lg hover:bg-slate-100 flex items-center justify-center text-[#0d9488] cursor-pointer"
              >
                <Crosshair className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => fitToViewport(false)}
                aria-label="Mindmap einpassen"
                className="inline-flex items-center gap-1 px-2.5 h-11 sm:h-9 rounded-lg hover:bg-slate-100 text-xs font-semibold text-[#0b2545] cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Einpassen</span>
              </button>
            </div>

            {/* Subtle Desktop Drag & Zoom Hint Top-Left */}
            <div className="hidden sm:flex items-center gap-2 absolute top-3 left-3 z-10 px-3 py-1.5 rounded-lg bg-white/90 backdrop-blur-sm border border-slate-200/80 text-[11px] font-medium text-slate-600 pointer-events-none">
              <span>Ziehen zum Verschieben</span>
              <span aria-hidden="true">·</span>
              <span>Knoten anklicken für Erklärung</span>
            </div>
          </div>

          {/* Selected Node Detail Bar (scrollable & compact in mobile fullscreen so canvas stays spacious) */}
          <div
            className={`border-t border-slate-200 bg-white px-3.5 py-3 sm:px-6 sm:py-4 ${
              fullscreenMode ? 'max-h-[28vh] overflow-y-auto sm:max-h-none' : ''
            }`}
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 sm:gap-4">
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] sm:text-xs text-slate-500">
                  {selectedMatch.path.map((p, idx) => (
                    <React.Fragment key={p.id}>
                      {idx > 0 && <span aria-hidden="true">›</span>}
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedNodeId(p.id);
                          focusNode(p.id);
                        }}
                        className={`hover:text-[#0b2545] cursor-pointer ${
                          idx === selectedMatch.path.length - 1
                            ? 'font-semibold text-[#0d9488]'
                            : ''
                        }`}
                      >
                        {p.title}
                      </button>
                    </React.Fragment>
                  ))}
                </div>
                <h4 className="font-display text-[15px] sm:text-lg font-bold text-[#0b2545] leading-snug">
                  {selectedMatch.node.title}
                </h4>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed max-w-4xl">
                  <RichMathText text={selectedMatch.node.summary} />
                </p>
              </div>

              {selectedMatch.node.children && selectedMatch.node.children.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 shrink-0">
                  {selectedMatch.node.children.map((child) => (
                    <button
                      key={child.id}
                      type="button"
                      onClick={() => {
                        setExpandedIds((prev) => ({
                          ...prev,
                          [selectedMatch.node.id]: true,
                        }));
                        setSelectedNodeId(child.id);
                        requestAnimationFrame(() => focusNode(child.id));
                      }}
                      className="inline-flex items-center gap-1 px-2.5 sm:px-3 min-h-[36px] sm:min-h-[40px] rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-[#0b2545] cursor-pointer"
                    >
                      <span>{child.title}</span>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Accessible Mobile-Friendly Connected Outline Tree */
        <div className="p-4 sm:p-6 bg-[#f8fafc] space-y-4">
          <OutlineBranchNode
            node={root}
            depth={0}
            branchId="root"
            branchIndex={0}
            expandedIds={expandedIds}
            selectedNodeId={selectedNodeId}
            onSelect={setSelectedNodeId}
            onToggle={toggleExpand}
          />
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-3 sm:space-y-6">
      {/* Header + 1:1 NotebookLM Link (compact on mobile so canvas sits above the fold) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-3.5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 sm:gap-4">
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold text-[#0d9488] mb-0.5 sm:mb-1">
              <Network className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>Interaktive Mindmap · {root.children?.length || 0} Äste</span>
            </div>
            {Boolean(externalUrl) && (
              <a
                href={externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={externalLabel}
                className="sm:hidden inline-flex items-center gap-1 px-2.5 min-h-[34px] rounded-lg bg-[#0b2545] text-white text-[11px] font-semibold whitespace-nowrap shrink-0"
              >
                <span>NotebookLM</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
          <h3 className="font-display text-base sm:text-2xl font-bold text-[#0b2545] leading-snug">
            Mindmap: {root.title}
          </h3>
          <p className="hidden sm:block text-sm text-slate-600 mt-1">
            Alle {root.children?.length || 0} Themenäste mit ihren Unterpunkten auf einen Blick — am Handy mit zwei Fingern zoomen, mit einem Finger verschieben oder über{' '}
            <span className="font-semibold text-[#0b2545]">&lt; / &gt;</span> auf- und zuklappen.
          </p>
        </div>

        {Boolean(externalUrl) && (
          <a
            href={externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center justify-center gap-2 px-4 min-h-[44px] rounded-xl bg-[#0b2545] hover:bg-[#133868] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <span>{externalLabel}</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        )}
      </div>

      {/* Main Embedded Workspace */}
      {!isFullscreen && renderCanvasWorkspace(false)}

      {/* Dedicated Fullscreen Overlay */}
      {isFullscreen && renderCanvasWorkspace(true)}
    </div>
  );
}

interface OutlineBranchNodeProps {
  node: MindmapNode;
  depth: number;
  branchId: string;
  branchIndex: number;
  expandedIds: Record<string, boolean>;
  selectedNodeId: string;
  onSelect: (id: string) => void;
  onToggle: (id: string) => void;
}

function OutlineBranchNode({
  node,
  depth,
  branchId,
  branchIndex,
  expandedIds,
  selectedNodeId,
  onSelect,
  onToggle,
}: OutlineBranchNodeProps) {
  const hasChildren = Boolean(node.children && node.children.length > 0);
  const isExpanded = Boolean(expandedIds[node.id]);
  const isSelected = selectedNodeId === node.id;
  const theme = getThemeForBranch(depth === 0 ? 'root' : branchId, branchIndex);

  return (
    <div className={depth > 0 ? 'pl-4 sm:pl-6 relative' : ''}>
      {depth > 0 && (
        <span
          aria-hidden="true"
          style={{ backgroundColor: theme.stroke }}
          className="absolute left-1.5 sm:left-2.5 top-0 bottom-0 w-0.5 opacity-35 rounded-full"
        />
      )}

      <div className="flex items-stretch gap-2 mb-2.5">
        <button
          type="button"
          onClick={() => onSelect(node.id)}
          className={`flex-1 text-left rounded-xl border px-3.5 py-3 transition-colors cursor-pointer ${
            isSelected
              ? `${theme.activeBg} ${theme.activeBorder} ${theme.activeText}`
              : `${theme.cardBg} ${theme.cardBorder} ${theme.cardText}`
          }`}
        >
          <div className="font-display text-sm font-bold leading-snug">
            {node.title}
          </div>
          <div
            className={`text-xs mt-1 leading-relaxed ${
              isSelected ? 'opacity-95' : 'opacity-80'
            }`}
          >
            <RichMathText text={node.summary} />
          </div>
        </button>

        {hasChildren && (
          <button
            type="button"
            onClick={() => onToggle(node.id)}
            aria-label={isExpanded ? `${node.title} einklappen` : `${node.title} aufklappen`}
            className="w-11 min-h-[44px] rounded-xl border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-700 shrink-0 cursor-pointer"
          >
            {isExpanded ? (
              <ChevronDown className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
          </button>
        )}
      </div>

      {hasChildren && isExpanded && (
        <div className="space-y-1">
          {node.children!.map((child, idx) => (
            <OutlineBranchNode
              key={child.id}
              node={child}
              depth={depth + 1}
              branchId={depth === 0 ? child.id : branchId}
              branchIndex={depth === 0 ? idx : branchIndex}
              expandedIds={expandedIds}
              selectedNodeId={selectedNodeId}
              onSelect={onSelect}
              onToggle={onToggle}
            />
          ))}
        </div>
      )}
    </div>
  );
}
