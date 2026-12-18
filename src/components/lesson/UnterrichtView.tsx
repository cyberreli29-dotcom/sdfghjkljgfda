import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  HelpCircle,
  Loader2,
  Maximize2,
  Minimize2,
  PenTool,
  Plus,
  Presentation,
  Trophy,
} from 'lucide-react';
import { SUBJECT_MAP } from '../../constants/subjects';
import type {
  LessonSlideQuestion,
  PracticeTestVariant,
  SubjectId,
  TeacherSubjectId,
  TestItem,
} from '../../types';
import type { AdminMaterialItem } from '../../utils/adminMaterialsStore';
import {
  buildAllSlideQuestionsMap,
} from '../../utils/lessonSlideQuestions';
import {
  parsePptxPresentation,
  renderParsedPptxSlidesToDataUrls,
} from '../../utils/pptxImporter';
import {
  fetchCustomSlideQuestions,
  saveCustomSlideQuestions,
} from '../../utils/tafelbildStore';
import {
  canPreviewPowerPointMaterial,
  isPowerPointMaterial,
} from '../../utils/teacherSubjects';
import {
  resolveUnitPowerPointSlides,
  type ResolvedPowerPointSlide,
} from '../../utils/unitSlides';
import { SlideStageContent } from '../studio/PowerPointModule';
import { LiveQuizPanel } from './LiveQuizPanel';
import { SlideQuestionsPanel } from './SlideQuestionsPanel';
import { TafelbildBoardPanel } from './TafelbildBoardPanel';

export interface UnterrichtDeckDescriptor {
  deckId: string;
  title: string;
  subject: SubjectId;
  subjectLabel: string;
  sourceKind: 'unit' | 'pptx';
  test?: TestItem;
  material?: AdminMaterialItem;
  staticSlides: ResolvedPowerPointSlide[];
  practiceTests?: PracticeTestVariant[];
}

interface UnterrichtViewProps {
  tests: TestItem[];
  sharedMaterials: AdminMaterialItem[];
  initialDeckId?: string | null;
  isTeacherOrAdmin: boolean;
  authorUid: string;
  authorName: string;
  ownedTeacherSubjects?: TeacherSubjectId[];
  onOpenTestsView?: () => void;
}

export function UnterrichtView({
  tests,
  sharedMaterials,
  initialDeckId,
  isTeacherOrAdmin,
  authorUid,
  authorName,
  onOpenTestsView,
}: UnterrichtViewProps) {
  // Build catalog of all curated units with slides PLUS uploaded teacher .pptx decks
  const availableDecks = useMemo<UnterrichtDeckDescriptor[]>(() => {
    const unitDecks: UnterrichtDeckDescriptor[] = [];
    for (const test of tests) {
      const resolved = resolveUnitPowerPointSlides(test);
      if (resolved.length === 0) continue;
      unitDecks.push({
        deckId: test.id,
        title: test.title,
        subject: test.subject,
        subjectLabel: SUBJECT_MAP[test.subject]?.label || test.subject,
        sourceKind: 'unit',
        test,
        staticSlides: resolved,
        practiceTests: test.unit?.practiceTests || [],
      });
    }

    const pptxDecks: UnterrichtDeckDescriptor[] = [];
    for (const mat of sharedMaterials) {
      if (!isPowerPointMaterial(mat) || !canPreviewPowerPointMaterial(mat)) continue;
      const safeSubject: SubjectId = mat.subject || 'anatomie';
      pptxDecks.push({
        deckId: `pptx_${mat.id}`,
        title: mat.title,
        subject: safeSubject,
        subjectLabel: SUBJECT_MAP[safeSubject]?.label || safeSubject,
        sourceKind: 'pptx',
        material: mat,
        staticSlides: [],
        practiceTests: [],
      });
    }

    return [...unitDecks, ...pptxDecks];
  }, [tests, sharedMaterials]);

  const [selectedDeckId, setSelectedDeckId] = useState<string>(() => {
    if (initialDeckId && availableDecks.some((d) => d.deckId === initialDeckId)) {
      return initialDeckId;
    }
    return availableDecks[0]?.deckId || '';
  });

  useEffect(() => {
    if (initialDeckId && availableDecks.some((d) => d.deckId === initialDeckId)) {
      setSelectedDeckId(initialDeckId);
    } else if (!availableDecks.some((d) => d.deckId === selectedDeckId)) {
      setSelectedDeckId(availableDecks[0]?.deckId || '');
    }
  }, [initialDeckId, availableDecks, selectedDeckId]);

  const activeDeck = useMemo(
    () =>
      availableDecks.find((d) => d.deckId === selectedDeckId) ||
      availableDecks[0] ||
      null,
    [availableDecks, selectedDeckId]
  );

  // Dynamically parse uploaded .pptx slides when a teacher/uploaded pptx deck is chosen
  const [pptxSlides, setPptxSlides] = useState<ResolvedPowerPointSlide[]>([]);
  const [pptxLoading, setPptxLoading] = useState(false);
  const [pptxError, setPptxError] = useState<string | null>(null);

  useEffect(() => {
    if (!activeDeck || activeDeck.sourceKind !== 'pptx' || !activeDeck.material?.url) {
      setPptxSlides([]);
      setPptxLoading(false);
      setPptxError(null);
      return;
    }

    let cancelled = false;
    setPptxLoading(true);
    setPptxError(null);
    setPptxSlides([]);

    void (async () => {
      try {
        const res = await fetch(activeDeck.material!.url!, { cache: 'no-store' });
        if (!res.ok) {
          throw new Error(`PowerPoint konnte nicht geladen werden (HTTP ${res.status}).`);
        }
        const buf = await res.arrayBuffer();
        if (cancelled) return;
        const parsed = await parsePptxPresentation(buf);
        const rendered = await renderParsedPptxSlidesToDataUrls(parsed);
        if (cancelled) return;

        const mapped: ResolvedPowerPointSlide[] = rendered.map((r, idx) => {
          const raw = parsed.slides[idx];
          const extractedLines = raw
            ? raw.textBlocks
                .flatMap((tb) => tb.lines)
                .map((l) => l.trim())
                .filter((l) => l.length > 2 && l !== r.title)
                .slice(0, 6)
            : [];
          return {
            id: `${activeDeck.deckId}-slide-${r.slideNumber}`,
            slideNumber: r.slideNumber,
            title: r.title || `Folie ${r.slideNumber}`,
            subtitle: activeDeck.title,
            bullets: extractedLines,
            imageUrl: r.backgroundDataUrl,
            kind: 'image',
          };
        });
        setPptxSlides(mapped);
      } catch (err) {
        if (!cancelled) {
          setPptxError(
            err instanceof Error
              ? err.message
              : 'PowerPoint-Folien konnten nicht im Unterricht geladen werden.'
          );
        }
      } finally {
        if (!cancelled) setPptxLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [activeDeck]);

  const slides = useMemo<ResolvedPowerPointSlide[]>(() => {
    if (!activeDeck) return [];
    return activeDeck.sourceKind === 'pptx' ? pptxSlides : activeDeck.staticSlides;
  }, [activeDeck, pptxSlides]);

  const [activeSlideNumber, setActiveSlideNumber] = useState<number>(1);
  const [rightDockTab, setRightDockTab] = useState<'questions' | 'tafelbild' | 'quiz'>(
    'questions'
  );
  const [boardExpanded, setBoardExpanded] = useState<boolean>(false);
  const [tafelbildCreateSignal, setTafelbildCreateSignal] = useState<number>(0);
  const [savedBoardCount, setSavedBoardCount] = useState<number>(0);

  // Custom teacher slide question overrides & learner answer state
  const [customQuestionsBySlide, setCustomQuestionsBySlide] = useState<
    Record<number, LessonSlideQuestion[]>
  >({});
  const [answersByQuestionId, setAnswersByQuestionId] = useState<Record<string, number>>({});

  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const slideCardRefs = useRef<Record<number, HTMLDivElement | null>>({});

  // Load saved custom slide questions whenever deck changes
  useEffect(() => {
    if (!activeDeck) return;
    setActiveSlideNumber(1);
    setAnswersByQuestionId({});
    let cancelled = false;
    void fetchCustomSlideQuestions(activeDeck.deckId).then((map) => {
      if (!cancelled) setCustomQuestionsBySlide(map);
    });
    if (scrollerRef.current) {
      scrollerRef.current.scrollTop = 0;
    }
    return () => {
      cancelled = true;
    };
  }, [activeDeck?.deckId]);

  const allQuestionsMap = useMemo(() => {
    if (!activeDeck || slides.length === 0) return {};
    return buildAllSlideQuestionsMap({
      slides,
      unitTitle: activeDeck.title,
      subjectLabel: activeDeck.subjectLabel,
      practiceTests: activeDeck.practiceTests,
      customQuestionsBySlide,
    });
  }, [activeDeck, slides, customQuestionsBySlide]);

  // Synchronize activeSlideNumber with vertical PowerPoint scrolling
  const computeMostCenteredSlide = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller || slides.length === 0) return;
    const scrollerRect = scroller.getBoundingClientRect();
    const targetCenter = scrollerRect.top + scrollerRect.height * 0.42;

    let bestSlideNum = slides[0].slideNumber;
    let bestDist = Number.POSITIVE_INFINITY;

    for (const sl of slides) {
      const el = slideCardRefs.current[sl.slideNumber];
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      const center = rect.top + rect.height / 2;
      const dist = Math.abs(center - targetCenter);
      if (dist < bestDist) {
        bestDist = dist;
        bestSlideNum = sl.slideNumber;
      }
    }
    setActiveSlideNumber(bestSlideNum);
  }, [slides]);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || slides.length === 0) return;

    const onScroll = () => computeMostCenteredSlide();
    scroller.addEventListener('scroll', onScroll, { passive: true });

    let obs: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      obs = new IntersectionObserver(
        () => computeMostCenteredSlide(),
        { root: scroller, threshold: [0.2, 0.5, 0.8] }
      );
      for (const sl of slides) {
        const el = slideCardRefs.current[sl.slideNumber];
        if (el) obs.observe(el);
      }
    }

    return () => {
      scroller.removeEventListener('scroll', onScroll);
      obs?.disconnect();
    };
  }, [slides, computeMostCenteredSlide]);

  const scrollToSlide = (slideNumber: number) => {
    setActiveSlideNumber(slideNumber);
    const el = slideCardRefs.current[slideNumber];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleOpenPlusTafelbild = () => {
    setRightDockTab('tafelbild');
    setTafelbildCreateSignal((s) => s + 1);
  };

  const handleSaveCustomSlideQuestions = async (
    slideNumber: number,
    edited: [LessonSlideQuestion, LessonSlideQuestion, LessonSlideQuestion]
  ) => {
    if (!activeDeck) return;
    const allCustomList: LessonSlideQuestion[] = [];
    for (const [slKey, qs] of Object.entries(customQuestionsBySlide)) {
      if (Number(slKey) !== slideNumber) {
        allCustomList.push(...qs);
      }
    }
    allCustomList.push(
      ...edited.map((q) => ({ ...q, slideNumber, custom: true }))
    );
    const updatedMap = await saveCustomSlideQuestions(activeDeck.deckId, allCustomList);
    setCustomQuestionsBySlide(updatedMap);
  };

  const currentSlideObj =
    slides.find((s) => s.slideNumber === activeSlideNumber) || slides[0] || null;
  const activeSlideQuestions = currentSlideObj
    ? allQuestionsMap[currentSlideObj.slideNumber] || null
    : null;

  const deckProgress = useMemo(() => {
    let total = 0;
    let solved = 0;
    for (const sl of slides) {
      const qs = allQuestionsMap[sl.slideNumber];
      if (!qs) continue;
      total += qs.length;
      for (const q of qs) {
        if (answersByQuestionId[q.id] === q.correctIndex) {
          solved += 1;
        }
      }
    }
    return { solved, total };
  }, [slides, allQuestionsMap, answersByQuestionId]);

  if (!activeDeck) {
    return (
      <section className="bg-white rounded-3xl border border-[#d8e6df] p-8 text-center space-y-3">
        <Presentation className="w-10 h-10 text-[#0d9488] mx-auto" />
        <h2 className="font-display text-xl font-bold text-[#0b2545]">
          Keine PowerPoint-Präsentationen gefunden
        </h2>
        <p className="text-sm text-slate-600 max-w-md mx-auto">
          Lade unter Tests &amp; Material eine PowerPoint (.pptx) hoch oder öffne eine
          Lerneinheit mit Folien.
        </p>
        {onOpenTestsView && (
          <button
            type="button"
            onClick={onOpenTestsView}
            className="min-h-[44px] px-5 rounded-xl bg-[#0b2545] text-white text-sm font-bold cursor-pointer"
          >
            Zu Tests &amp; Material
          </button>
        )}
      </section>
    );
  }

  return (
    <section
      aria-label="Interaktiver Unterrichts-Modus"
      data-testid="unterricht-view"
      className="space-y-4"
    >
      {/* 1. Architectural Agency Studio Header Bar */}
      <header className="bg-white border border-[#d8e6df] rounded-2xl p-3 sm:px-4 shadow-xs flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 min-w-0 flex-1">
          <div className="w-10 h-10 rounded-xl bg-[#0b2545] text-white flex items-center justify-center shrink-0">
            <Presentation className="w-5 h-5 text-teal-300" />
          </div>

          <div className="min-w-[220px] flex-1 max-w-md">
            <label
              htmlFor="unterricht-deck-select"
              className="block text-[10px] font-bold uppercase tracking-wider text-[#0f766e]"
            >
              Unterrichts-Präsentation
            </label>
            <select
              id="unterricht-deck-select"
              data-testid="unterricht-deck-select"
              value={activeDeck.deckId}
              onChange={(e) => setSelectedDeckId(e.target.value)}
              className="w-full font-display font-bold text-sm sm:text-base text-[#0b2545] bg-transparent focus:outline-none cursor-pointer truncate"
            >
              <optgroup label="Lerneinheiten & PowerPoints">
                {availableDecks
                  .filter((d) => d.sourceKind === 'unit')
                  .map((d) => (
                    <option key={d.deckId} value={d.deckId}>
                      {d.subjectLabel} · {d.title} ({d.staticSlides.length} Folien)
                    </option>
                  ))}
              </optgroup>
              {availableDecks.some((d) => d.sourceKind === 'pptx') && (
                <optgroup label="Hochgeladene Lehrer-PowerPoints (.pptx)">
                  {availableDecks
                    .filter((d) => d.sourceKind === 'pptx')
                    .map((d) => (
                      <option key={d.deckId} value={d.deckId}>
                        {d.subjectLabel} · {d.title} (.pptx)
                      </option>
                    ))}
                </optgroup>
              )}
            </select>
          </div>

          {slides.length > 0 && (
            <div className="flex items-center gap-1.5 bg-[#f8fbfa] border border-[#d8e6df] rounded-xl p-1 shrink-0">
              <button
                type="button"
                aria-label="Vorherige Folie"
                disabled={activeSlideNumber <= slides[0].slideNumber}
                onClick={() => {
                  const curIdx = slides.findIndex(
                    (s) => s.slideNumber === activeSlideNumber
                  );
                  if (curIdx > 0) scrollToSlide(slides[curIdx - 1].slideNumber);
                }}
                className="w-8 h-8 rounded-lg bg-white border border-slate-200 hover:border-[#0d9488] disabled:opacity-40 flex items-center justify-center text-[#0b2545] cursor-pointer"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <span
                data-testid="unterricht-active-slide-indicator"
                className="px-2.5 font-mono text-xs font-bold text-[#0b2545] tabular-nums whitespace-nowrap"
              >
                Folie {String(activeSlideNumber).padStart(2, '0')} /{' '}
                {String(slides.length).padStart(2, '0')}
              </span>
              <button
                type="button"
                aria-label="Nächste Folie"
                disabled={activeSlideNumber >= slides[slides.length - 1].slideNumber}
                onClick={() => {
                  const curIdx = slides.findIndex(
                    (s) => s.slideNumber === activeSlideNumber
                  );
                  if (curIdx >= 0 && curIdx < slides.length - 1) {
                    scrollToSlide(slides[curIdx + 1].slideNumber);
                  }
                }}
                className="w-8 h-8 rounded-lg bg-white border border-slate-200 hover:border-[#0d9488] disabled:opacity-40 flex items-center justify-center text-[#0b2545] cursor-pointer"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Studio Quick Actions */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            data-testid="studio-plus-tafelbild-btn"
            onClick={handleOpenPlusTafelbild}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-xl bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs sm:text-sm font-bold shadow-xs cursor-pointer whitespace-nowrap transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Tafelbild</span>
          </button>

          <button
            type="button"
            onClick={() => setRightDockTab('questions')}
            className={`inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl border text-xs font-bold cursor-pointer whitespace-nowrap transition-colors ${
              rightDockTab === 'questions'
                ? 'bg-[#0b2545] text-white border-[#0b2545]'
                : 'bg-white text-[#0b2545] border-[#d8e6df] hover:border-[#0d9488]'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5 text-teal-400" />
            <span>3 Fragen</span>
            <span className="font-mono text-[11px] opacity-80 tabular-nums">
              {deckProgress.solved}/{deckProgress.total}
            </span>
          </button>

          <button
            type="button"
            data-testid="studio-open-quiz-btn"
            onClick={() => setRightDockTab('quiz')}
            className={`inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl border text-xs font-bold cursor-pointer whitespace-nowrap transition-colors ${
              rightDockTab === 'quiz'
                ? 'bg-[#0b2545] text-white border-[#0b2545]'
                : 'bg-white text-[#0b2545] border-[#d8e6df] hover:border-[#0d9488]'
            }`}
          >
            <Trophy className="w-3.5 h-3.5 text-amber-400" />
            <span>Live-Quiz</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setBoardExpanded((v) => !v);
              setRightDockTab('tafelbild');
            }}
            className="hidden lg:inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl border border-[#d8e6df] bg-[#f8fbfa] hover:border-[#0d9488] text-xs font-semibold text-[#0b2545] cursor-pointer whitespace-nowrap"
          >
            {boardExpanded ? (
              <>
                <Minimize2 className="w-3.5 h-3.5 text-[#0d9488]" />
                <span>50/50 Ansicht</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5 text-[#0d9488]" />
                <span>Tafel vergrößern</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* 2. Main Split Classroom Studio: Continuous Scrollable PowerPoint + Side "+" Rail + Dock */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* LEFT ZONE: Scrollable PowerPoint Deck + Slide Jump Rail */}
        <div
          className={`flex items-start gap-2.5 min-w-0 ${
            boardExpanded ? 'lg:col-span-5' : 'lg:col-span-7'
          }`}
        >
          {/* Slide Jump Mini Rail */}
          {slides.length > 1 && (
            <aside
              aria-label="Foliennavigation"
              className="hidden xl:flex flex-col gap-1.5 w-11 shrink-0 bg-white border border-[#d8e6df] rounded-2xl p-1.5 max-h-[760px] overflow-y-auto"
            >
              {slides.map((sl) => {
                const isActive = sl.slideNumber === activeSlideNumber;
                return (
                  <button
                    key={sl.id}
                    type="button"
                    onClick={() => scrollToSlide(sl.slideNumber)}
                    title={`Folie ${sl.slideNumber}: ${sl.title}`}
                    className={`w-full h-8 rounded-xl font-mono text-xs font-bold flex items-center justify-center cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-[#0b2545] text-white shadow-xs'
                        : 'bg-[#f8fbfa] text-slate-600 hover:bg-emerald-50 hover:text-[#0f766e]'
                    }`}
                  >
                    {sl.slideNumber}
                  </button>
                );
              })}
            </aside>
          )}

          {/* Continuous Scrollable PowerPoint Stream */}
          <div
            ref={scrollerRef}
            data-testid="unterricht-slide-scroller"
            className="flex-1 min-w-0 bg-white border border-[#d8e6df] rounded-2xl p-3 sm:p-4 shadow-xs space-y-5 overflow-y-auto lg:h-[calc(100vh-225px)] lg:min-h-[560px] lg:max-h-[820px]"
          >
            {pptxLoading && (
              <div className="aspect-[16/9] rounded-2xl bg-[#f8fbfa] border border-[#d8e6df] flex flex-col items-center justify-center gap-2 text-sm font-semibold text-[#0b2545]">
                <Loader2 className="w-6 h-6 animate-spin text-[#0d9488]" />
                <span>PowerPoint-Folien werden aufbereitet…</span>
              </div>
            )}

            {pptxError && (
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-semibold">
                {pptxError}
              </div>
            )}

            {!pptxLoading &&
              slides.map((slide) => {
                const isActive = slide.slideNumber === activeSlideNumber;
                return (
                  <article
                    key={slide.id}
                    ref={(el) => {
                      slideCardRefs.current[slide.slideNumber] = el as HTMLDivElement | null;
                    }}
                    data-slide-number={slide.slideNumber}
                    data-testid={`unterricht-slide-card-${slide.slideNumber}`}
                    onClick={() => setActiveSlideNumber(slide.slideNumber)}
                    className={`rounded-2xl overflow-hidden border transition-colors ${
                      isActive
                        ? 'border-[#0d9488] ring-2 ring-[#0d9488]/20'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {/* Crisp Slide Header */}
                    <div className="px-3.5 py-2 bg-[#f8fbfa] border-b border-slate-200 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <span
                          className={`px-2 py-0.5 rounded-md font-mono text-[11px] font-bold tabular-nums shrink-0 ${
                            isActive
                              ? 'bg-[#0b2545] text-white'
                              : 'bg-slate-200 text-[#0b2545]'
                          }`}
                        >
                          Folie {String(slide.slideNumber).padStart(2, '0')}
                        </span>
                        <h3 className="font-display text-xs sm:text-sm font-bold text-[#0b2545] truncate">
                          {slide.title}
                        </h3>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveSlideNumber(slide.slideNumber);
                            setRightDockTab('questions');
                          }}
                          className="min-h-[30px] px-2.5 rounded-lg border border-slate-200 bg-white hover:border-[#0d9488] text-[11px] font-bold text-[#0b2545] cursor-pointer whitespace-nowrap"
                        >
                          3 Fragen
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveSlideNumber(slide.slideNumber);
                            handleOpenPlusTafelbild();
                          }}
                          className="inline-flex items-center gap-1 min-h-[30px] px-2.5 rounded-lg bg-[#0d9488] hover:bg-[#0f766e] text-white text-[11px] font-bold cursor-pointer whitespace-nowrap"
                        >
                          <Plus className="w-3 h-3" />
                          <span>Tafelbild</span>
                        </button>
                      </div>
                    </div>

                    {/* Exact PowerPoint 16:9 Stage */}
                    <div className="aspect-[16/9] bg-white">
                      <SlideStageContent
                        slide={slide}
                        unitTitle={activeDeck.title}
                        subjectLabel={activeDeck.subjectLabel}
                      />
                    </div>
                  </article>
                );
              })}
          </div>

          {/* Floating Side "+" Dock Rail right next to the PowerPoint */}
          <div
            aria-label="Schnellzugriff neben Folien"
            className="hidden lg:flex flex-col items-center gap-2 sticky top-24 shrink-0"
          >
            <button
              type="button"
              data-testid="side-plus-tafelbild-btn"
              title="Neues Tafelbild erstellen (+)"
              aria-label="Neues Tafelbild erstellen"
              onClick={handleOpenPlusTafelbild}
              className="w-12 h-12 rounded-2xl bg-[#0d9488] hover:bg-[#0f766e] text-white shadow-md flex items-center justify-center cursor-pointer transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b2545]"
            >
              <Plus className="w-6 h-6" />
            </button>

            <button
              type="button"
              title="3 Fragen zu dieser Folie"
              aria-label="3 Fragen zu dieser Folie"
              onClick={() => setRightDockTab('questions')}
              className={`w-12 h-11 rounded-2xl border flex items-center justify-center cursor-pointer transition-colors ${
                rightDockTab === 'questions'
                  ? 'bg-[#0b2545] text-white border-[#0b2545]'
                  : 'bg-white text-[#0b2545] border-[#d8e6df] hover:border-[#0d9488]'
              }`}
            >
              <HelpCircle className="w-5 h-5" />
            </button>

            <button
              type="button"
              title="Tafelbild öffnen"
              aria-label="Tafelbild öffnen"
              onClick={() => setRightDockTab('tafelbild')}
              className={`w-12 h-11 rounded-2xl border flex items-center justify-center cursor-pointer transition-colors ${
                rightDockTab === 'tafelbild'
                  ? 'bg-[#0b2545] text-white border-[#0b2545]'
                  : 'bg-white text-[#0b2545] border-[#d8e6df] hover:border-[#0d9488]'
              }`}
            >
              <PenTool className="w-5 h-5" />
            </button>

            <button
              type="button"
              title="Live-Quiz mit Passwort"
              aria-label="Live-Quiz mit Passwort"
              onClick={() => setRightDockTab('quiz')}
              className={`w-12 h-11 rounded-2xl border flex items-center justify-center cursor-pointer transition-colors ${
                rightDockTab === 'quiz'
                  ? 'bg-[#0b2545] text-white border-[#0b2545]'
                  : 'bg-white text-[#0b2545] border-[#d8e6df] hover:border-[#0d9488]'
              }`}
            >
              <Trophy className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* RIGHT ZONE: Docked Interactive Studio (3 Folien-Fragen | Tafelbild | Live-Quiz) */}
        <div
          className={`min-w-0 space-y-3 ${
            boardExpanded ? 'lg:col-span-7' : 'lg:col-span-5'
          }`}
        >
          {/* Clean Studio Mode Switcher */}
          <div className="bg-white border border-[#d8e6df] rounded-2xl p-1.5 grid grid-cols-3 gap-1.5 shadow-xs">
            <button
              type="button"
              data-testid="dock-tab-questions"
              onClick={() => setRightDockTab('questions')}
              className={`min-h-[42px] px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                rightDockTab === 'questions'
                  ? 'bg-[#0b2545] text-white'
                  : 'text-slate-600 hover:text-[#0b2545] hover:bg-[#f8fbfa]'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5 shrink-0" />
              <span>3 Fragen (F.{activeSlideNumber})</span>
            </button>

            <button
              type="button"
              data-testid="dock-tab-tafelbild"
              onClick={() => setRightDockTab('tafelbild')}
              className={`min-h-[42px] px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                rightDockTab === 'tafelbild'
                  ? 'bg-[#0b2545] text-white'
                  : 'text-slate-600 hover:text-[#0b2545] hover:bg-[#f8fbfa]'
              }`}
            >
              <PenTool className="w-3.5 h-3.5 shrink-0" />
              <span>
                Tafelbild{savedBoardCount > 0 ? ` (${savedBoardCount})` : ''}
              </span>
            </button>

            <button
              type="button"
              data-testid="dock-tab-quiz"
              onClick={() => setRightDockTab('quiz')}
              className={`min-h-[42px] px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                rightDockTab === 'quiz'
                  ? 'bg-[#0b2545] text-white'
                  : 'text-slate-600 hover:text-[#0b2545] hover:bg-[#f8fbfa]'
              }`}
            >
              <Trophy className="w-3.5 h-3.5 shrink-0" />
              <span>Live-Quiz</span>
            </button>
          </div>

          {/* Panel 1: 3 Questions per Slide */}
          <div className={rightDockTab === 'questions' ? 'block' : 'hidden'}>
            {currentSlideObj && activeSlideQuestions ? (
              <SlideQuestionsPanel
                deckId={activeDeck.deckId}
                slide={currentSlideObj}
                questions={activeSlideQuestions}
                answersByQuestionId={answersByQuestionId}
                deckProgress={deckProgress}
                isTeacherOrAdmin={isTeacherOrAdmin}
                onSelectOption={(qId, optIdx) =>
                  setAnswersByQuestionId((prev) => ({ ...prev, [qId]: optIdx }))
                }
                onResetSlideAnswers={(slideNum) => {
                  const qs = allQuestionsMap[slideNum] || [];
                  setAnswersByQuestionId((prev) => {
                    const next = { ...prev };
                    for (const q of qs) delete next[q.id];
                    return next;
                  });
                }}
                onSaveCustomQuestions={handleSaveCustomSlideQuestions}
                onOpenLiveQuiz={() => setRightDockTab('quiz')}
              />
            ) : (
              <div className="bg-white border border-[#d8e6df] rounded-2xl p-6 text-center text-xs text-slate-500">
                Folienfragen werden vorbereitet…
              </div>
            )}
          </div>

          {/* Panel 2: Digitales Tafelbild (stays mounted so ink/paste never vanishes) */}
          <div className={rightDockTab === 'tafelbild' ? 'block' : 'hidden'}>
            <TafelbildBoardPanel
              deckId={activeDeck.deckId}
              deckTitle={activeDeck.title}
              subject={activeDeck.subject}
              activeSlideNumber={activeSlideNumber}
              authorUid={authorUid}
              authorName={authorName}
              isTeacherOrAdmin={isTeacherOrAdmin}
              createSignal={tafelbildCreateSignal}
              isExpanded={boardExpanded}
              onToggleExpanded={() => setBoardExpanded((v) => !v)}
              onBoardCountChange={setSavedBoardCount}
            />
          </div>

          {/* Panel 3: Live Kahoot-Style Quiz (stays mounted so WS room persists) */}
          <div className={rightDockTab === 'quiz' ? 'block' : 'hidden'}>
            <LiveQuizPanel
              deckId={activeDeck.deckId}
              deckTitle={activeDeck.title}
              slides={slides}
              activeSlideNumber={activeSlideNumber}
              unitTitle={activeDeck.title}
              subjectLabel={activeDeck.subjectLabel}
              practiceTests={activeDeck.practiceTests}
              customQuestionsBySlide={customQuestionsBySlide}
              defaultName={authorName || 'Schüler'}
              isTeacherOrAdmin={isTeacherOrAdmin}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
