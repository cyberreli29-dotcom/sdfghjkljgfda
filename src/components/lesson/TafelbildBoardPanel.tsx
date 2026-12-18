import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardPaste,
  Cloud,
  Eraser,
  Grid3X3,
  Highlighter,
  ImagePlus,
  Maximize2,
  Minimize2,
  MousePointer2,
  Pen,
  Plus,
  Redo2,
  Save,
  Square,
  Trash2,
  Type,
  Undo2,
  X,
} from 'lucide-react';
import type {
  MitschriftPage,
  MitschriftTemplate,
  StrokeToolId,
  SubjectId,
  TafelbildDoc,
  WorksheetEraserMode,
} from '../../types';
import type { MitschriftDraggedAsset } from '../../utils/assetDragDrop';
import {
  extractClipboardPastePayload,
  pastePayloadIntoMitschriftPage,
} from '../../utils/clipboardPaste';
import { compressImageFile, compressImageUrlToDataUrl } from '../../utils/imageCompress';
import { computeDroppedImageBox } from '../../utils/imageLayerTransform';
import { isHighlighterStrokeTool } from '../../utils/inkCanvasRenderer';
import { clampNoteTitle, createBlankMitschriftPage } from '../../utils/mitschriftStore';
import {
  deleteTafelbild,
  fetchTafelbilder,
  saveTafelbild,
} from '../../utils/tafelbildStore';
import { BLUEPRINT_LIMITS } from '../../utils/validation';
import {
  isInkStrokeTool,
  MitschriftCanvasPage,
  type MitschriftActiveTool,
  type MitschriftStylusSession,
} from '../studio/MitschriftCanvasPage';

const BOARD_COLORS = [
  { id: 'navy', label: 'Navy', hex: '#0b2545' },
  { id: 'teal', label: 'Teal', hex: '#0d9488' },
  { id: 'red', label: 'Rot', hex: '#dc2626' },
  { id: 'black', label: 'Schwarz', hex: '#111827' },
  { id: 'blue', label: 'Blau', hex: '#2563eb' },
  { id: 'amber', label: 'Amber', hex: '#d97706' },
] as const;

const BOARD_HIGHLIGHTERS = [
  { id: 'yellow', label: 'Gelb', hex: '#facc15' },
  { id: 'mint', label: 'Grün', hex: '#34d399' },
  { id: 'sky', label: 'Blau', hex: '#38bdf8' },
] as const;

const BOARD_TEMPLATES: { id: MitschriftTemplate; label: string }[] = [
  { id: 'grid', label: 'Kariert' },
  { id: 'lined', label: 'Liniert' },
  { id: 'dotted', label: 'Punkte' },
  { id: 'blank', label: 'Blanko' },
];

interface TafelbildBoardPanelProps {
  deckId: string;
  deckTitle: string;
  subject: SubjectId;
  activeSlideNumber: number;
  authorUid: string;
  authorName: string;
  isTeacherOrAdmin: boolean;
  createSignal?: number;
  isExpanded?: boolean;
  onToggleExpanded?: () => void;
  onBoardCountChange?: (count: number) => void;
}

export function TafelbildBoardPanel({
  deckId,
  deckTitle,
  subject,
  activeSlideNumber,
  authorUid,
  authorName,
  isTeacherOrAdmin,
  createSignal = 0,
  isExpanded = false,
  onToggleExpanded,
  onBoardCountChange,
}: TafelbildBoardPanelProps) {
  const [savedBoards, setSavedBoards] = useState<TafelbildDoc[]>([]);
  const [activeBoardId, setActiveBoardId] = useState<string | null>(null);
  const [boardTitle, setBoardTitle] = useState<string>(`Tafelbild · Folie ${activeSlideNumber}`);
  const [pages, setPages] = useState<MitschriftPage[]>(() => [
    createBlankMitschriftPage(1, 'grid', 'Tafel 1', 1.45),
  ]);
  const [currentPageNumber, setCurrentPageNumber] = useState<number>(1);
  const [saveState, setSaveState] = useState<'idle' | 'dirty' | 'saving' | 'website' | 'local'>('idle');
  const [loadingBoards, setLoadingBoards] = useState<boolean>(true);
  const [boardNotice, setBoardNotice] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  // Canvas tool state
  const [activeTool, setActiveTool] = useState<MitschriftActiveTool>('pen');
  const [lastInkTool, setLastInkTool] = useState<StrokeToolId>('pen');
  const [eraserMode, setEraserMode] = useState<WorksheetEraserMode>('spot');
  const [penColor, setPenColor] = useState<string>(BOARD_COLORS[0].hex);
  const [highlighterColor, setHighlighterColor] = useState<string>(BOARD_HIGHLIGHTERS[0].hex);
  const [penWidthRatio, setPenWidthRatio] = useState<number>(0.0036);
  const [stylusOnlyMode, setStylusOnlyMode] = useState<boolean>(false);
  const [selectedImageId, setSelectedImageId] = useState<string | null>(null);
  const [canvasWidthPx, setCanvasWidthPx] = useState<number>(520);

  const undoStackRef = useRef<MitschriftPage[][]>([]);
  const redoStackRef = useRef<MitschriftPage[][]>([]);
  const [historyTick, setHistoryTick] = useState(0);

  const stageViewportRef = useRef<HTMLDivElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const lastHandledCreateSignalRef = useRef<number>(createSignal);
  const saveTimerRef = useRef<number | null>(null);

  const latestTitleRef = useRef(boardTitle);
  latestTitleRef.current = boardTitle;
  const latestPagesRef = useRef(pages);
  latestPagesRef.current = pages;
  const activeBoardIdRef = useRef(activeBoardId);
  activeBoardIdRef.current = activeBoardId;
  const currentPageNumRef = useRef(currentPageNumber);
  currentPageNumRef.current = currentPageNumber;
  const activeSlideNumRef = useRef(activeSlideNumber);
  activeSlideNumRef.current = activeSlideNumber;

  const stylusSessionRef = useRef<MitschriftStylusSession>({
    activePenPointerId: null,
    lastPenActivityMs: -9999,
    isLiveZooming: false,
    isTwoFingerGesture: false,
    cancelActiveTouchStroke: null,
    stopInertia: null,
  });

  // Measure available width so MitschriftCanvasPage scales crisply at every size
  useEffect(() => {
    const el = stageViewportRef.current;
    if (!el) return;
    const updateWidth = () => {
      const next = Math.max(290, Math.floor(el.clientWidth - 12));
      setCanvasWidthPx(next);
    };
    updateWidth();
    if (typeof ResizeObserver === 'undefined') return;
    const obs = new ResizeObserver(updateWidth);
    obs.observe(el);
    return () => obs.disconnect();
  }, [isExpanded]);

  const loadBoardIntoEditor = useCallback((doc: TafelbildDoc) => {
    setActiveBoardId(doc.id);
    setBoardTitle(doc.title);
    const nextPages =
      doc.pages.length > 0
        ? doc.pages
        : [createBlankMitschriftPage(1, 'grid', 'Tafel 1', 1.45)];
    setPages(nextPages);
    setCurrentPageNumber(nextPages[0].pageNumber);
    undoStackRef.current = [];
    redoStackRef.current = [];
    setHistoryTick((t) => t + 1);
    setSelectedImageId(null);
    setSaveState('website');
  }, []);

  // Notify parent of board count changes cleanly after render commits
  useEffect(() => {
    onBoardCountChange?.(savedBoards.length);
  }, [savedBoards.length, onBoardCountChange]);

  // Load saved Tafelbilder whenever deckId changes
  useEffect(() => {
    let cancelled = false;
    setLoadingBoards(true);
    setBoardNotice(null);
    undoStackRef.current = [];
    redoStackRef.current = [];
    setSelectedImageId(null);

    void (async () => {
      const items = await fetchTafelbilder(deckId);
      if (cancelled) return;
      setSavedBoards(items);
      if (items.length > 0) {
        loadBoardIntoEditor(items[0]);
      } else {
        setActiveBoardId(null);
        setBoardTitle(`Tafelbild · Folie ${activeSlideNumRef.current}`);
        setPages([createBlankMitschriftPage(1, 'grid', 'Tafel 1', 1.45)]);
        setCurrentPageNumber(1);
        setSaveState('idle');
      }
      setLoadingBoards(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [deckId, loadBoardIntoEditor]);

  const pushHistorySnapshot = useCallback((snapshot: MitschriftPage[]) => {
    undoStackRef.current = [...undoStackRef.current.slice(-24), snapshot];
    redoStackRef.current = [];
    setHistoryTick((t) => t + 1);
  }, []);

  const persistCurrentBoard = useCallback(
    async (explicitTitle?: string, explicitPages?: MitschriftPage[], explicitId?: string | null) => {
      const titleToSave = clampNoteTitle(
        explicitTitle ?? latestTitleRef.current,
        `Tafelbild · Folie ${activeSlideNumRef.current}`
      );
      const pagesToSave = explicitPages ?? latestPagesRef.current;
      const targetId = explicitId === undefined ? activeBoardIdRef.current : explicitId;

      setSaveState('saving');
      try {
        const res = await saveTafelbild({
          id: targetId || undefined,
          deckId,
          deckTitle,
          subject,
          slideNumber: activeSlideNumRef.current,
          title: titleToSave,
          authorUid,
          authorName,
          isTeacherCreated: isTeacherOrAdmin,
          pages: pagesToSave,
        });
        setActiveBoardId(res.doc.id);
        setSavedBoards((prev) => {
          const rest = prev.filter((item) => item.id !== res.doc.id);
          return [res.doc, ...rest];
        });
        setSaveState(res.persistedOnWebsite ? 'website' : 'local');
      } catch (err) {
        setSaveState('local');
        setBoardNotice({
          kind: 'err',
          text: err instanceof Error ? err.message : 'Speichern fehlgeschlagen.',
        });
      }
    },
    [
      deckId,
      deckTitle,
      subject,
      authorUid,
      authorName,
      isTeacherOrAdmin,
    ]
  );

  // Debounced auto-save after drawing, typing, or pasting
  useEffect(() => {
    if (saveState !== 'dirty') return;
    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
    }
    saveTimerRef.current = window.setTimeout(() => {
      void persistCurrentBoard();
    }, 850);
    return () => {
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
      }
    };
  }, [saveState, persistCurrentBoard]);

  const handleCreateNewBoard = useCallback(() => {
    const slideNum = activeSlideNumRef.current;
    const countOnDeck = savedBoards.length + 1;
    const freshTitle = `Tafelbild ${countOnDeck} · Folie ${slideNum}`;
    const freshPages = [createBlankMitschriftPage(1, 'grid', 'Tafel 1', 1.45)];
    setActiveBoardId(null);
    setBoardTitle(freshTitle);
    setPages(freshPages);
    setCurrentPageNumber(1);
    undoStackRef.current = [];
    redoStackRef.current = [];
    setHistoryTick((t) => t + 1);
    setSelectedImageId(null);
    setBoardNotice({
      kind: 'ok',
      text: `Neues Tafelbild zu Folie ${slideNum} erstellt.`,
    });
    void persistCurrentBoard(freshTitle, freshPages, null);
  }, [savedBoards.length, persistCurrentBoard]);

  // Respond to side "+" button trigger from UnterrichtView
  useEffect(() => {
    if (createSignal > lastHandledCreateSignalRef.current) {
      lastHandledCreateSignalRef.current = createSignal;
      handleCreateNewBoard();
    }
  }, [createSignal, handleCreateNewBoard]);

  const handleDeleteBoard = async (id: string) => {
    try {
      await deleteTafelbild(id);
      const remaining = savedBoards.filter((b) => b.id !== id);
      setSavedBoards(remaining);
      if (activeBoardId === id) {
        if (remaining.length > 0) {
          loadBoardIntoEditor(remaining[0]);
        } else {
          setActiveBoardId(null);
          setBoardTitle(`Tafelbild · Folie ${activeSlideNumber}`);
          setPages([createBlankMitschriftPage(1, 'grid', 'Tafel 1', 1.45)]);
          setCurrentPageNumber(1);
          setSaveState('idle');
        }
      }
    } catch (err) {
      setBoardNotice({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Tafelbild konnte nicht gelöscht werden.',
      });
    }
  };

  const handleChangePage = useCallback(
    (pageNumber: number, updater: (prev: MitschriftPage) => MitschriftPage) => {
      setPages((prevPages) => {
        let mutated = false;
        const nextPages = prevPages.map((p) => {
          if (p.pageNumber !== pageNumber) return p;
          const updated = updater(p);
          if (updated !== p) mutated = true;
          return updated;
        });
        if (!mutated) return prevPages;
        pushHistorySnapshot(prevPages);
        setSaveState('dirty');
        return nextPages;
      });
    },
    [pushHistorySnapshot]
  );

  const handleUndo = useCallback(() => {
    if (undoStackRef.current.length === 0) return;
    const prev = undoStackRef.current[undoStackRef.current.length - 1];
    undoStackRef.current = undoStackRef.current.slice(0, -1);
    redoStackRef.current = [...redoStackRef.current.slice(-24), latestPagesRef.current];
    setPages(prev);
    setSaveState('dirty');
    setHistoryTick((t) => t + 1);
  }, []);

  const handleRedo = useCallback(() => {
    if (redoStackRef.current.length === 0) return;
    const next = redoStackRef.current[redoStackRef.current.length - 1];
    redoStackRef.current = redoStackRef.current.slice(0, -1);
    undoStackRef.current = [...undoStackRef.current.slice(-24), latestPagesRef.current];
    setPages(next);
    setSaveState('dirty');
    setHistoryTick((t) => t + 1);
  }, []);

  // Global Ctrl+V / Cmd+V handler for pasting images & text directly onto the Tafelbild
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const payload = extractClipboardPastePayload(e.clipboardData);
      if (!payload) return;

      const activeEl = document.activeElement as HTMLElement | null;
      const isTextInputFocused =
        Boolean(activeEl) &&
        (activeEl!.tagName === 'INPUT' ||
          activeEl!.tagName === 'TEXTAREA' ||
          activeEl!.tagName === 'SELECT' ||
          activeEl!.isContentEditable);

      // Text inputs need native text paste; image pastes always target the Tafelbild canvas!
      if (payload.kind === 'text' && isTextInputFocused) {
        return;
      }

      e.preventDefault();
      const targetPageNum = currentPageNumRef.current;
      const targetPage =
        latestPagesRef.current.find((p) => p.pageNumber === targetPageNum) ||
        latestPagesRef.current[0];
      if (!targetPage) return;

      void pastePayloadIntoMitschriftPage({
        payload,
        page: targetPage,
        penColor,
      })
        .then((inserted) => {
          if (inserted.imageLayer) {
            const img = inserted.imageLayer;
            handleChangePage(targetPage.pageNumber, (prev) => ({
              ...prev,
              images: [...prev.images, img],
            }));
            setSelectedImageId(img.id);
            setActiveTool('select');
            setBoardNotice({ kind: 'ok', text: 'Bild per Strg+V aufs Tafelbild eingefügt.' });
          } else if (inserted.textBox) {
            const tb = inserted.textBox;
            handleChangePage(targetPage.pageNumber, (prev) => ({
              ...prev,
              textBoxes: [...prev.textBoxes, tb],
            }));
            setBoardNotice({ kind: 'ok', text: 'Text per Strg+V aufs Tafelbild eingefügt.' });
          }
        })
        .catch((err) => {
          setBoardNotice({
            kind: 'err',
            text: err instanceof Error ? err.message : 'Einfügen per Strg+V fehlgeschlagen.',
          });
        });
    };

    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [handleChangePage, penColor]);

  // Delete selected image with Delete/Backspace when canvas active
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!selectedImageId) return;
      const activeEl = document.activeElement as HTMLElement | null;
      if (
        activeEl &&
        (activeEl.tagName === 'INPUT' ||
          activeEl.tagName === 'TEXTAREA' ||
          activeEl.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        const removeId = selectedImageId;
        handleChangePage(currentPageNumRef.current, (prev) => ({
          ...prev,
          images: prev.images.filter((im) => im.id !== removeId),
        }));
        setSelectedImageId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedImageId, handleChangePage]);

  const handleImageFileSelected = async (file: File | undefined) => {
    if (!file) return;
    const targetPage =
      pages.find((p) => p.pageNumber === currentPageNumber) || pages[0];
    if (!targetPage) return;
    if (targetPage.images.length >= BLUEPRINT_LIMITS.NOTE_IMAGES_MAX) {
      setBoardNotice({
        kind: 'err',
        text: `Maximal ${BLUEPRINT_LIMITS.NOTE_IMAGES_MAX} Bilder pro Seite möglich.`,
      });
      return;
    }
    try {
      const dataUrl = await compressImageFile(file, BLUEPRINT_LIMITS.NOTE_IMAGE_MAX_CHARS);
      const box = computeDroppedImageBox(
        null,
        null,
        1.35,
        targetPage.images.length,
        targetPage.aspectRatio
      );
      const newImg = {
        id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        ...box,
        dataUrl,
      };
      handleChangePage(targetPage.pageNumber, (prev) => ({
        ...prev,
        images: [...prev.images, newImg],
      }));
      setSelectedImageId(newImg.id);
      setActiveTool('select');
      setBoardNotice({ kind: 'ok', text: 'Bild aufs Tafelbild eingefügt.' });
    } catch (err) {
      setBoardNotice({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Bild konnte nicht geladen werden.',
      });
    }
  };

  const handleDropAssetOnPage = async (
    pageNumber: number,
    asset: MitschriftDraggedAsset,
    normX: number,
    normY: number
  ) => {
    if (!asset.imageUrl) return;
    const targetPage = pages.find((p) => p.pageNumber === pageNumber);
    if (!targetPage || targetPage.images.length >= BLUEPRINT_LIMITS.NOTE_IMAGES_MAX) return;
    try {
      const prepared = await compressImageUrlToDataUrl(
        asset.imageUrl,
        BLUEPRINT_LIMITS.NOTE_IMAGE_MAX_CHARS
      );
      const box = computeDroppedImageBox(
        normX,
        normY,
        prepared.aspectRatio,
        targetPage.images.length,
        targetPage.aspectRatio
      );
      const newImg = {
        id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        ...box,
        dataUrl: prepared.dataUrl,
      };
      handleChangePage(pageNumber, (prev) => ({
        ...prev,
        images: [...prev.images, newImg],
      }));
      setSelectedImageId(newImg.id);
      setActiveTool('select');
    } catch {
      // Ignore unfetchable external URL
    }
  };

  const handleAddBoardPage = () => {
    if (pages.length >= BLUEPRINT_LIMITS.NOTE_PAGES_MAX) return;
    const nextNum = pages.length + 1;
    const currentTemplate = activePageObj?.template || 'grid';
    const nextPage = createBlankMitschriftPage(
      nextNum,
      currentTemplate,
      `Tafel ${nextNum}`,
      1.45
    );
    setPages((prev) => {
      pushHistorySnapshot(prev);
      return [...prev, nextPage];
    });
    setCurrentPageNumber(nextNum);
    setSaveState('dirty');
  };

  const handleDeleteBoardPage = (pageNum: number) => {
    if (pages.length <= 1) return;
    setPages((prev) => {
      pushHistorySnapshot(prev);
      const next = prev
        .filter((p) => p.pageNumber !== pageNum)
        .map((p, idx) => ({ ...p, pageNumber: idx + 1 }));
      setCurrentPageNumber(next[0].pageNumber);
      setSaveState('dirty');
      return next;
    });
  };

  const activePageObj =
    pages.find((p) => p.pageNumber === currentPageNumber) || pages[0];
  const canUndo = undoStackRef.current.length > 0 && historyTick >= 0;
  const canRedo = redoStackRef.current.length > 0 && historyTick >= 0;
  const useMarkerColors =
    activeTool === 'highlighter' ||
    (isInkStrokeTool(activeTool) && isHighlighterStrokeTool(activeTool));

  return (
    <section
      aria-label="Digitales Tafelbild"
      data-testid="tafelbild-board-panel"
      className="bg-white border border-[#d8e6df] rounded-2xl shadow-xs overflow-hidden flex flex-col"
    >
      {/* Top Tafelbild Header & "+ Neues Tafelbild" CTA */}
      <div className="bg-[#0b2545] text-white px-4 py-3 flex items-center justify-between gap-2 flex-wrap">
        <div className="min-w-0 flex items-center gap-2.5">
          <div className="min-w-0">
            <div className="text-[11px] font-bold uppercase tracking-wider text-teal-300">
              Tafelbild · Smartboard, Tablet &amp; PC
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="font-mono text-xs font-semibold text-white/90 tabular-nums">
                {savedBoards.length > 0
                  ? `${savedBoards.length} gespeicherte ${
                      savedBoards.length === 1 ? 'Tafel' : 'Tafeln'
                    }`
                  : 'Entwurf bereit'}
              </span>
              <span className="text-white/30">·</span>
              <span
                data-testid="tafelbild-save-status"
                className="inline-flex items-center gap-1 text-xs font-medium text-teal-200 whitespace-nowrap"
              >
                {saveState === 'saving' ? (
                  <span>Speichert…</span>
                ) : saveState === 'website' ? (
                  <>
                    <Cloud className="w-3.5 h-3.5 text-emerald-300" />
                    <span>Auf Website gespeichert</span>
                  </>
                ) : saveState === 'local' ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-amber-300" />
                    <span>Lokal gespeichert</span>
                  </>
                ) : saveState === 'dirty' ? (
                  <span>Ungespeicherte Änderung…</span>
                ) : (
                  <span>Bereit</span>
                )}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onToggleExpanded && (
            <button
              type="button"
              onClick={onToggleExpanded}
              title={isExpanded ? 'Geteilte Ansicht' : 'Große Tafel-Ansicht'}
              className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              {isExpanded ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Teilen</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Große Tafel</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            data-testid="create-tafelbild-btn"
            onClick={handleCreateNewBoard}
            className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3.5 rounded-xl bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs font-bold shadow-xs cursor-pointer whitespace-nowrap transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Neues Tafelbild</span>
          </button>
        </div>
      </div>

      {/* Saved Boards Switcher Strip */}
      {savedBoards.length > 0 && (
        <div
          data-testid="tafelbild-saved-list"
          className="px-3.5 py-2 bg-[#f8fbfa] border-b border-[#d8e6df] flex items-center gap-1.5 overflow-x-auto"
        >
          {savedBoards.map((board) => {
            const active = board.id === activeBoardId;
            return (
              <div
                key={board.id}
                className={`inline-flex items-center rounded-xl border text-xs transition-colors shrink-0 ${
                  active
                    ? 'bg-[#0b2545] text-white border-[#0b2545]'
                    : 'bg-white text-[#0b2545] border-[#d8e6df] hover:border-[#0d9488]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => loadBoardIntoEditor(board)}
                  className="px-3 py-1.5 font-semibold cursor-pointer whitespace-nowrap max-w-[190px] truncate"
                >
                  {board.title}
                </button>
                {(isTeacherOrAdmin || board.authorUid === authorUid) && (
                  <button
                    type="button"
                    aria-label={`${board.title} löschen`}
                    onClick={() => void handleDeleteBoard(board.id)}
                    className={`pr-2 pl-0.5 py-1.5 cursor-pointer ${
                      active
                        ? 'text-white/70 hover:text-rose-300'
                        : 'text-slate-400 hover:text-rose-600'
                    }`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Title, Page & Template Bar */}
      <div className="px-3.5 py-2.5 border-b border-slate-200 bg-white flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-1 min-w-[180px]">
          <input
            type="text"
            aria-label="Titel des Tafelbilds"
            data-testid="tafelbild-title-input"
            value={boardTitle}
            maxLength={BLUEPRINT_LIMITS.NOTE_TITLE_MAX}
            onChange={(e) => {
              setBoardTitle(e.target.value);
              setSaveState('dirty');
            }}
            className="w-full min-h-[38px] px-3 rounded-xl border border-[#d8e6df] bg-[#f8fbfa] focus:bg-white focus:border-[#0d9488] focus:outline-none text-sm font-display font-bold text-[#0b2545]"
          />
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <div className="inline-flex items-center rounded-xl border border-[#d8e6df] bg-[#f8fbfa] p-0.5">
            {pages.map((p) => (
              <button
                key={p.pageNumber}
                type="button"
                onClick={() => setCurrentPageNumber(p.pageNumber)}
                className={`min-h-[32px] px-2.5 rounded-lg text-xs font-mono font-bold cursor-pointer ${
                  currentPageNumber === p.pageNumber
                    ? 'bg-[#0b2545] text-white'
                    : 'text-slate-600 hover:text-[#0b2545]'
                }`}
              >
                {p.pageNumber}
              </button>
            ))}
            <button
              type="button"
              onClick={handleAddBoardPage}
              title="Weitere Tafel-Seite hinzufügen"
              aria-label="Weitere Tafel-Seite hinzufügen"
              className="min-h-[32px] px-2 rounded-lg text-[#0d9488] hover:bg-emerald-50 cursor-pointer flex items-center"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            title="Tafel-Hintergrund wechseln"
            onClick={() => {
              const cur = activePageObj?.template || 'grid';
              const idx = BOARD_TEMPLATES.findIndex((t) => t.id === cur);
              const nextTemplate = BOARD_TEMPLATES[(idx + 1) % BOARD_TEMPLATES.length].id;
              handleChangePage(activePageObj.pageNumber, (prev) => ({
                ...prev,
                template: nextTemplate,
              }));
            }}
            className="inline-flex items-center gap-1 min-h-[36px] px-2.5 rounded-xl border border-[#d8e6df] bg-white hover:border-[#0d9488] text-xs font-semibold text-[#0b2545] cursor-pointer whitespace-nowrap"
          >
            <Grid3X3 className="w-3.5 h-3.5 text-[#0d9488]" />
            <span>
              {BOARD_TEMPLATES.find((t) => t.id === activePageObj?.template)?.label ||
                'Kariert'}
            </span>
          </button>

          <button
            type="button"
            data-testid="tafelbild-save-btn"
            onClick={() => void persistCurrentBoard()}
            disabled={saveState === 'saving'}
            className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-xl bg-[#0b2545] hover:bg-[#133868] text-white text-xs font-bold cursor-pointer whitespace-nowrap disabled:opacity-60"
          >
            <Save className="w-3.5 h-3.5 text-teal-300" />
            <span>Speichern</span>
          </button>
        </div>
      </div>

      {/* Tactile Mitschrift / Smartboard Tool Bar */}
      <div className="px-3.5 py-2 bg-[#f4f7f6] border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1">
          {[
            { id: 'pen' as const, label: 'Stift', icon: Pen },
            { id: 'highlighter' as const, label: 'Marker', icon: Highlighter },
            { id: 'text' as const, label: 'Text', icon: Type },
            { id: 'arrow' as const, label: 'Pfeil', icon: ArrowRight },
            { id: 'rect' as const, label: 'Box', icon: Square },
            { id: 'eraser' as const, label: 'Radierer', icon: Eraser },
            { id: 'select' as const, label: 'Auswahl', icon: MousePointer2 },
          ].map((tool) => {
            const Icon = tool.icon;
            const active = activeTool === tool.id;
            return (
              <button
                key={tool.id}
                type="button"
                data-testid={`tafel-tool-${tool.id}`}
                aria-pressed={active}
                title={tool.label}
                onClick={() => {
                  setActiveTool(tool.id);
                  if (isInkStrokeTool(tool.id)) setLastInkTool(tool.id);
                  if (tool.id !== 'select') setSelectedImageId(null);
                }}
                className={`inline-flex items-center gap-1 min-h-[36px] px-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#0b2545] text-white shadow-xs'
                    : 'bg-white border border-slate-200 text-[#0b2545] hover:border-[#0d9488]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{tool.label}</span>
              </button>
            );
          })}

          {activeTool === 'eraser' && (
            <button
              type="button"
              onClick={() => setEraserMode((m) => (m === 'spot' ? 'stroke' : 'spot'))}
              className="min-h-[36px] px-2.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-800 text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              {eraserMode === 'spot' ? 'Stelle' : 'Strich'}
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* Colors */}
          <div className="flex items-center gap-1 px-1.5 py-1 rounded-xl bg-white border border-slate-200">
            {(useMarkerColors ? BOARD_HIGHLIGHTERS : BOARD_COLORS).map((c) => {
              const selected = (useMarkerColors ? highlighterColor : penColor) === c.hex;
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-label={`Farbe ${c.label}`}
                  onClick={() =>
                    useMarkerColors ? setHighlighterColor(c.hex) : setPenColor(c.hex)
                  }
                  className={`w-6 h-6 rounded-full flex items-center justify-center border-2 cursor-pointer transition-transform ${
                    selected ? 'border-[#0b2545] scale-110' : 'border-transparent hover:scale-105'
                  }`}
                >
                  <span
                    style={{ backgroundColor: c.hex }}
                    className="w-4 h-4 rounded-full block"
                  />
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setStylusOnlyMode((v) => !v)}
            aria-pressed={stylusOnlyMode}
            title="Zwischen Finger+Stift oder reinem Tablet-Stift wechseln"
            className={`min-h-[36px] px-2.5 rounded-xl border text-xs font-bold cursor-pointer whitespace-nowrap ${
              stylusOnlyMode
                ? 'bg-[#0b2545] text-teal-300 border-[#0b2545]'
                : 'bg-white text-slate-700 border-slate-200 hover:border-[#0d9488]'
            }`}
          >
            {stylusOnlyMode ? 'Nur Stift' : 'Stift & Maus'}
          </button>

          <button
            type="button"
            onClick={() => imageInputRef.current?.click()}
            title="Bild hochladen"
            className="inline-flex items-center gap-1 min-h-[36px] px-2.5 rounded-xl border border-slate-200 bg-white hover:border-[#0d9488] text-xs font-semibold text-[#0b2545] cursor-pointer whitespace-nowrap"
          >
            <ImagePlus className="w-3.5 h-3.5 text-[#0d9488]" />
            <span>+ Bild</span>
          </button>
          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              void handleImageFileSelected(file);
              e.target.value = '';
            }}
          />

          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Rückgängig"
              disabled={!canUndo}
              onClick={handleUndo}
              className="w-9 h-9 rounded-xl bg-white border border-slate-200 hover:border-[#0d9488] disabled:opacity-35 flex items-center justify-center text-[#0b2545] cursor-pointer"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Wiederholen"
              disabled={!canRedo}
              onClick={handleRedo}
              className="w-9 h-9 rounded-xl bg-white border border-slate-200 hover:border-[#0d9488] disabled:opacity-35 flex items-center justify-center text-[#0b2545] cursor-pointer"
            >
              <Redo2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Paste & Status Hint Bar */}
      <div className="px-3.5 py-2 bg-[#f8fbfa] border-b border-slate-100 flex items-center justify-between gap-2 flex-wrap text-xs">
        <div className="flex items-center gap-2 text-slate-600 min-w-0">
          <ClipboardPaste className="w-3.5 h-3.5 text-[#0d9488] shrink-0" />
          <span>
            <kbd className="px-1.5 py-0.5 rounded bg-white border border-slate-200 font-mono text-[11px] font-bold text-[#0b2545]">
              Strg+V
            </kbd>{' '}
            fügt Bilder oder Text direkt ein
          </span>
        </div>

        {boardNotice && (
          <div
            role="status"
            data-testid="tafelbild-notice"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-semibold shrink-0 ${
              boardNotice.kind === 'ok'
                ? 'bg-emerald-50 text-[#0f766e] border border-emerald-200'
                : 'bg-rose-50 text-rose-700 border border-rose-200'
            }`}
          >
            {boardNotice.kind === 'ok' && <Check className="w-3.5 h-3.5" />}
            <span>{boardNotice.text}</span>
            <button
              type="button"
              onClick={() => setBoardNotice(null)}
              aria-label="Hinweis schließen"
              className="ml-1 opacity-70 hover:opacity-100 cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}
      </div>

      {/* Mitschrift Canvas Board Stage */}
      <div
        ref={stageViewportRef}
        data-testid="tafelbild-canvas-stage"
        className={`p-2 sm:p-3 bg-[#f4f7f6] overflow-y-auto ${
          isExpanded ? 'max-h-[620px]' : 'max-h-[450px]'
        }`}
      >
        {loadingBoards ? (
          <div className="aspect-[1.45/1] bg-white rounded-2xl border border-[#d8e6df] flex items-center justify-center text-sm font-medium text-slate-500">
            Gespeicherte Tafelbilder werden geladen…
          </div>
        ) : (
          <div
            style={{ width: `${canvasWidthPx}px` }}
            className="mx-auto"
          >
            <MitschriftCanvasPage
              page={activePageObj}
              totalPages={pages.length}
              readOnly={false}
              activeTool={activeTool}
              lastInkTool={lastInkTool}
              eraserMode={eraserMode}
              eraserRadius={0.024}
              penColor={penColor}
              highlighterColor={highlighterColor}
              penWidthRatio={penWidthRatio}
              stylusOnlyMode={stylusOnlyMode}
              zoomPercent={100}
              selectedImageId={selectedImageId}
              stylusSessionRef={stylusSessionRef}
              onPageInteract={setCurrentPageNumber}
              onSelectImage={setSelectedImageId}
              onActivateSelectTool={() => setActiveTool('select')}
              onReturnToPen={() => setActiveTool(lastInkTool)}
              onDropAssetOnPage={(pageNum, asset, nx, ny) =>
                void handleDropAssetOnPage(pageNum, asset, nx, ny)
              }
              onChangePage={handleChangePage}
              onDeletePage={pages.length > 1 ? handleDeleteBoardPage : undefined}
            />
          </div>
        )}
      </div>

      {/* Subtle Width Slider Footer */}
      <div className="px-3.5 py-2 bg-white border-t border-slate-100 flex items-center justify-between gap-3 text-[11px] text-slate-500">
        <span>
          Folie {activeSlideNumber} verknüpft · Seite {activePageObj.pageNumber} / {pages.length}
        </span>
        <label className="inline-flex items-center gap-2 font-semibold text-slate-600">
          <span>Strichstärke</span>
          <input
            type="range"
            min={0.0018}
            max={0.009}
            step={0.0006}
            value={penWidthRatio}
            onChange={(e) => setPenWidthRatio(Number(e.target.value))}
            className="w-20 accent-[#0d9488] cursor-pointer"
          />
        </label>
      </div>
    </section>
  );
}
