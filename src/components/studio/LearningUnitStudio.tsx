import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  Headphones,
  Layers,
  Network,
  Presentation,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { SUBJECT_MAP } from '../../constants/subjects';
import { GAME_ART_ASSETS } from '../../game/gameTypes';
import type { TestItem } from '../../types';
import type { AdminMaterialItem } from '../../utils/adminMaterialsStore';
import {
  getAdjacentStudioStep,
  resolveStudioSwipeDirection,
  type StudioStepId,
} from '../../utils/studioSwipe';
import { FlashcardsModule } from './FlashcardsModule';
import { MediaAndSlidesModule } from './MediaAndSlidesModule';
import { MindmapModule } from './MindmapModule';
import { PowerPointModule } from './PowerPointModule';
import { PracticeTestModule } from './PracticeTestModule';
import { SummaryModule } from './SummaryModule';

export type { StudioStepId };

interface LearningUnitStudioProps {
  test: TestItem;
  allTests?: TestItem[];
  sharedMaterials?: AdminMaterialItem[];
  initialStep?: StudioStepId;
  isAdmin?: boolean;
  onClose: () => void;
  onLaunchGame?: (unitId: string) => void;
}

function buildStudioSteps(
  unit: NonNullable<TestItem['unit']>,
  isAdmin: boolean
): {
  id: StudioStepId;
  number: string;
  label: string;
  mobileLabel: string;
  comfortNote: string;
  icon: React.ComponentType<{ className?: string }>;
}[] {
  const summaryComfortNote =
    unit.summaryKind === 'connective_tissue'
      ? 'Interzellularsubstanz, Fett-, Knorpel- & Bindegewebs-Atlas'
      : unit.summaryKind === 'vascular'
      ? 'Kreislauf, Arterie vs. Vene, Windkessel, Muskelpumpe, 3 Kapillartypen & Vasa vasorum'
      : unit.summaryKind === 'heart'
      ? 'Herzwandschichten, 4 Höhlen, Herzklappen, Kreisläufe, Herzzyklus, Erregung & Koronargefäße'
      : unit.summaryKind === 'physics_oscillations'
      ? 'Grundgrößen, Sinuskurve, Feder-/Fadenpendel, Seilwelle & interaktive Labore'
      : unit.summaryKind === 'math_trigonometry'
      ? 'Einheitskreis, Graphen, Arcusfunktionen, Summensätze, Gleichungen & interaktive Labore'
      : 'Visuelle Anatomie, B-K-B/K-S-M-S-K & alle 5 Knochentypen';

  const hasSlidesOrMedia =
    unit.slides.length > 0 || Boolean(unit.audioUrl) || Boolean(unit.videoUrl);
  const includeMediaStep = !unit.hideMedia && (isAdmin || hasSlidesOrMedia);
  const includeFlashcardsStep =
    !unit.hideFlashcards && unit.flashcardDecks.length > 0;
  const isOpenSectionPractice = unit.practiceTests.some(
    (v) => v.mode === 'open_sections'
  );

  const rawSteps: {
    id: StudioStepId;
    label: string;
    mobileLabel: string;
    comfortNote: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [];

  if (includeMediaStep) {
    rawSteps.push({
      id: 'media',
      label: unit.slides.length > 0 ? 'Audio, Video & Folien' : 'Audio verwalten',
      mobileLabel: unit.slides.length > 0 ? 'Audio & Video' : 'Audio',
      comfortNote:
        unit.slides.length > 0
          ? `Zuerst anhören & alle ${unit.slides.length} PowerPoint-Folien 1:1 ansehen`
          : 'Optionales Audio-Material für diese Lerneinheit verwalten',
      icon: Headphones,
    });
  }

  rawSteps.push(
    {
      id: 'powerpoint',
      label: 'PowerPoint & Export',
      mobileLabel: 'PowerPoint',
      comfortNote:
        unit.slides.length > 0
          ? `Alle ${unit.slides.length} PowerPoint-Folien ansehen & als .pptx / PNG exportieren`
          : `Strukturierte PowerPoint-Folien zu allen ${unit.summarySections.length} Kapiteln ansehen & als .pptx exportieren`,
      icon: Presentation,
    },
    {
      id: 'summary',
      label: 'Lernzusammenfassung',
      mobileLabel: 'Lernzusammenfassung',
      comfortNote: summaryComfortNote,
      icon: BookOpen,
    },
    {
      id: 'mindmap',
      label: 'Mindmap',
      mobileLabel: 'Mindmap',
      comfortNote: unit.mindmapExternalUrl
        ? 'Zusammenhänge vernetzen & in NotebookLM öffnen'
        : 'Alle Themenäste & Formeln interaktiv vernetzen',
      icon: Network,
    }
  );

  if (includeFlashcardsStep) {
    rawSteps.push({
      id: 'flashcards',
      label: 'Karteikarten',
      mobileLabel: 'Karteikarten',
      comfortNote: 'Grün (Leicht) · Orange (Mittel) · Rot (Schwer)',
      icon: Layers,
    });
  }

  rawSteps.push({
    id: 'practice',
    label: 'Probetests & Note',
    mobileLabel: 'Probetests',
    comfortNote: isOpenSectionPractice
      ? 'Offene Rechnungen, Theoriefragen & Alltagsbeispiele + Notenauswertung'
      : 'Mehrere Varianten + Maskottchen-Notenauswertung',
    icon: ClipboardCheck,
  });

  return rawSteps.map((step, idx) => ({
    ...step,
    number: String(idx + 1).padStart(2, '0'),
  }));
}

function hasHorizontalScrollParent(
  target: EventTarget | null,
  boundaryEl: HTMLElement | null
): boolean {
  let node = target instanceof HTMLElement ? target : null;
  while (node && node !== boundaryEl) {
    if (
      node.dataset.noStudioSwipe === 'true' ||
      node.dataset.testid === 'slide-zoom-lightbox' ||
      node.tagName === 'INPUT' ||
      node.tagName === 'TEXTAREA' ||
      node.tagName === 'SELECT'
    ) {
      return true;
    }
    const style = window.getComputedStyle(node);
    const overflowX = style.overflowX;
    if (
      (overflowX === 'auto' || overflowX === 'scroll') &&
      node.scrollWidth > node.clientWidth + 6
    ) {
      return true;
    }
    node = node.parentElement;
  }
  return false;
}

export function LearningUnitStudio({
  test,
  allTests,
  sharedMaterials = [],
  initialStep = 'media',
  isAdmin = false,
  onClose,
  onLaunchGame,
}: LearningUnitStudioProps) {
  const [activeStep, setActiveStep] = useState<StudioStepId>(initialStep);
  const [transitionDir, setTransitionDir] = useState<1 | -1 | 0>(0);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const mainStageRef = useRef<HTMLElement | null>(null);
  const topTabListRef = useRef<HTMLDivElement | null>(null);
  const topTabRefs = useRef<Partial<Record<StudioStepId, HTMLButtonElement | null>>>({});
  const swipeOriginRef = useRef<{ x: number; y: number; timeMs: number } | null>(null);

  useEffect(() => {
    setActiveStep(initialStep);
    setTransitionDir(0);
  }, [initialStep, test.id]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  // Keep active top tab nicely centered inside the horizontal strip without shifting the page
  useEffect(() => {
    const container = topTabListRef.current;
    const activeTabEl = topTabRefs.current[activeStep];
    if (!container || !activeTabEl) return;

    const maxScrollLeft = Math.max(0, container.scrollWidth - container.clientWidth);
    if (maxScrollLeft <= 0) return;

    const targetLeft =
      activeTabEl.offsetLeft - (container.clientWidth - activeTabEl.offsetWidth) / 2;
    const clampedLeft = Math.max(0, Math.min(targetLeft, maxScrollLeft));
    container.scrollTo({ left: clampedLeft, behavior: 'smooth' });
  }, [activeStep]);

  const unit = test.unit;
  const STUDIO_STEPS = unit ? buildStudioSteps(unit, isAdmin) : [];
  const visibleStepIds = STUDIO_STEPS.map((s) => s.id);
  const resolvedActiveStep: StudioStepId = visibleStepIds.includes(activeStep)
    ? activeStep
    : visibleStepIds[0] || 'summary';
  const currentIdx = Math.max(0, STUDIO_STEPS.findIndex((s) => s.id === resolvedActiveStep));

  const goToStep = useCallback(
    (stepId: StudioStepId, explicitDir?: 1 | -1) => {
      if (stepId === resolvedActiveStep) return;
      const nextIdx = STUDIO_STEPS.findIndex((s) => s.id === stepId);
      const inferredDir =
        explicitDir ?? (nextIdx > currentIdx ? 1 : nextIdx < currentIdx ? -1 : 0);
      setTransitionDir(inferredDir);
      setActiveStep(stepId);
      scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [resolvedActiveStep, currentIdx, STUDIO_STEPS]
  );

  if (!unit) return null;

  const subjectMeta = SUBJECT_MAP[test.subject];
  const currentStep = STUDIO_STEPS[currentIdx] || STUDIO_STEPS[0];

  const handleMainTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    if (e.touches.length !== 1) {
      swipeOriginRef.current = null;
      return;
    }
    if (hasHorizontalScrollParent(e.target, mainStageRef.current)) {
      swipeOriginRef.current = null;
      return;
    }
    const touch = e.touches[0];
    swipeOriginRef.current = {
      x: touch.clientX,
      y: touch.clientY,
      timeMs: Date.now(),
    };
  };

  const handleMainTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    const origin = swipeOriginRef.current;
    swipeOriginRef.current = null;
    if (!origin || e.changedTouches.length === 0) return;

    const touch = e.changedTouches[0];
    const dir = resolveStudioSwipeDirection(
      touch.clientX - origin.x,
      touch.clientY - origin.y,
      Date.now() - origin.timeMs
    );
    if (dir === 0) return;

    const targetStep = getAdjacentStudioStep(resolvedActiveStep, dir, visibleStepIds);
    if (targetStep) {
      goToStep(targetStep, dir);
    }
  };

  return (
    <div
      ref={scrollContainerRef}
      className="fixed inset-0 z-50 bg-[#f4f7f6] overflow-y-auto overflow-x-hidden overscroll-contain"
      role="dialog"
      aria-modal="true"
      aria-label={test.title}
    >
      {/* Compact Sticky Header + Top Horizontal Step Navigation (Mobile & Desktop) */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-13 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={onClose}
              aria-label="Zurück zur Übersicht"
              className="inline-flex items-center justify-center gap-1.5 min-w-[40px] min-h-[40px] sm:min-w-[44px] sm:min-h-[44px] sm:px-3.5 sm:py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-[#0b2545] cursor-pointer shrink-0 whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Zurück</span>
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-slate-500 font-semibold truncate">
                <span className="text-[#0d9488] shrink-0">
                  {subjectMeta?.label || test.subject}
                </span>
                <span aria-hidden="true">·</span>
                <span className="truncate">{unit.unitCode}</span>
              </div>
              <h2 className="font-display text-sm sm:text-lg font-bold text-[#0b2545] truncate">
                {test.title}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            {onLaunchGame && (
              <button
                type="button"
                onClick={() => onLaunchGame(test.id)}
                aria-label={`${test.title} als Bio-Flug Spiel starten`}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-2.5 sm:px-3 rounded-xl border border-[#0d9488]/40 bg-emerald-50 hover:bg-emerald-100 text-xs font-bold text-[#0f766e] cursor-pointer shrink-0 whitespace-nowrap"
              >
                <img
                  src={GAME_ART_ASSETS.iconSquare}
                  alt=""
                  className="w-5 h-5 rounded-md object-cover shrink-0"
                />
                <span className="hidden sm:inline">Bio-Flug Spiel</span>
              </button>
            )}
            <span className="text-[11px] sm:text-xs font-mono text-slate-500 tabular-nums whitespace-nowrap">
              {currentIdx + 1}/{STUDIO_STEPS.length}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Lernstudio schließen"
              className="w-10 h-10 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 flex items-center justify-center text-slate-700 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Top Comfort-Step Tab Strip (Visible on Mobile & Desktop) */}
        <div className="border-t border-slate-100 bg-slate-50/90">
          <div
            ref={topTabListRef}
            className="max-w-7xl mx-auto px-3 sm:px-6 py-1.5 sm:py-2 flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar"
            role="tablist"
            aria-label="Comfort-Schritte der Lerneinheit"
          >
            {STUDIO_STEPS.map((st, idx) => {
              const Icon = st.icon;
              const isActive = st.id === resolvedActiveStep;
              const isDone = idx < currentIdx;
              return (
                <button
                  key={st.id}
                  ref={(el) => {
                    topTabRefs.current[st.id] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => goToStep(st.id)}
                  className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 min-h-[38px] sm:min-h-[40px] rounded-xl border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 touch-manipulation ${
                    isActive
                      ? 'bg-[#0b2545] text-white border-[#0b2545] shadow-xs'
                      : isDone
                      ? 'bg-emerald-50 text-emerald-950 border-emerald-200 hover:bg-emerald-100/70'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-[#0d9488]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="font-mono opacity-80 hidden sm:inline">
                    {st.number}.
                  </span>
                  <span className="sm:hidden">{st.mobileLabel}</span>
                  <span className="hidden sm:inline">{st.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Content Stage (Horizontal touch swipe switches seamlessly between all 5 sections) */}
      <main
        ref={mainStageRef}
        data-testid="studio-swipe-stage"
        onTouchStart={handleMainTouchStart}
        onTouchEnd={handleMainTouchEnd}
        className="max-w-7xl mx-auto px-3 sm:px-6 pt-3.5 pb-24 md:py-8 space-y-5 sm:space-y-8"
      >
        {/* Comfort-Schritt Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 bg-white border border-slate-200 rounded-2xl px-4 py-3 sm:px-5 sm:py-4">
          <div className="min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] sm:text-xs font-mono font-bold text-[#0d9488] tabular-nums">
                Comfort-Schritt {currentStep.number} von 0{STUDIO_STEPS.length}
              </span>
              <span className="md:hidden text-[11px] font-medium text-slate-400 whitespace-nowrap">
                ← Wischen zum Wechseln →
              </span>
            </div>
            <p className="text-xs sm:text-sm font-semibold text-[#0b2545] mt-0.5 leading-snug">
              {currentStep.comfortNote}
            </p>
          </div>
          <div className="w-full sm:w-48 h-2 bg-slate-100 rounded-full overflow-hidden shrink-0">
            <div
              className="h-full bg-[#0d9488] transition-all duration-300"
              style={{
                width: `${Math.round(((currentIdx + 1) / STUDIO_STEPS.length) * 100)}%`,
              }}
            />
          </div>
        </div>

        {/* Active Step View with Subtle Directional Transition */}
        <motion.div
          key={resolvedActiveStep}
          initial={
            transitionDir === 0
              ? { opacity: 1, x: 0 }
              : { opacity: 0.4, x: transitionDir * 28 }
          }
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        >
          {resolvedActiveStep === 'media' && (
            <MediaAndSlidesModule
              unitId={test.id}
              isAdmin={isAdmin}
              audioUrl={unit.audioUrl}
              audioTitle={unit.audioTitle}
              audioDurationLabel={unit.audioDurationLabel}
              audioChapters={unit.audioChapters}
              slides={unit.slides}
              videoUrl={unit.videoUrl}
              videoTitle={unit.videoTitle}
              videoNote={unit.videoNote}
              mediaExternalUrl={unit.mediaExternalUrl}
              mediaExternalLabel={unit.mediaExternalLabel}
            />
          )}

          {resolvedActiveStep === 'powerpoint' && (
            <PowerPointModule
              test={test}
              sharedMaterials={sharedMaterials}
              allTests={allTests}
            />
          )}

          {resolvedActiveStep === 'summary' && (
            <SummaryModule
              intro={unit.summaryIntro}
              sections={unit.summarySections}
              sourceNote={unit.sourceNote}
              summaryKind={unit.summaryKind}
              summaryTitle={unit.summaryTitle || test.title}
              summaryBadge={unit.summaryBadge}
              heroImageUrl={unit.heroImageUrl}
              heroImageAlt={unit.heroImageAlt}
            />
          )}

          {resolvedActiveStep === 'mindmap' && (
            <MindmapModule
              root={unit.mindmapRoot}
              externalUrl={unit.mindmapExternalUrl}
              externalLabel={unit.mindmapExternalLabel}
            />
          )}

          {resolvedActiveStep === 'flashcards' && (
            <FlashcardsModule
              key={`fc-${test.id}`}
              decks={unit.flashcardDecks}
              unitId={test.id}
            />
          )}

          {resolvedActiveStep === 'practice' && (
            <PracticeTestModule
              key={`pt-${test.id}`}
              variants={unit.practiceTests}
              unitId={test.id}
              unitTitle={test.title}
            />
          )}
        </motion.div>

        {/* Bottom Comfort-Step Footer Bar */}
        <div className="bg-white border border-slate-200 rounded-2xl p-3.5 sm:p-5 grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-between gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={() =>
              currentIdx > 0 && goToStep(STUDIO_STEPS[currentIdx - 1].id, -1)
            }
            disabled={currentIdx === 0}
            className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 min-h-[44px] rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-semibold text-[#0b2545] hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span className="truncate">
              {currentIdx > 0
                ? STUDIO_STEPS[currentIdx - 1].mobileLabel
                : 'Start'}
            </span>
          </button>

          <span className="hidden sm:inline text-xs font-mono text-slate-500 tabular-nums">
            Lerneinheit Schritt {currentIdx + 1} / {STUDIO_STEPS.length}
          </span>

          {currentIdx < STUDIO_STEPS.length - 1 ? (
            <button
              type="button"
              onClick={() => goToStep(STUDIO_STEPS[currentIdx + 1].id, 1)}
              className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-5 min-h-[44px] rounded-xl bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs sm:text-sm font-semibold cursor-pointer transition-colors"
            >
              <span className="truncate">
                Weiter: {STUDIO_STEPS[currentIdx + 1].mobileLabel}
              </span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center gap-2 px-3 sm:px-5 min-h-[44px] rounded-xl bg-[#0b2545] hover:bg-[#133868] text-white text-xs sm:text-sm font-semibold cursor-pointer"
            >
              <span className="truncate">Abschließen</span>
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
