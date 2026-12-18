import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Eye,
  GripVertical,
  HelpCircle,
  Keyboard,
  RefreshCw,
  RotateCcw,
  SlidersHorizontal,
  XCircle,
} from 'lucide-react';
import {
  deleteAtSelection,
  insertTokenAtSelection,
  normalizeOpenAnswerText,
  resolveFormulaKeyboardPreset,
} from '../../utils/formulaKeyboard';
import { createRandomizedVariantFromPool } from '../../utils/practiceVariantGenerator';
import { notifyProgressUpdated } from '../../utils/progressSync';
import type {
  MascotMood,
  OpenQuestion,
  PracticeAttemptRecord,
  PracticeTestVariant,
} from '../../types';
import { MascotAvatar } from '../MascotAvatar';
import { BoneDiagramCanvas } from './BoneDiagrams';
import { FormulaKeyboardBar } from './FormulaKeyboardBar';
import { RichMathText } from './MathDisplay';

interface PracticeTestModuleProps {
  variants: PracticeTestVariant[];
  unitId?: string;
  unitTitle?: string;
}

type TestStep =
  | 'single'
  | 'multi'
  | 'open'
  | 'diagram'
  | 'rechnungen'
  | 'theorie'
  | 'beispiele'
  | 'result';
type GradeScale = '4-10' | '1-5' | '1-6';

const ATTEMPTS_STORAGE_KEY = '3bt1_practice_attempts_v1';

const STANDARD_STEP_META: { id: TestStep; label: string; short: string }[] = [
  { id: 'single', label: '1. Single Choice', short: 'Single Choice' },
  { id: 'multi', label: '2. Multiple Answer', short: 'Multiple Answer' },
  { id: 'open', label: '3. Offene Fragen', short: 'Offene Fragen' },
  { id: 'diagram', label: '4. Bilder beschriften', short: 'Bilder' },
  { id: 'result', label: '5. Note & Maskottchen', short: 'Auswertung' },
];

const OPEN_SECTIONS_STEP_META: { id: TestStep; label: string; short: string }[] = [
  { id: 'rechnungen', label: '1. Rechnungen', short: 'Rechnungen' },
  { id: 'theorie', label: '2. Theoriefragen', short: 'Theorie' },
  { id: 'beispiele', label: '3. Beispiele', short: 'Beispiele' },
  { id: 'result', label: '4. Note & Maskottchen', short: 'Auswertung' },
];

function isVariantOpenSectionsOnly(variant: PracticeTestVariant | undefined): boolean {
  if (!variant) return false;
  return (
    variant.mode === 'open_sections' ||
    (variant.singleChoice.length === 0 &&
      variant.multipleAnswer.length === 0 &&
      variant.diagramTasks.length === 0)
  );
}

function normalizeText(input: string): string {
  return normalizeOpenAnswerText(input);
}

function normalizePattern(pattern: string): string {
  return normalizeOpenAnswerText(pattern);
}

function evaluateOpenQuestion(question: OpenQuestion, rawAnswer: string) {
  const norm = normalizeText(rawAnswer);
  const rawLower = rawAnswer.toLowerCase();
  const matchedLabels: string[] = [];
  const missingLabels: string[] = [];
  let autoPoints = 0;

  question.keywords.forEach((kw) => {
    const hit = kw.patterns.some((p) => {
      const pLower = p.toLowerCase();
      const pNorm = normalizePattern(p);
      return (
        (pLower.length > 0 && rawLower.includes(pLower)) ||
        (pNorm.length > 0 && norm.includes(pNorm))
      );
    });
    if (hit) {
      matchedLabels.push(kw.label);
      autoPoints += kw.points;
    } else {
      missingLabels.push(kw.label);
    }
  });

  return {
    autoPoints: Math.min(question.maxPoints, Math.round(autoPoints * 2) / 2),
    matchedLabels,
    missingLabels,
  };
}

function computeGradeInfo(
  percent: number,
  scale: GradeScale,
  hasFlashcards = true
): {
  gradeText: string;
  verdict: string;
  mood: MascotMood;
  mascotSpeech: string;
  toneClass: string;
} {
  let gradeText = '';
  let verdict = '';

  if (scale === '4-10') {
    if (percent >= 94) {
      gradeText = '10 (Ausgezeichnet)';
      verdict = 'Bestnote';
    } else if (percent >= 85) {
      gradeText = '9 (Sehr gut)';
      verdict = 'Sehr stark';
    } else if (percent >= 75) {
      gradeText = '8 (Gut)';
      verdict = 'Sicher bestanden';
    } else if (percent >= 65) {
      gradeText = '7 (Befriedigend)';
      verdict = 'Solide bestanden';
    } else if (percent >= 55) {
      gradeText = '6 (Genügend)';
      verdict = 'Bestanden';
    } else if (percent >= 42) {
      gradeText = '5 (Ungenügend)';
      verdict = 'Noch unsicher';
    } else {
      gradeText = '4 (Nicht genügend)';
      verdict = 'Deutlicher Lernbedarf';
    }
  } else if (scale === '1-5') {
    if (percent >= 90) {
      gradeText = 'Note 1 (Sehr gut)';
      verdict = 'Herausragend';
    } else if (percent >= 78) {
      gradeText = 'Note 2 (Gut)';
      verdict = 'Sehr solide';
    } else if (percent >= 64) {
      gradeText = 'Note 3 (Befriedigend)';
      verdict = 'Bestanden';
    } else if (percent >= 50) {
      gradeText = 'Note 4 (Genügend)';
      verdict = 'Knapp bestanden';
    } else {
      gradeText = 'Note 5 (Nicht genügend)';
      verdict = 'Noch nicht bestanden';
    }
  } else {
    if (percent >= 92) {
      gradeText = 'Note 1 (Sehr gut)';
      verdict = 'Spitzenleistung';
    } else if (percent >= 81) {
      gradeText = 'Note 2 (Gut)';
      verdict = 'Stark';
    } else if (percent >= 67) {
      gradeText = 'Note 3 (Befriedigend)';
      verdict = 'Ordentlich';
    } else if (percent >= 50) {
      gradeText = 'Note 4 (Ausreichend)';
      verdict = 'Bestanden';
    } else if (percent >= 30) {
      gradeText = 'Note 5 (Mangelhaft)';
      verdict = 'Durchgefallen';
    } else {
      gradeText = 'Note 6 (Ungenügend)';
      verdict = 'Deutlich unter Ziel';
    }
  }

  if (percent >= 88) {
    return {
      gradeText,
      verdict,
      mood: 'excited',
      mascotSpeech: `Wahnsinn! Mit ${percent}% liegst du bei ${gradeText}. Das gesamte Thema sitzt bis ins letzte Detail — du bist absolut bereit für den Test!`,
      toneClass: 'border-emerald-300 bg-emerald-50/70 text-emerald-950',
    };
  }
  if (percent >= 72) {
    return {
      gradeText,
      verdict,
      mood: 'happy',
      mascotSpeech: `Richtig stark! Geschätzte Note: ${gradeText} (${percent}%). Schau dir noch die paar markierten Punkte an, dann holst du dir locker die volle Punktzahl.`,
      toneClass: 'border-teal-300 bg-teal-50/70 text-teal-950',
    };
  }
  if (percent >= 55) {
    return {
      gradeText,
      verdict,
      mood: 'thinking',
      mascotSpeech: `Solide Basis mit ${percent}% — geschätzte Note: ${gradeText}. Du bist schon über der Bestehensgrenze, solltest aber Schlüsselbegriffe und Unterschiede noch einmal wiederholen.`,
      toneClass: 'border-amber-300 bg-amber-50/70 text-amber-950',
    };
  }
  if (percent >= 35) {
    return {
      gradeText,
      verdict,
      mood: 'worried',
      mascotSpeech: hasFlashcards
        ? `Ohje, das wird noch eng! ${percent}% wären aktuell ${gradeText}. Bitte geh zuerst die gelben/orangenen Karteikarten und die Zusammenfassung durch und starte dann einen neuen Mix!`
        : `Ohje, das wird noch eng! ${percent}% wären aktuell ${gradeText}. Bitte geh zuerst die Lernzusammenfassung und die interaktiven Experimente durch und starte dann einen neuen Mix!`,
      toneClass: 'border-orange-300 bg-orange-50/70 text-orange-950',
    };
  }

  return {
    gradeText,
    verdict,
    mood: 'angry',
    mascotSpeech: hasFlashcards
      ? `Autsch — nur ${percent}% (${gradeText})! Ich bin wirklich enttäuscht, aber keine Panik: lies dir Kapitel 01–04 durch, übe die grünen Karteikarten und probiere danach direkt die nächste Variante!`
      : `Autsch — nur ${percent}% (${gradeText})! Keine Panik: lies dir die Lernzusammenfassung samt Formeln und Alltagsbeispielen noch einmal durch und probiere danach direkt die nächste Variante!`,
    toneClass: 'border-red-300 bg-red-50/70 text-red-950',
  };
}

function loadSavedAttempts(): PracticeAttemptRecord[] {
  try {
    const raw = localStorage.getItem(ATTEMPTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 16) : [];
  } catch {
    return [];
  }
}

export function PracticeTestModule({
  variants,
  unitId,
}: PracticeTestModuleProps) {
  const normalizedUnitId = unitId || 'anatomie-knochen-1';
  const [customMixVariants, setCustomMixVariants] = useState<PracticeTestVariant[]>([]);
  const allVariants = useMemo(
    () => [...variants, ...customMixVariants],
    [variants, customMixVariants]
  );

  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    variants[0]?.id || ''
  );
  const initialStep: TestStep = isVariantOpenSectionsOnly(variants[0])
    ? 'rechnungen'
    : 'single';
  const [step, setStep] = useState<TestStep>(initialStep);
  const [stepDirection, setStepDirection] = useState<1 | -1>(1);
  const [gradeScale, setGradeScale] = useState<GradeScale>('4-10');

  const stageTopRef = useRef<HTMLDivElement | null>(null);
  const stepTabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const textareaRefs = useRef<Record<string, HTMLTextAreaElement | null>>({});
  const selectionByQId = useRef<Record<string, { start: number; end: number }>>({});

  const formulaKeyboardPreset = resolveFormulaKeyboardPreset(unitId);
  const [activeKeyboardQId, setActiveKeyboardQId] = useState<string | null>(null);

  const [singleAnswers, setSingleAnswers] = useState<Record<string, number>>({});
  const [multiAnswers, setMultiAnswers] = useState<Record<string, number[]>>({});
  const [openAnswers, setOpenAnswers] = useState<Record<string, string>>({});
  const [openChecked, setOpenChecked] = useState<Record<string, boolean>>({});
  const [openManualOverrides, setOpenManualOverrides] = useState<
    Record<string, number>
  >({});

  const [diagramAnswers, setDiagramAnswers] = useState<
    Record<string, Record<string, string>>
  >({});
  const [activePinByTask, setActivePinByTask] = useState<Record<string, string>>(
    {}
  );
  const [hintVisibleByTask, setHintVisibleByTask] = useState<
    Record<string, boolean>
  >({});

  // Unified pointer drag state for diagram labeling (supports mouse + touch)
  const [dragState, setDragState] = useState<{
    taskId: string;
    label: string;
    clientX: number;
    clientY: number;
    hoveredPinId: string | null;
  } | null>(null);
  const dragCandidateRef = useRef<{
    taskId: string;
    label: string;
    startX: number;
    startY: number;
    active: boolean;
  } | null>(null);
  const suppressChipClickRef = useRef(false);

  const [attempts, setAttempts] = useState<PracticeAttemptRecord[]>(() =>
    loadSavedAttempts()
  );
  const [savedForCurrentRun, setSavedForCurrentRun] = useState(false);

  const activeVariant = useMemo(
    () =>
      allVariants.find((v) => v.id === selectedVariantId) || allVariants[0],
    [allVariants, selectedVariantId]
  );

  const isOpenSectionsOnly = isVariantOpenSectionsOnly(activeVariant);
  const activeStepMeta = isOpenSectionsOnly
    ? OPEN_SECTIONS_STEP_META
    : STANDARD_STEP_META;

  const scrollToStageTop = useCallback(() => {
    requestAnimationFrame(() => {
      stageTopRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    });
  }, []);

  const resetCurrentAttempt = (targetVariant?: PracticeTestVariant) => {
    const nextIsOpenOnly = isVariantOpenSectionsOnly(
      targetVariant || activeVariant
    );
    setSingleAnswers({});
    setMultiAnswers({});
    setOpenAnswers({});
    setOpenChecked({});
    setOpenManualOverrides({});
    setActiveKeyboardQId(null);
    setDiagramAnswers({});
    setActivePinByTask({});
    setHintVisibleByTask({});
    setSavedForCurrentRun(false);
    setStepDirection(-1);
    setStep(nextIsOpenOnly ? 'rechnungen' : 'single');
    scrollToStageTop();
  };

  useEffect(() => {
    setCustomMixVariants([]);
    const firstVar = variants[0];
    setSelectedVariantId(firstVar?.id || '');
    setSingleAnswers({});
    setMultiAnswers({});
    setOpenAnswers({});
    setOpenChecked({});
    setOpenManualOverrides({});
    setActiveKeyboardQId(null);
    setDiagramAnswers({});
    setActivePinByTask({});
    setHintVisibleByTask({});
    setSavedForCurrentRun(false);
    setStep(isVariantOpenSectionsOnly(firstVar) ? 'rechnungen' : 'single');
  }, [normalizedUnitId, variants]);

  const handleSelectVariant = (id: string) => {
    const chosen = allVariants.find((v) => v.id === id);
    setSelectedVariantId(id);
    resetCurrentAttempt(chosen);
  };

  const handleGenerateNewMix = () => {
    const nextSeed = customMixVariants.length + 2;
    const newVar = createRandomizedVariantFromPool(variants, nextSeed);
    setCustomMixVariants((prev) => [...prev, newVar]);
    setSelectedVariantId(newVar.id);
    resetCurrentAttempt(newVar);
  };

  const toggleMultiOption = (questionId: string, optionIdx: number) => {
    setMultiAnswers((prev) => {
      const current = prev[questionId] || [];
      const exists = current.includes(optionIdx);
      const next = exists
        ? current.filter((i) => i !== optionIdx)
        : [...current, optionIdx];
      return { ...prev, [questionId]: next };
    });
  };

  const assignLabelToPin = useCallback(
    (taskId: string, pinId: string, label: string) => {
      const task = activeVariant.diagramTasks.find((t) => t.id === taskId);
      if (!task) return;

      setDiagramAnswers((prev) => {
        const nextTaskMap = {
          ...(prev[taskId] || {}),
          [pinId]: label,
        };
        const nextEmptyPin = task.pins.find((p) => !nextTaskMap[p.id]);
        if (nextEmptyPin) {
          setActivePinByTask((pPrev) => ({
            ...pPrev,
            [taskId]: nextEmptyPin.id,
          }));
        } else {
          setActivePinByTask((pPrev) => ({ ...pPrev, [taskId]: pinId }));
        }
        return {
          ...prev,
          [taskId]: nextTaskMap,
        };
      });
    },
    [activeVariant.diagramTasks]
  );

  const assignDiagramLabel = (taskId: string, label: string) => {
    const task = activeVariant.diagramTasks.find((t) => t.id === taskId);
    if (!task) return;
    const currentPinId =
      activePinByTask[taskId] ||
      task.pins.find((p) => !diagramAnswers[taskId]?.[p.id])?.id ||
      task.pins[0]?.id;
    if (!currentPinId) return;

    assignLabelToPin(taskId, currentPinId, label);
  };

  const clearDiagramPin = (taskId: string, pinId: string) => {
    setDiagramAnswers((prev) => {
      const copy = { ...(prev[taskId] || {}) };
      delete copy[pinId];
      return { ...prev, [taskId]: copy };
    });
    setActivePinByTask((prev) => ({ ...prev, [taskId]: pinId }));
  };

  const findDropPinAtPoint = useCallback(
    (taskId: string, clientX: number, clientY: number): string | null => {
      const targets = document.querySelectorAll<HTMLElement>(
        `[data-drop-task="${taskId}"][data-drop-pin]`
      );
      let bestPinId: string | null = null;
      let bestDist = Infinity;

      targets.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const pad = el.tagName === 'BUTTON' ? 22 : 6;
        if (
          clientX >= rect.left - pad &&
          clientX <= rect.right + pad &&
          clientY >= rect.top - pad &&
          clientY <= rect.bottom + pad
        ) {
          const cx = (rect.left + rect.right) / 2;
          const cy = (rect.top + rect.bottom) / 2;
          const dist = Math.hypot(clientX - cx, clientY - cy);
          if (dist < bestDist) {
            bestDist = dist;
            bestPinId = el.getAttribute('data-drop-pin');
          }
        }
      });

      return bestPinId;
    },
    []
  );

  const startLabelPointerDrag = (
    e: React.PointerEvent<HTMLButtonElement>,
    taskId: string,
    label: string
  ) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    dragCandidateRef.current = {
      taskId,
      label,
      startX: e.clientX,
      startY: e.clientY,
      active: false,
    };
  };

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const candidate = dragCandidateRef.current;
      if (!candidate) return;
      const dist = Math.hypot(
        e.clientX - candidate.startX,
        e.clientY - candidate.startY
      );
      if (!candidate.active && dist < 7) return;

      candidate.active = true;
      const hoveredPinId = findDropPinAtPoint(
        candidate.taskId,
        e.clientX,
        e.clientY
      );
      setDragState({
        taskId: candidate.taskId,
        label: candidate.label,
        clientX: e.clientX,
        clientY: e.clientY,
        hoveredPinId,
      });
    };

    const onPointerUp = (e: PointerEvent) => {
      const candidate = dragCandidateRef.current;
      if (!candidate) return;
      dragCandidateRef.current = null;

      if (candidate.active) {
        suppressChipClickRef.current = true;
        window.setTimeout(() => {
          suppressChipClickRef.current = false;
        }, 80);

        const targetPinId = findDropPinAtPoint(
          candidate.taskId,
          e.clientX,
          e.clientY
        );
        if (targetPinId) {
          assignLabelToPin(candidate.taskId, targetPinId, candidate.label);
        }
      }
      setDragState(null);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, [assignLabelToPin, findDropPinAtPoint]);

  const scores = useMemo(() => {
    // 1. Single Choice (1 pt each)
    let singleScore = 0;
    const singleMax = activeVariant.singleChoice.length;
    activeVariant.singleChoice.forEach((q) => {
      if (singleAnswers[q.id] === q.correctIndex) singleScore += 1;
    });

    // 2. Multiple Answer (2 pts each, fair proportional rubric)
    let multiScore = 0;
    const multiMax = activeVariant.multipleAnswer.length * 2;
    activeVariant.multipleAnswer.forEach((q) => {
      const chosen = multiAnswers[q.id] || [];
      if (chosen.length === 0) return;
      let correctChoices = 0;
      q.options.forEach((_, idx) => {
        const isCorrectOption = q.correctIndices.includes(idx);
        const isChosen = chosen.includes(idx);
        if (isCorrectOption === isChosen) {
          correctChoices += 1;
        }
      });
      const ratio = Math.max(0, (correctChoices / q.options.length - 0.25) / 0.75);
      multiScore += Math.round(ratio * 2 * 2) / 2;
    });

    // 3. Open Questions (and optional section breakdown)
    let openScore = 0;
    let openMax = 0;
    let rechnungenScore = 0;
    let rechnungenMax = 0;
    let theorieScore = 0;
    let theorieMax = 0;
    let beispieleScore = 0;
    let beispieleMax = 0;

    const openEvaluations = activeVariant.openQuestions.map((q) => {
      openMax += q.maxPoints;
      const evalRes = evaluateOpenQuestion(q, openAnswers[q.id] || '');
      const effectivePoints =
        openManualOverrides[q.id] !== undefined
          ? openManualOverrides[q.id]
          : evalRes.autoPoints;
      openScore += effectivePoints;
      if (q.section === 'rechnungen') {
        rechnungenScore += effectivePoints;
        rechnungenMax += q.maxPoints;
      } else if (q.section === 'theorie') {
        theorieScore += effectivePoints;
        theorieMax += q.maxPoints;
      } else if (q.section === 'beispiele') {
        beispieleScore += effectivePoints;
        beispieleMax += q.maxPoints;
      }
      return {
        question: q,
        ...evalRes,
        effectivePoints,
      };
    });

    // 4. Diagram Labeling (1 pt per pin)
    let diagramScore = 0;
    let diagramMax = 0;
    activeVariant.diagramTasks.forEach((task) => {
      diagramMax += task.pins.length;
      const taskAns = diagramAnswers[task.id] || {};
      task.pins.forEach((pin) => {
        if (taskAns[pin.id] === pin.correctLabel) diagramScore += 1;
      });
    });

    const totalScore =
      Math.round((singleScore + multiScore + openScore + diagramScore) * 2) / 2;
    const maxScore = singleMax + multiMax + openMax + diagramMax;
    const percent =
      maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;

    return {
      singleScore,
      singleMax,
      multiScore,
      multiMax,
      openScore,
      openMax,
      rechnungenScore,
      rechnungenMax,
      theorieScore,
      theorieMax,
      beispieleScore,
      beispieleMax,
      openEvaluations,
      diagramScore,
      diagramMax,
      totalScore,
      maxScore,
      percent,
    };
  }, [
    activeVariant,
    singleAnswers,
    multiAnswers,
    openAnswers,
    openManualOverrides,
    diagramAnswers,
  ]);

  const gradeInfo = useMemo(
    () => computeGradeInfo(scores.percent, gradeScale, !isOpenSectionsOnly),
    [scores.percent, gradeScale, isOpenSectionsOnly]
  );

  const finalizeAndShowResult = () => {
    setStep('result');
    if (!savedForCurrentRun) {
      const record: PracticeAttemptRecord = {
        id: `${normalizedUnitId}-${activeVariant.id}-${Date.now()}`,
        unitId: normalizedUnitId,
        variantId: activeVariant.id,
        variantTitle: activeVariant.title,
        completedAtIso: new Date().toISOString(),
        totalScore: scores.totalScore,
        maxScore: scores.maxScore,
        percent: scores.percent,
        gradeLabel: gradeInfo.gradeText,
      };
      const next = [record, ...attempts].slice(0, 16);
      setAttempts(next);
      setSavedForCurrentRun(true);
      try {
        localStorage.setItem(ATTEMPTS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // storage optional
      }
      notifyProgressUpdated();
    }
  };

  const unitAttempts = useMemo(
    () =>
      attempts
        .filter((a) => (a.unitId || 'anatomie-knochen-1') === normalizedUnitId)
        .slice(0, 8),
    [attempts, normalizedUnitId]
  );

  const currentStepIdx = Math.max(
    0,
    activeStepMeta.findIndex((s) => s.id === step)
  );

  const navigateToStep = (nextStep: TestStep) => {
    const nextIdx = activeStepMeta.findIndex((s) => s.id === nextStep);
    setStepDirection(nextIdx >= currentStepIdx ? 1 : -1);
    if (nextStep === 'result') {
      finalizeAndShowResult();
    } else {
      setStep(nextStep);
    }
    scrollToStageTop();
    const tabEl = stepTabRefs.current[nextStep];
    const tabListEl = tabEl?.parentElement;
    if (tabEl && tabListEl) {
      const targetLeft =
        tabEl.offsetLeft - tabListEl.clientWidth / 2 + tabEl.clientWidth / 2;
      tabListEl.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
    }
  };

  const goNextStep = () => {
    if (currentStepIdx < activeStepMeta.length - 1) {
      navigateToStep(activeStepMeta[currentStepIdx + 1].id);
    }
  };

  const goPrevStep = () => {
    if (currentStepIdx > 0) {
      navigateToStep(activeStepMeta[currentStepIdx - 1].id);
    }
  };

  const rechnungenQuestions = useMemo(
    () => activeVariant.openQuestions.filter((q) => q.section === 'rechnungen'),
    [activeVariant.openQuestions]
  );
  const theorieQuestions = useMemo(
    () => activeVariant.openQuestions.filter((q) => q.section === 'theorie'),
    [activeVariant.openQuestions]
  );
  const beispieleQuestions = useMemo(
    () => activeVariant.openQuestions.filter((q) => q.section === 'beispiele'),
    [activeVariant.openQuestions]
  );

  const singleAnsweredCount = activeVariant.singleChoice.filter(
    (q) => singleAnswers[q.id] !== undefined
  ).length;
  const multiAnsweredCount = activeVariant.multipleAnswer.filter(
    (q) => (multiAnswers[q.id]?.length || 0) > 0
  ).length;
  const openAnsweredCount = activeVariant.openQuestions.filter(
    (q) => (openAnswers[q.id] || '').trim().length > 0
  ).length;
  const rechnungenAnsweredCount = rechnungenQuestions.filter(
    (q) => (openAnswers[q.id] || '').trim().length > 0
  ).length;
  const theorieAnsweredCount = theorieQuestions.filter(
    (q) => (openAnswers[q.id] || '').trim().length > 0
  ).length;
  const beispieleAnsweredCount = beispieleQuestions.filter(
    (q) => (openAnswers[q.id] || '').trim().length > 0
  ).length;
  const diagramPinsTotal = activeVariant.diagramTasks.reduce(
    (sum, t) => sum + t.pins.length,
    0
  );
  const diagramPinsAnswered = activeVariant.diagramTasks.reduce(
    (sum, t) =>
      sum + t.pins.filter((p) => Boolean(diagramAnswers[t.id]?.[p.id])).length,
    0
  );

  return (
    <div className="space-y-6 min-w-0 w-full">
      {/* Variant Selection + Endless Generator */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-4 min-w-0">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
          <div>
            <p className="text-xs font-semibold text-[#0d9488]">
              Prüfungs-Simulator mit Noten-Auswertung
            </p>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0b2545] mt-0.5">
              Probetests wählen oder neu mischen
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={handleGenerateNewMix}
              className="inline-flex items-center justify-center gap-1.5 px-4 min-h-[44px] rounded-xl bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Neuen Zufalls-Probetest mischen</span>
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => resetCurrentAttempt()}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 min-h-[44px] rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Test neu starten</span>
            </motion.button>
          </div>
        </div>

        <div className="flex overflow-x-auto no-scrollbar md:grid md:grid-cols-3 gap-3 -mx-1 px-1 md:mx-0 md:px-0">
          {allVariants.map((variant) => {
            const active = variant.id === activeVariant.id;
            const variantIsOpenOnly = isVariantOpenSectionsOnly(variant);
            return (
              <motion.button
                key={variant.id}
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={() => handleSelectVariant(variant.id)}
                className={`min-w-[260px] md:min-w-0 text-left rounded-xl p-3.5 sm:p-4 border transition-colors cursor-pointer shrink-0 ${
                  active
                    ? 'bg-[#0b2545] text-white border-[#0b2545] shadow-xs'
                    : 'bg-slate-50 text-[#0b2545] border-slate-200 hover:border-[#0d9488]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs font-mono tabular-nums opacity-80 mb-1">
                  <span>~{variant.estimatedMinutes} Min.</span>
                  <span>
                    {variantIsOpenOnly
                      ? `${variant.openQuestions.length} Offene Aufgaben`
                      : `${
                          variant.singleChoice.length +
                          variant.multipleAnswer.length +
                          variant.openQuestions.length
                        } Aufgaben + ${variant.diagramTasks.length} Grafiken`}
                  </span>
                </div>
                <div className="font-display font-bold text-sm leading-snug">
                  {variant.title}
                </div>
                <p
                  className={`text-xs mt-1 line-clamp-2 ${
                    active ? 'text-white/80' : 'text-slate-600'
                  }`}
                >
                  {variant.subtitle}
                </p>
              </motion.button>
            );
          })}
        </div>

        {/* Comfort-Step Test Progress Rail (Auto-scroll anchor when changing steps) */}
        <div
          ref={stageTopRef}
          className={`scroll-mt-16 md:scroll-mt-32 flex overflow-x-auto no-scrollbar sm:grid ${
            activeStepMeta.length === 4 ? 'sm:grid-cols-4' : 'sm:grid-cols-5'
          } gap-2 pt-3 border-t border-slate-100 -mx-1 px-1 sm:mx-0 sm:px-0`}
          role="tablist"
          aria-label="Test-Abschnitte"
        >
          {activeStepMeta.map((s) => {
            const active = step === s.id;
            const countLabel =
              s.id === 'single'
                ? `${singleAnsweredCount}/${activeVariant.singleChoice.length}`
                : s.id === 'multi'
                ? `${multiAnsweredCount}/${activeVariant.multipleAnswer.length}`
                : s.id === 'open'
                ? `${openAnsweredCount}/${activeVariant.openQuestions.length}`
                : s.id === 'rechnungen'
                ? `${rechnungenAnsweredCount}/${rechnungenQuestions.length}`
                : s.id === 'theorie'
                ? `${theorieAnsweredCount}/${theorieQuestions.length}`
                : s.id === 'beispiele'
                ? `${beispieleAnsweredCount}/${beispieleQuestions.length}`
                : s.id === 'diagram'
                ? `${diagramPinsAnswered}/${diagramPinsTotal}`
                : `${scores.percent}%`;

            return (
              <motion.button
                key={s.id}
                ref={(el) => {
                  stepTabRefs.current[s.id] = el;
                }}
                type="button"
                role="tab"
                aria-selected={active}
                whileTap={{ scale: 0.97 }}
                onClick={() => navigateToStep(s.id)}
                className={`px-3 min-h-[44px] rounded-xl border text-left transition-colors cursor-pointer shrink-0 whitespace-nowrap ${
                  active
                    ? 'bg-emerald-50 border-[#0d9488] text-[#0b2545] shadow-xs'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums text-[#0d9488] font-semibold">
                  <span>{s.label}</span>
                  <span>{countLabel}</span>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Animated Horizontal Slide Stage for All Test Parts */}
      <div className="overflow-x-hidden">
        <AnimatePresence mode="wait" custom={stepDirection}>
          <motion.div
            key={step}
            custom={stepDirection}
            initial={{ opacity: 0, x: stepDirection * 56 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -stepDirection * 56 }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
          >

      {/* STEP 1: Single Choice (10 questions) */}
      {step === 'single' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <h4 className="font-display text-lg font-bold text-[#0b2545]">
              Teil 1 · Single Choice ({activeVariant.singleChoice.length} Fragen)
            </h4>
            <p className="text-sm text-slate-600 mt-0.5">
              Genau eine Antwortmöglichkeit ist richtig (1 Punkt pro Frage).
            </p>
          </div>

          {activeVariant.singleChoice.map((q, idx) => {
            const selected = singleAnswers[q.id];
            return (
              <article
                key={q.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <h5 className="font-display font-bold text-base text-[#0b2545]">
                    <span className="font-mono text-[#0d9488] mr-2">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    {q.prompt}
                  </h5>
                  <span className="font-mono text-xs text-slate-400 shrink-0 tabular-nums">
                    1 Pkt.
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  {q.options.map((opt, optIdx) => {
                    const isPicked = selected === optIdx;
                    return (
                      <motion.button
                        key={optIdx}
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        animate={{
                          scale: isPicked ? [0.97, 1.015, 1] : 1,
                        }}
                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                        onClick={() =>
                          setSingleAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                        }
                        className={`text-left px-3.5 sm:px-4 py-3 min-h-[48px] rounded-xl border text-sm font-medium transition-colors cursor-pointer flex items-center gap-3 ${
                          isPicked
                            ? 'bg-[#0b2545] text-white border-[#0b2545] shadow-sm ring-2 ring-[#0d9488]/30'
                            : 'bg-slate-50/70 text-slate-800 border-slate-200 hover:border-[#0d9488] hover:bg-white'
                        }`}
                      >
                        <motion.span
                          animate={{ scale: isPicked ? [0.85, 1.12, 1] : 1 }}
                          transition={{ duration: 0.22 }}
                          className={`w-7 h-7 rounded-full border text-xs font-mono font-bold flex items-center justify-center shrink-0 transition-colors ${
                            isPicked
                              ? 'bg-[#0d9488] border-[#0d9488] text-white'
                              : 'bg-white border-slate-300 text-slate-600'
                          }`}
                        >
                          {String.fromCharCode(65 + optIdx)}
                        </motion.span>
                        <span className="leading-snug">{opt}</span>
                      </motion.button>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* STEP 2: Multiple Answer (10 questions) */}
      {step === 'multi' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5">
            <h4 className="font-display text-lg font-bold text-[#0b2545]">
              Teil 2 · Multiple Answer ({activeVariant.multipleAnswer.length} Fragen)
            </h4>
            <p className="text-sm text-slate-600 mt-0.5">
              Wähle alle zutreffenden Aussagen aus (bis zu 2 Punkte pro Frage, faire Teilpunkte).
            </p>
          </div>

          {activeVariant.multipleAnswer.map((q, idx) => {
            const chosen = multiAnswers[q.id] || [];
            return (
              <article
                key={q.id}
                className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <h5 className="font-display font-bold text-base text-[#0b2545]">
                    <span className="font-mono text-[#0d9488] mr-2">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    {q.prompt}
                  </h5>
                  <span className="font-mono text-xs text-slate-400 shrink-0 tabular-nums">
                    2 Pkt.
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  {q.options.map((opt, optIdx) => {
                    const isChecked = chosen.includes(optIdx);
                    return (
                      <motion.button
                        key={optIdx}
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        animate={{
                          scale: isChecked ? [0.97, 1.015, 1] : 1,
                        }}
                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                        onClick={() => toggleMultiOption(q.id, optIdx)}
                        className={`text-left px-3.5 sm:px-4 py-3 min-h-[48px] rounded-xl border text-sm font-medium transition-colors cursor-pointer flex items-center gap-3 ${
                          isChecked
                            ? 'bg-emerald-50 text-[#0b2545] border-[#0d9488] shadow-xs ring-2 ring-[#0d9488]/20'
                            : 'bg-slate-50/70 text-slate-800 border-slate-200 hover:border-[#0d9488] hover:bg-white'
                        }`}
                      >
                        <motion.span
                          animate={{ scale: isChecked ? [0.8, 1.15, 1] : 1 }}
                          transition={{ duration: 0.2 }}
                          className={`w-6 h-6 rounded-md border flex items-center justify-center shrink-0 text-xs font-bold transition-colors ${
                            isChecked
                              ? 'bg-[#0d9488] border-[#0d9488] text-white'
                              : 'bg-white border-slate-300 text-transparent'
                          }`}
                        >
                          ✓
                        </motion.span>
                        <span className="leading-snug">{opt}</span>
                      </motion.button>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* STEP 3 OR SECTIONED OPEN STEPS (Rechnungen / Theoriefragen / Beispiele) */}
      {(step === 'open' ||
        step === 'rechnungen' ||
        step === 'theorie' ||
        step === 'beispiele') && (() => {
        const isMathUnit = Boolean(unitId?.startsWith('mathe-'));
        const sectionConfig =
          step === 'rechnungen'
            ? {
                title: `Sektion 1 · Rechnungen (${rechnungenQuestions.length} Aufgaben)`,
                description: isMathUnit
                  ? 'Schreibe deinen Ansatz, Umformungen (Bogenmaß π / Grad °) und alle Lösungen im Grundbereich auf. Nutze bei Bedarf die Trigonometrie-Tastatur direkt unter dem Eingabefeld.'
                  : 'Schreibe Formelansatz, Einheitenumrechnung (m, kg, s, RAD-Modus) und Zwischenschritte frei auf. Nutze die Formel- & Einheiten-Tastatur direkt unter dem Eingabefeld.',
                placeholder: isMathUnit
                  ? 'Formelansatz, Symmetrie-Schritt (z. B. x₂ = π − x₁) und Ergebnisse notieren...'
                  : 'Formel aufschreiben, Zahlen in SI-Einheiten einsetzen und Ergebnis mit Einheit notieren...',
                checkBtnLabel: 'Antwort prüfen & Rechenweg zeigen',
                solutionHeading: 'Rechenweg & Musterlösung:',
                questions: rechnungenQuestions,
              }
            : step === 'theorie'
            ? {
                title: `Sektion 2 · Theoriefragen (${theorieQuestions.length} Aufgaben)`,
                description: isMathUnit
                  ? 'Erkläre mathematische Begriffe, Definitions-/Wertebereiche und Symmetriegesetze frei in eigenen Worten. Der Kriterien-Abgleich prüft deine Fachbegriffe und zeigt die Musterlösung.'
                  : 'Erkläre physikalische Begriffe, Zusammenhänge und Herleitungen frei in eigenen Worten. Der Kriterien-Abgleich prüft deine Schlüsselbegriffe und zeigt die Musterlösung.',
                placeholder: isMathUnit
                  ? 'Erkläre den mathematischen Zusammenhang präzise mit Fachbegriffen...'
                  : 'Erkläre den physikalischen Zusammenhang präzise mit Fachbegriffen...',
                checkBtnLabel: 'Antwort automatisch prüfen & Musterlösung zeigen',
                solutionHeading: 'Musterlösung zum Abgleich:',
                questions: theorieQuestions,
              }
            : step === 'beispiele'
            ? {
                title: `Sektion 3 · Rechen- & Praxisbeispiele (${beispieleQuestions.length} Aufgaben)`,
                description: isMathUnit
                  ? 'Wende Summensätze, Termumformungen und allgemeine Sinusfunktionen Schritt für Schritt auf konkrete Rechenbeispiele und Anwendungsaufgaben an.'
                  : 'Wende Schwingungs- und Wellengesetze auf konkrete Alltags- und Technikbeispiele an (Stoßdämpfer, Schaukel, Pendeluhr, Gitarrensaite, Seilwelle, Brücke).',
                placeholder: isMathUnit
                  ? 'Zerlege den Winkel oder stelle den Term Schritt für Schritt um...'
                  : 'Ordne das Beispiel physikalisch ein und begründe Ursache und Wirkung...',
                checkBtnLabel: 'Antwort prüfen & Musterlösung zeigen',
                solutionHeading: 'Musterlösung zum Abgleich:',
                questions: beispieleQuestions,
              }
            : {
                title: `Teil 3 · Offene Fragen mit Korrektur-Methode (${activeVariant.openQuestions.length} Fragen)`,
                description:
                  'Formuliere deine Antwort frei. Klicke danach auf „Antwort automatisch prüfen“ — unser Schlüsselwort-Abgleich erkennt deine Fachbegriffe und zeigt dir die Musterlösung zum fairen Nachjustieren.',
                placeholder:
                  'Schreibe hier deine Antwort in eigenen Worten und mit Fachbegriffen...',
                checkBtnLabel: 'Antwort automatisch prüfen & Musterlösung zeigen',
                solutionHeading: 'Musterlösung zum Abgleich:',
                questions: activeVariant.openQuestions,
              };

        const syncCursorRef = (qId: string, el: HTMLTextAreaElement) => {
          selectionByQId.current[qId] = {
            start: el.selectionStart ?? el.value.length,
            end: el.selectionEnd ?? el.value.length,
          };
        };

        const applyInsertToQuestion = (
          qId: string,
          token: string,
          cursorOffset = 0
        ) => {
          const current = openAnswers[qId] || '';
          const el = textareaRefs.current[qId];
          const sel = selectionByQId.current[qId] ?? {
            start: el?.selectionStart ?? current.length,
            end: el?.selectionEnd ?? current.length,
          };
          const { nextText, nextCursor } = insertTokenAtSelection(
            current,
            sel.start,
            sel.end,
            token,
            cursorOffset
          );
          setOpenAnswers((prev) => ({ ...prev, [qId]: nextText }));
          selectionByQId.current[qId] = { start: nextCursor, end: nextCursor };
          requestAnimationFrame(() => {
            const target = textareaRefs.current[qId];
            if (target) {
              target.focus();
              target.setSelectionRange(nextCursor, nextCursor);
            }
          });
        };

        const applyBackspaceToQuestion = (qId: string) => {
          const current = openAnswers[qId] || '';
          const el = textareaRefs.current[qId];
          const sel = selectionByQId.current[qId] ?? {
            start: el?.selectionStart ?? current.length,
            end: el?.selectionEnd ?? current.length,
          };
          const { nextText, nextCursor } = deleteAtSelection(
            current,
            sel.start,
            sel.end
          );
          setOpenAnswers((prev) => ({ ...prev, [qId]: nextText }));
          selectionByQId.current[qId] = { start: nextCursor, end: nextCursor };
          requestAnimationFrame(() => {
            const target = textareaRefs.current[qId];
            if (target) {
              target.focus();
              target.setSelectionRange(nextCursor, nextCursor);
            }
          });
        };

        return (
          <div className="space-y-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5">
              <h4 className="font-display text-lg font-bold text-[#0b2545]">
                {sectionConfig.title}
              </h4>
              <p className="text-sm text-slate-600 mt-0.5">
                {sectionConfig.description}
              </p>
            </div>

            {sectionConfig.questions.map((q, idx) => {
              const answer = openAnswers[q.id] || '';
              const evalRes = evaluateOpenQuestion(q, answer);
              const isChecked = Boolean(openChecked[q.id]);
              const isKeyboardOpen =
                Boolean(formulaKeyboardPreset) && activeKeyboardQId === q.id;
              const effective =
                openManualOverrides[q.id] !== undefined
                  ? openManualOverrides[q.id]
                  : evalRes.autoPoints;

              return (
                <article
                  key={q.id}
                  className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h5 className="font-display font-bold text-base text-[#0b2545]">
                      <span className="font-mono text-[#0d9488] mr-2">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      <RichMathText text={q.prompt} />
                    </h5>
                    <span className="font-mono text-xs text-slate-500 shrink-0 tabular-nums">
                      max. {q.maxPoints} Pkt.
                    </span>
                  </div>

                  <textarea
                    ref={(el) => {
                      textareaRefs.current[q.id] = el;
                    }}
                    rows={4}
                    value={answer}
                    onFocus={(e) => {
                      syncCursorRef(q.id, e.currentTarget);
                      if (formulaKeyboardPreset) {
                        setActiveKeyboardQId(q.id);
                      }
                    }}
                    onClick={(e) => syncCursorRef(q.id, e.currentTarget)}
                    onKeyUp={(e) => syncCursorRef(q.id, e.currentTarget)}
                    onSelect={(e) => syncCursorRef(q.id, e.currentTarget)}
                    onChange={(e) => {
                      syncCursorRef(q.id, e.currentTarget);
                      setOpenAnswers((prev) => ({
                        ...prev,
                        [q.id]: e.target.value,
                      }));
                    }}
                    placeholder={sectionConfig.placeholder}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-[#0d9488] focus:outline-none p-3.5 text-sm text-slate-800 leading-relaxed"
                  />

                  {isKeyboardOpen && formulaKeyboardPreset && (
                    <FormulaKeyboardBar
                      preset={formulaKeyboardPreset}
                      questionNumberLabel={`Aufgabe ${String(idx + 1).padStart(2, '0')}`}
                      onInsert={(token, offset) =>
                        applyInsertToQuestion(q.id, token, offset)
                      }
                      onBackspace={() => applyBackspaceToQuestion(q.id)}
                      onClose={() => setActiveKeyboardQId(null)}
                    />
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        onClick={() =>
                          setOpenChecked((prev) => ({
                            ...prev,
                            [q.id]: !isChecked,
                          }))
                        }
                        className="inline-flex items-center gap-2 px-4 min-h-[44px] rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-[#0b2545] cursor-pointer"
                      >
                        <Eye className="w-4 h-4 text-[#0d9488]" />
                        <span>
                          {isChecked
                            ? 'Korrektur ausblenden'
                            : sectionConfig.checkBtnLabel}
                        </span>
                      </motion.button>

                      {formulaKeyboardPreset && (
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.97 }}
                          onClick={() => {
                            if (isKeyboardOpen) {
                              setActiveKeyboardQId(null);
                            } else {
                              setActiveKeyboardQId(q.id);
                              requestAnimationFrame(() => {
                                textareaRefs.current[q.id]?.focus();
                              });
                            }
                          }}
                          className={`inline-flex items-center gap-1.5 px-3.5 min-h-[44px] rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                            isKeyboardOpen
                              ? 'bg-[#0b2545] text-white border-[#0b2545]'
                              : 'bg-emerald-50/70 border-[#0d9488]/40 text-[#0f766e] hover:bg-emerald-50'
                          }`}
                        >
                          <Keyboard className="w-4 h-4" />
                          <span>
                            {isKeyboardOpen
                              ? 'Formel-Tastatur ausblenden'
                              : formulaKeyboardPreset === 'physics'
                              ? 'Formel- & Einheiten-Tastatur'
                              : 'Formel-Tastatur'}
                          </span>
                        </motion.button>
                      )}
                    </div>

                    {isChecked && (
                      <span className="font-mono text-xs font-bold text-[#0b2545] tabular-nums">
                        Erkannt: {effective} / {q.maxPoints} Pkt.
                      </span>
                    )}
                  </div>

                  <AnimatePresence initial={false}>
                    {isChecked && (
                      <motion.div
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                        className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3"
                      >
                        <div>
                          <div className="text-xs font-bold text-[#0b2545] mb-2">
                            Automatischer Kriterien-Abgleich:
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {q.keywords.map((kw) => {
                              const hit = evalRes.matchedLabels.includes(
                                kw.label
                              );
                              return (
                                <div
                                  key={kw.label}
                                  className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-medium ${
                                    hit
                                      ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                                      : 'bg-white border-slate-200 text-slate-600'
                                  }`}
                                >
                                  {hit ? (
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                  ) : (
                                    <XCircle className="w-4 h-4 text-slate-400 shrink-0" />
                                  )}
                                  <span className="flex-1">
                                    <RichMathText text={kw.label} />
                                  </span>
                                  <span className="font-mono tabular-nums">
                                    +{kw.points}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        <div className="pt-3 border-t border-slate-200">
                          <div className="text-xs font-bold text-[#0d9488] mb-1">
                            {sectionConfig.solutionHeading}
                          </div>
                          <div className="text-sm text-slate-800 leading-relaxed">
                            <RichMathText text={q.sampleAnswer} />
                          </div>
                        </div>

                        {/* Transparent Self-Correction Fine-Tuning */}
                        <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-2 text-xs text-slate-600">
                            <SlidersHorizontal className="w-4 h-4 text-[#0d9488]" />
                            <span>
                              Anders formuliert, aber inhaltlich richtig? Punkte fair anpassen:
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <input
                              type="range"
                              min={0}
                              max={q.maxPoints}
                              step={0.5}
                              value={effective}
                              onChange={(e) =>
                                setOpenManualOverrides((prev) => ({
                                  ...prev,
                                  [q.id]: Number(e.target.value),
                                }))
                              }
                              aria-label={`Punkte für Frage ${idx + 1}`}
                              className="w-28 accent-[#0d9488] cursor-pointer"
                            />
                            <span className="font-mono text-xs font-bold text-[#0b2545] tabular-nums w-16 text-right">
                              {effective} / {q.maxPoints}
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </article>
              );
            })}
          </div>
        );
      })()}

      {/* STEP 4: Interactive Diagram Labeling (Tap OR Drag-and-Drop onto Pins) */}
      {step === 'diagram' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h4 className="font-display text-lg font-bold text-[#0b2545]">
                {unitId?.startsWith('physik-')
                  ? 'Teil 4 · Bilder & Physik-Grafiken beschriften'
                  : 'Teil 4 · Bilder & Anatomie-Grafiken beschriften'}
              </h4>
              <p className="text-sm text-slate-600 mt-0.5">
                Ziehe einen Begriff direkt auf eine Nummer auf der Grafik — oder tippe erst auf einen Punkt und wähle dann den Fachbegriff aus.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-emerald-200 bg-emerald-50/70 text-xs font-mono font-bold text-[#0b2545] tabular-nums shrink-0 self-start sm:self-center">
              <span>{diagramPinsAnswered}/{diagramPinsTotal}</span>
              <span className="font-sans font-semibold text-[#0f766e]">Markierungen gesetzt</span>
            </div>
          </div>

          {activeVariant.diagramTasks.map((task) => {
            const taskAnswers = diagramAnswers[task.id] || {};
            const activePinId =
              activePinByTask[task.id] || task.pins[0]?.id || null;
            const activePin =
              task.pins.find((p) => p.id === activePinId) || task.pins[0];
            const showHint = Boolean(hintVisibleByTask[task.id]);
            const taskHoveredPinId =
              dragState?.taskId === task.id ? dragState.hoveredPinId : null;

            return (
              <div
                key={task.id}
                className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <h5 className="font-display text-lg font-bold text-[#0b2545]">
                      {task.title}
                    </h5>
                    <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                      {task.instruction}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setHintVisibleByTask((prev) => ({
                        ...prev,
                        [task.id]: !showHint,
                      }))
                    }
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-[#0b2545] cursor-pointer shrink-0 self-start sm:self-auto"
                  >
                    <HelpCircle className="w-3.5 h-3.5 text-[#0d9488]" />
                    <span>{showHint ? 'Hinweis ausblenden' : 'Tipp anzeigen'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start min-w-0">
                  <div className="lg:col-span-7 min-w-0">
                    <BoneDiagramCanvas
                      task={task}
                      answers={taskAnswers}
                      activePinId={activePinId}
                      hoveredPinId={taskHoveredPinId}
                      onSelectPin={(pinId) =>
                        setActivePinByTask((prev) => ({ ...prev, [task.id]: pinId }))
                      }
                      showResults={false}
                    />
                  </div>

                  <div className="lg:col-span-5 space-y-4 min-w-0">
                    {activePin && (
                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 sm:p-4">
                        <div className="text-xs font-semibold text-[#0d9488]">
                          Aktiver Punkt: Nummer {activePin.number}
                        </div>
                        <div className="text-sm font-bold text-[#0b2545] mt-1">
                          {taskAnswers[activePin.id]
                            ? `Gewählt: ${taskAnswers[activePin.id]}`
                            : 'Begriff anklicken oder direkt auf eine Nummer ziehen'}
                        </div>
                        {showHint && (
                          <p className="text-xs text-slate-600 mt-1.5">
                            Hinweis: {activePin.hint}
                          </p>
                        )}
                      </div>
                    )}

                    <div>
                      <div className="text-xs font-semibold text-slate-500 mb-2">
                        Begriffe (Antippen oder Ziehen):
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {task.labelPool.map((label) => {
                          const usedByPin = task.pins.find(
                            (p) => taskAnswers[p.id] === label
                          );
                          const isBeingDragged =
                            dragState?.taskId === task.id &&
                            dragState.label === label;
                          return (
                            <motion.button
                              key={label}
                              type="button"
                              whileTap={{ scale: 0.96 }}
                              onPointerDown={(e) =>
                                startLabelPointerDrag(e, task.id, label)
                              }
                              onClick={() => {
                                if (suppressChipClickRef.current) return;
                                assignDiagramLabel(task.id, label);
                              }}
                              className={`touch-none select-none inline-flex items-center gap-1.5 max-w-full px-3 sm:px-3.5 py-2 min-h-[44px] rounded-xl border text-xs font-semibold text-left leading-snug transition-colors cursor-grab active:cursor-grabbing ${
                                isBeingDragged
                                  ? 'opacity-45 border-dashed border-[#0d9488] bg-emerald-50 text-[#0b2545]'
                                  : usedByPin
                                  ? 'bg-[#0b2545] text-white border-[#0b2545] shadow-xs'
                                  : 'bg-white text-slate-800 border-slate-200 hover:border-[#0d9488] hover:bg-emerald-50/40'
                              }`}
                            >
                              <GripVertical
                                className={`w-3.5 h-3.5 shrink-0 ${
                                  usedByPin ? 'text-white/60' : 'text-slate-400'
                                }`}
                              />
                              <span className="break-words">
                                {usedByPin ? `${usedByPin.number}. ${label}` : label}
                              </span>
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-100 space-y-1.5 min-w-0">
                      <div className="text-xs font-semibold text-slate-500">
                        Aktuelle Zuordnung (auch als Ablagefläche):
                      </div>
                      {task.pins.map((pin) => {
                        const assigned = taskAnswers[pin.id];
                        const isDropRow = taskHoveredPinId === pin.id;
                        return (
                          <div
                            key={pin.id}
                            data-drop-task={task.id}
                            data-drop-pin={pin.id}
                            className={`flex items-center justify-between gap-2 min-w-0 text-xs py-1.5 px-2.5 rounded-xl border transition-colors ${
                              isDropRow
                                ? 'bg-emerald-50 border-[#0d9488]'
                                : 'border-transparent hover:bg-slate-50'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() =>
                                setActivePinByTask((prev) => ({
                                  ...prev,
                                  [task.id]: pin.id,
                                }))
                              }
                              className="text-left flex-1 min-w-0 min-h-[36px] font-medium text-slate-700 cursor-pointer truncate flex items-center"
                            >
                              <span className="font-mono font-bold text-[#0b2545] mr-2 shrink-0">
                                {pin.number}.
                              </span>
                              <span className="truncate">
                                {assigned || (
                                  <span className="text-slate-400">noch offen</span>
                                )}
                              </span>
                            </button>
                            {assigned && (
                              <button
                                type="button"
                                onClick={() => clearDiagramPin(task.id, pin.id)}
                                className="px-2 min-h-[36px] text-slate-500 hover:text-red-600 font-semibold cursor-pointer shrink-0"
                              >
                                Leeren
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* STEP 5: Result, Estimated School Grade & Mascot Reaction */}
      {step === 'result' && (
        <div className="space-y-6">
          {/* Mascot Grade Banner */}
          <div className={`rounded-2xl border p-6 sm:p-8 ${gradeInfo.toneClass}`}>
            <div className="flex flex-col md:flex-row items-center gap-5 sm:gap-6">
              <div className="w-24 h-28 sm:w-28 sm:h-32 shrink-0 flex items-center justify-center drop-shadow-[0_10px_16px_rgba(11,37,69,0.2)] animate-mascot-float">
                <MascotAvatar mood={gradeInfo.mood} className="w-full h-full" />
              </div>

              <div className="flex-1 space-y-3 text-center md:text-left">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide opacity-80">
                      <Award className="w-4 h-4" />
                      <span>Geschätzte Prüfungsnote · {gradeInfo.verdict}</span>
                    </div>
                    <h4 className="font-display text-2xl sm:text-3xl font-extrabold mt-1">
                      {gradeInfo.gradeText}
                    </h4>
                  </div>

                  {/* Grade Scale Selector */}
                  <div
                    className="inline-flex flex-wrap justify-center items-center gap-1 p-1 bg-white/85 rounded-xl border border-slate-200 self-center"
                    role="group"
                    aria-label="Notenskala wählen"
                  >
                    {(
                      [
                        { id: '4-10', label: 'Südtirol (4–10)' },
                        { id: '1-5', label: 'AT (1–5)' },
                        { id: '1-6', label: 'DE (1–6)' },
                      ] as const
                    ).map((sc) => (
                      <button
                        key={sc.id}
                        type="button"
                        onClick={() => setGradeScale(sc.id)}
                        className={`px-2.5 min-h-[38px] rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                          gradeScale === sc.id
                            ? 'bg-[#0b2545] text-white'
                            : 'text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {sc.label}
                      </button>
                    ))}
                  </div>
                </div>

                <p className="text-sm sm:text-base font-medium leading-relaxed bg-white/80 rounded-xl p-4 border border-slate-200/80">
                  „{gradeInfo.mascotSpeech}“
                </p>

                {isOpenSectionsOnly ? (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
                    <div className="bg-white/90 rounded-xl p-3 border border-slate-200">
                      <div className="text-[11px] font-semibold text-slate-500">
                        Gesamt
                      </div>
                      <div className="font-mono text-base font-bold text-[#0b2545] tabular-nums">
                        {scores.totalScore}/{scores.maxScore} ({scores.percent}%)
                      </div>
                    </div>
                    <div className="bg-white/90 rounded-xl p-3 border border-slate-200">
                      <div className="text-[11px] font-semibold text-slate-500">
                        Rechnungen
                      </div>
                      <div className="font-mono text-base font-bold text-[#0b2545] tabular-nums">
                        {scores.rechnungenScore}/{scores.rechnungenMax}
                      </div>
                    </div>
                    <div className="bg-white/90 rounded-xl p-3 border border-slate-200">
                      <div className="text-[11px] font-semibold text-slate-500">
                        Theoriefragen
                      </div>
                      <div className="font-mono text-base font-bold text-[#0b2545] tabular-nums">
                        {scores.theorieScore}/{scores.theorieMax}
                      </div>
                    </div>
                    <div className="bg-white/90 rounded-xl p-3 border border-slate-200">
                      <div className="text-[11px] font-semibold text-slate-500">
                        Beispiele
                      </div>
                      <div className="font-mono text-base font-bold text-[#0b2545] tabular-nums">
                        {scores.beispieleScore}/{scores.beispieleMax}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-1">
                    <div className="bg-white/90 rounded-xl p-3 border border-slate-200">
                      <div className="text-[11px] font-semibold text-slate-500">
                        Gesamt
                      </div>
                      <div className="font-mono text-base font-bold text-[#0b2545] tabular-nums">
                        {scores.totalScore}/{scores.maxScore} ({scores.percent}%)
                      </div>
                    </div>
                    <div className="bg-white/90 rounded-xl p-3 border border-slate-200">
                      <div className="text-[11px] font-semibold text-slate-500">
                        Single Choice
                      </div>
                      <div className="font-mono text-base font-bold text-[#0b2545] tabular-nums">
                        {scores.singleScore}/{scores.singleMax}
                      </div>
                    </div>
                    <div className="bg-white/90 rounded-xl p-3 border border-slate-200">
                      <div className="text-[11px] font-semibold text-slate-500">
                        Multiple Answer
                      </div>
                      <div className="font-mono text-base font-bold text-[#0b2545] tabular-nums">
                        {scores.multiScore}/{scores.multiMax}
                      </div>
                    </div>
                    <div className="bg-white/90 rounded-xl p-3 border border-slate-200">
                      <div className="text-[11px] font-semibold text-slate-500">
                        Offene Fragen
                      </div>
                      <div className="font-mono text-base font-bold text-[#0b2545] tabular-nums">
                        {scores.openScore}/{scores.openMax}
                      </div>
                    </div>
                    <div className="bg-white/90 rounded-xl p-3 border border-slate-200">
                      <div className="text-[11px] font-semibold text-slate-500">
                        Bilder beschriften
                      </div>
                      <div className="font-mono text-base font-bold text-[#0b2545] tabular-nums">
                        {scores.diagramScore}/{scores.diagramMax}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Detailed Solutions Breakdown */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
            <h4 className="font-display text-lg font-bold text-[#0b2545]">
              Ausführliche Musterlösung &amp; Nachkorrektur
            </h4>

            {/* Open Questions Review & Adjustment */}
            {isOpenSectionsOnly ? (
              <div className="space-y-6">
                {(
                  [
                    { id: 'rechnungen', title: '1. Rechnungen (Rechenweg & Selbstkorrektur)' },
                    { id: 'theorie', title: '2. Theoriefragen (mit Selbstkorrektur)' },
                    { id: 'beispiele', title: '3. Praxis- & Alltagsbeispiele (mit Selbstkorrektur)' },
                  ] as const
                ).map((sec) => {
                  const secEvals = scores.openEvaluations.filter(
                    (ev) => ev.question.section === sec.id
                  );
                  if (secEvals.length === 0) return null;
                  return (
                    <div key={sec.id} className="space-y-3">
                      <h5 className="text-sm font-bold text-[#0b2545]">
                        {sec.title}
                      </h5>
                      {secEvals.map((ev, idx) => (
                        <div
                          key={ev.question.id}
                          className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-bold text-[#0b2545]">
                              {idx + 1}. {ev.question.prompt}
                            </p>
                            <span className="font-mono text-xs font-bold text-[#0d9488] tabular-nums shrink-0">
                              {ev.effectivePoints}/{ev.question.maxPoints} Pkt.
                            </span>
                          </div>
                          <p className="text-xs text-slate-600">
                            <strong>Deine Antwort:</strong>{' '}
                            {openAnswers[ev.question.id]?.trim() || 'Keine Eingabe'}
                          </p>
                          <p className="text-xs text-slate-800">
                            <strong className="text-[#0d9488]">Musterlösung:</strong>{' '}
                            {ev.question.sampleAnswer}
                          </p>
                          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200">
                            <span className="text-xs text-slate-600">
                              Punkte nach Musterlösung anpassen:
                            </span>
                            <div className="flex items-center gap-2">
                              <input
                                type="range"
                                min={0}
                                max={ev.question.maxPoints}
                                step={0.5}
                                value={ev.effectivePoints}
                                onChange={(e) =>
                                  setOpenManualOverrides((prev) => ({
                                    ...prev,
                                    [ev.question.id]: Number(e.target.value),
                                  }))
                                }
                                aria-label={`Endpunkte ${sec.id} Frage ${idx + 1}`}
                                className="w-28 accent-[#0d9488] cursor-pointer"
                              />
                              <span className="font-mono text-xs font-bold tabular-nums">
                                {ev.effectivePoints} Pkt.
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
            ) : (
              <>
                <div className="space-y-3">
                  <h5 className="text-sm font-bold text-[#0b2545]">
                    Offene Fragen (mit Selbstkorrektur)
                  </h5>
                  {scores.openEvaluations.map((ev, idx) => (
                    <div
                      key={ev.question.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-bold text-[#0b2545]">
                          {idx + 1}. {ev.question.prompt}
                        </p>
                        <span className="font-mono text-xs font-bold text-[#0d9488] tabular-nums shrink-0">
                          {ev.effectivePoints}/{ev.question.maxPoints} Pkt.
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">
                        <strong>Deine Antwort:</strong>{' '}
                        {openAnswers[ev.question.id]?.trim() || 'Keine Eingabe'}
                      </p>
                      <p className="text-xs text-slate-800">
                        <strong className="text-[#0d9488]">Musterlösung:</strong>{' '}
                        {ev.question.sampleAnswer}
                      </p>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200">
                        <span className="text-xs text-slate-600">
                          Punkte nach Musterlösung anpassen:
                        </span>
                        <div className="flex items-center gap-2">
                          <input
                            type="range"
                            min={0}
                            max={ev.question.maxPoints}
                            step={0.5}
                            value={ev.effectivePoints}
                            onChange={(e) =>
                              setOpenManualOverrides((prev) => ({
                                ...prev,
                                [ev.question.id]: Number(e.target.value),
                              }))
                            }
                            aria-label={`Endpunkte Frage ${idx + 1}`}
                            className="w-28 accent-[#0d9488] cursor-pointer"
                          />
                          <span className="font-mono text-xs font-bold tabular-nums">
                            {ev.effectivePoints} Pkt.
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Single & Multiple Choice Review */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="space-y-2.5">
                    <h5 className="text-sm font-bold text-[#0b2545]">
                      Single Choice Auswertung
                    </h5>
                    {activeVariant.singleChoice.map((q, idx) => {
                      const chosen = singleAnswers[q.id];
                      const ok = chosen === q.correctIndex;
                      return (
                        <div
                          key={q.id}
                          className={`rounded-xl border p-3.5 text-xs space-y-1 ${
                            ok
                              ? 'bg-emerald-50/50 border-emerald-200'
                              : 'bg-red-50/50 border-red-200'
                          }`}
                        >
                          <div className="font-bold text-[#0b2545]">
                            {idx + 1}. {q.prompt}
                          </div>
                          <div>
                            Richtig: <strong>{q.options[q.correctIndex]}</strong>
                          </div>
                          <div className="text-slate-600">{q.explanation}</div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="space-y-2.5">
                    <h5 className="text-sm font-bold text-[#0b2545]">
                      Multiple Answer Auswertung
                    </h5>
                    {activeVariant.multipleAnswer.map((q, idx) => {
                      const chosen = multiAnswers[q.id] || [];
                      const exactMatch =
                        chosen.length === q.correctIndices.length &&
                        q.correctIndices.every((i) => chosen.includes(i));
                      return (
                        <div
                          key={q.id}
                          className={`rounded-xl border p-3.5 text-xs space-y-1 ${
                            exactMatch
                              ? 'bg-emerald-50/50 border-emerald-200'
                              : 'bg-amber-50/50 border-amber-200'
                          }`}
                        >
                          <div className="font-bold text-[#0b2545]">
                            {idx + 1}. {q.prompt}
                          </div>
                          <div>
                            Richtige Aussagen:{' '}
                            <strong>
                              {q.correctIndices.map((i) => q.options[i]).join(' · ')}
                            </strong>
                          </div>
                          <div className="text-slate-600">{q.explanation}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Diagram Labeling Review */}
                <div className="space-y-4 pt-2 border-t border-slate-100">
                  <h5 className="text-sm font-bold text-[#0b2545]">
                    Bilder beschriften · Korrektur
                  </h5>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {activeVariant.diagramTasks.map((task) => {
                      const taskAnswers = diagramAnswers[task.id] || {};
                      return (
                        <div
                          key={task.id}
                          className="rounded-xl border border-slate-200 p-4 space-y-3"
                        >
                          <div className="text-sm font-bold text-[#0b2545]">
                            {task.title}
                          </div>
                          <BoneDiagramCanvas
                            task={task}
                            answers={taskAnswers}
                            activePinId={null}
                            onSelectPin={() => {}}
                            showResults
                          />
                          <div className="space-y-1">
                            {task.pins.map((pin) => {
                              const ok = taskAnswers[pin.id] === pin.correctLabel;
                              return (
                                <div
                                  key={pin.id}
                                  className="flex items-center justify-between gap-2 text-xs py-1"
                                >
                                  <span className="font-medium text-slate-700">
                                    <span className="font-mono font-bold mr-1.5">
                                      {pin.number}.
                                    </span>
                                    {pin.correctLabel}
                                  </span>
                                  <span
                                    className={`font-semibold ${
                                      ok ? 'text-emerald-700' : 'text-red-700'
                                    }`}
                                  >
                                    {ok
                                      ? 'Richtig'
                                      : `Deine Wahl: ${taskAnswers[pin.id] || '—'}`}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Saved Previous Attempts */}
          {unitAttempts.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
              <h5 className="font-display text-sm font-bold text-[#0b2545]">
                Deine bisherigen Probetest-Ergebnisse
              </h5>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {unitAttempts.map((a) => (
                  <div
                    key={a.id}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs space-y-1"
                  >
                    <div className="font-bold text-[#0b2545] truncate">
                      {a.variantTitle}
                    </div>
                    <div className="font-mono text-slate-600 tabular-nums">
                      {a.totalScore}/{a.maxScore} Pkt. · {a.percent}%
                    </div>
                    <div className="font-semibold text-[#0d9488]">
                      {a.gradeLabel}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

          </motion.div>
        </AnimatePresence>
      </div>

      {/* Floating Drag Pill during Diagram Labeling */}
      {dragState && (
        <div
          style={{
            left: dragState.clientX,
            top: dragState.clientY,
          }}
          className="fixed z-[80] -translate-x-1/2 -translate-y-1/2 pointer-events-none px-4 py-2.5 rounded-xl bg-[#0b2545] text-white text-xs font-bold shadow-xl border-2 border-[#0d9488] whitespace-nowrap"
        >
          {dragState.label}
        </div>
      )}

      {/* Comfort-Step Bottom Navigation Bar inside Practice Test */}
      <div className="bg-white border border-slate-200 rounded-2xl p-3.5 sm:p-4 grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-between gap-2.5 sm:gap-3">
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={goPrevStep}
          disabled={currentStepIdx === 0}
          className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 min-h-[46px] rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-semibold text-[#0b2545] hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          <span className="truncate">Zurück</span>
        </motion.button>

        <span className="hidden sm:inline text-xs font-mono text-slate-500 tabular-nums">
          Test-Schritt {currentStepIdx + 1} von {activeStepMeta.length}
        </span>

        {step !== 'result' ? (
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={goNextStep}
            className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-5 min-h-[46px] rounded-xl bg-[#0b2545] hover:bg-[#133868] text-white text-xs sm:text-sm font-semibold cursor-pointer shadow-xs"
          >
            <span className="truncate">
              {currentStepIdx === activeStepMeta.length - 1 - 1
                ? 'Auswerten & Note'
                : 'Nächster Schritt'}
            </span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </motion.button>
        ) : (
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={handleGenerateNewMix}
            className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-5 min-h-[46px] rounded-xl bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs sm:text-sm font-semibold cursor-pointer shadow-xs"
          >
            <RefreshCw className="w-4 h-4 shrink-0" />
            <span className="truncate">Neuer Mix</span>
          </motion.button>
        )}
      </div>
    </div>
  );
}
