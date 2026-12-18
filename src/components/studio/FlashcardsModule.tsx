import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Eye,
  Layers,
  Lightbulb,
  Play,
  RotateCcw,
  RotateCw,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  TrendingDown,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import type {
  FlashcardDeck,
  FlashcardDifficulty,
  MascotMood,
} from '../../types';
import { notifyProgressUpdated } from '../../utils/progressSync';
import { MascotAvatar } from '../MascotAvatar';

interface FlashcardsModuleProps {
  decks: FlashcardDeck[];
  unitId?: string;
}

type CardStatus = 'known' | 'unknown';
type RoundPhase = 'setup' | 'playing' | 'finished';
type AmountChoice = 'wenig' | 'moderat' | 'viel' | 'alle' | 'unknown_only';

interface RoundHistoryEntry {
  id: string;
  roundNumber: number;
  mode: 'all' | 'unknown_only';
  roundKnown: number;
  roundUnknown: number;
  roundTotal: number;
  roundPercent: number;
  deckMasteredPercent: number;
  deltaDeckPercent: number | null;
  deltaRoundPercent: number | null;
  createdAtIso: string;
}

interface LevelTheme {
  tabActive: string;
  tabIdle: string;
  tabIdleEdgeStyle: React.CSSProperties;
  tabProgressTrack: string;
  tabProgressFill: string;
  ambientGlowTop: string;
  ambientGlowBottom: string;
  cardBorderClass: string;
  frontEdgeGradient: string;
  backEdgeGradient: string;
  glassBoxShadow: string;
  knownBoxShadow: string;
  stackGlassStyle: React.CSSProperties;
  accentText: string;
  progressFill: string;
  presetActiveClass: string;
  presetFillBar: string;
  startButtonClass: string;
  levelLabel: string;
  colorName: string;
}

const HISTORY_STORAGE_KEY = '3bt1_flashcard_rounds_v1';

const LEVEL_STYLES: Record<FlashcardDifficulty, LevelTheme> = {
  easy: {
    tabActive:
      'bg-gradient-to-br from-emerald-600/95 via-emerald-500/95 to-teal-600/95 text-white border-emerald-400/70 shadow-lg shadow-emerald-600/20 backdrop-blur-md',
    tabIdle:
      'bg-white/80 text-emerald-950 border-emerald-200/75 hover:border-emerald-300 backdrop-blur-md',
    tabIdleEdgeStyle: {
      backgroundImage:
        'radial-gradient(ellipse at 0% 0%, rgba(16, 185, 129, 0.14) 0%, transparent 62%), radial-gradient(ellipse at 100% 100%, rgba(20, 184, 166, 0.12) 0%, transparent 60%)',
    },
    tabProgressTrack: 'bg-emerald-950/15',
    tabProgressFill: 'bg-white',
    ambientGlowTop: 'bg-emerald-300/35',
    ambientGlowBottom: 'bg-teal-300/30',
    cardBorderClass: 'border-emerald-400/45',
    frontEdgeGradient:
      'radial-gradient(ellipse at 0% 0%, rgba(16, 185, 129, 0.17) 0%, rgba(16, 185, 129, 0.05) 32%, transparent 64%), radial-gradient(ellipse at 100% 100%, rgba(20, 184, 166, 0.16) 0%, rgba(20, 184, 166, 0.04) 34%, transparent 64%), linear-gradient(180deg, rgba(209, 250, 229, 0.34) 0%, rgba(255, 255, 255, 0) 22%, rgba(255, 255, 255, 0) 78%, rgba(209, 250, 229, 0.28) 100%)',
    backEdgeGradient:
      'radial-gradient(ellipse at 100% 0%, rgba(20, 184, 166, 0.18) 0%, rgba(16, 185, 129, 0.05) 34%, transparent 66%), radial-gradient(ellipse at 0% 100%, rgba(16, 185, 129, 0.17) 0%, rgba(20, 184, 166, 0.04) 34%, transparent 66%), linear-gradient(180deg, rgba(204, 251, 241, 0.36) 0%, rgba(255, 255, 255, 0) 24%, rgba(255, 255, 255, 0) 76%, rgba(209, 250, 229, 0.30) 100%)',
    glassBoxShadow:
      'inset 0 0 28px rgba(16, 185, 129, 0.08), inset 0 1px 1px rgba(255, 255, 255, 0.94), 0 22px 46px -18px rgba(16, 185, 129, 0.26), 0 6px 18px -6px rgba(15, 23, 42, 0.08)',
    knownBoxShadow:
      'inset 0 0 32px rgba(16, 185, 129, 0.14), inset 0 1px 1px rgba(255, 255, 255, 0.95), 0 0 38px rgba(16, 185, 129, 0.35)',
    stackGlassStyle: {
      background: 'rgba(255, 255, 255, 0.56)',
      borderColor: 'rgba(16, 185, 129, 0.24)',
      boxShadow: 'inset 0 0 16px rgba(16, 185, 129, 0.06)',
    },
    accentText: 'text-emerald-700',
    progressFill: 'bg-gradient-to-r from-emerald-500 to-teal-500',
    presetActiveClass:
      'border-emerald-400/80 bg-emerald-50/75 text-emerald-950 shadow-sm shadow-emerald-500/15',
    presetFillBar: 'bg-gradient-to-r from-emerald-500 to-teal-500',
    startButtonClass:
      'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-md shadow-emerald-600/25',
    levelLabel: 'Level 1 · Leicht',
    colorName: 'Grün',
  },
  medium: {
    tabActive:
      'bg-gradient-to-br from-orange-500/95 via-amber-500/95 to-orange-600/95 text-white border-orange-300/75 shadow-lg shadow-orange-500/20 backdrop-blur-md',
    tabIdle:
      'bg-white/80 text-orange-950 border-orange-200/75 hover:border-orange-300 backdrop-blur-md',
    tabIdleEdgeStyle: {
      backgroundImage:
        'radial-gradient(ellipse at 0% 0%, rgba(249, 115, 22, 0.14) 0%, transparent 62%), radial-gradient(ellipse at 100% 100%, rgba(245, 158, 11, 0.12) 0%, transparent 60%)',
    },
    tabProgressTrack: 'bg-orange-950/15',
    tabProgressFill: 'bg-white',
    ambientGlowTop: 'bg-orange-300/35',
    ambientGlowBottom: 'bg-amber-300/30',
    cardBorderClass: 'border-orange-400/45',
    frontEdgeGradient:
      'radial-gradient(ellipse at 0% 0%, rgba(249, 115, 22, 0.17) 0%, rgba(249, 115, 22, 0.05) 32%, transparent 64%), radial-gradient(ellipse at 100% 100%, rgba(245, 158, 11, 0.16) 0%, rgba(245, 158, 11, 0.04) 34%, transparent 64%), linear-gradient(180deg, rgba(255, 237, 213, 0.36) 0%, rgba(255, 255, 255, 0) 22%, rgba(255, 255, 255, 0) 78%, rgba(255, 237, 213, 0.28) 100%)',
    backEdgeGradient:
      'radial-gradient(ellipse at 100% 0%, rgba(245, 158, 11, 0.18) 0%, rgba(249, 115, 22, 0.05) 34%, transparent 66%), radial-gradient(ellipse at 0% 100%, rgba(249, 115, 22, 0.17) 0%, rgba(245, 158, 11, 0.04) 34%, transparent 66%), linear-gradient(180deg, rgba(254, 243, 199, 0.36) 0%, rgba(255, 255, 255, 0) 24%, rgba(255, 255, 255, 0) 76%, rgba(255, 237, 213, 0.30) 100%)',
    glassBoxShadow:
      'inset 0 0 28px rgba(249, 115, 22, 0.08), inset 0 1px 1px rgba(255, 255, 255, 0.94), 0 22px 46px -18px rgba(249, 115, 22, 0.25), 0 6px 18px -6px rgba(15, 23, 42, 0.08)',
    knownBoxShadow:
      'inset 0 0 32px rgba(16, 185, 129, 0.14), inset 0 1px 1px rgba(255, 255, 255, 0.95), 0 0 38px rgba(249, 115, 22, 0.32)',
    stackGlassStyle: {
      background: 'rgba(255, 255, 255, 0.56)',
      borderColor: 'rgba(249, 115, 22, 0.24)',
      boxShadow: 'inset 0 0 16px rgba(249, 115, 22, 0.06)',
    },
    accentText: 'text-orange-700',
    progressFill: 'bg-gradient-to-r from-orange-500 to-amber-500',
    presetActiveClass:
      'border-orange-400/80 bg-orange-50/75 text-orange-950 shadow-sm shadow-orange-500/15',
    presetFillBar: 'bg-gradient-to-r from-orange-500 to-amber-500',
    startButtonClass:
      'bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white shadow-md shadow-orange-500/25',
    levelLabel: 'Level 2 · Mittel',
    colorName: 'Orange',
  },
  hard: {
    tabActive:
      'bg-gradient-to-br from-rose-600/95 via-red-600/95 to-rose-700/95 text-white border-rose-400/70 shadow-lg shadow-red-600/20 backdrop-blur-md',
    tabIdle:
      'bg-white/80 text-rose-950 border-rose-200/75 hover:border-rose-300 backdrop-blur-md',
    tabIdleEdgeStyle: {
      backgroundImage:
        'radial-gradient(ellipse at 0% 0%, rgba(239, 68, 68, 0.14) 0%, transparent 62%), radial-gradient(ellipse at 100% 100%, rgba(244, 63, 94, 0.12) 0%, transparent 60%)',
    },
    tabProgressTrack: 'bg-red-950/15',
    tabProgressFill: 'bg-white',
    ambientGlowTop: 'bg-rose-300/35',
    ambientGlowBottom: 'bg-red-300/30',
    cardBorderClass: 'border-rose-400/45',
    frontEdgeGradient:
      'radial-gradient(ellipse at 0% 0%, rgba(239, 68, 68, 0.16) 0%, rgba(239, 68, 68, 0.045) 32%, transparent 64%), radial-gradient(ellipse at 100% 100%, rgba(244, 63, 94, 0.15) 0%, rgba(244, 63, 94, 0.04) 34%, transparent 64%), linear-gradient(180deg, rgba(254, 226, 226, 0.34) 0%, rgba(255, 255, 255, 0) 22%, rgba(255, 255, 255, 0) 78%, rgba(255, 228, 230, 0.28) 100%)',
    backEdgeGradient:
      'radial-gradient(ellipse at 100% 0%, rgba(244, 63, 94, 0.17) 0%, rgba(239, 68, 68, 0.045) 34%, transparent 66%), radial-gradient(ellipse at 0% 100%, rgba(239, 68, 68, 0.16) 0%, rgba(244, 63, 94, 0.04) 34%, transparent 66%), linear-gradient(180deg, rgba(255, 228, 230, 0.35) 0%, rgba(255, 255, 255, 0) 24%, rgba(255, 255, 255, 0) 76%, rgba(254, 226, 226, 0.28) 100%)',
    glassBoxShadow:
      'inset 0 0 28px rgba(239, 68, 68, 0.075), inset 0 1px 1px rgba(255, 255, 255, 0.94), 0 22px 46px -18px rgba(225, 29, 72, 0.24), 0 6px 18px -6px rgba(15, 23, 42, 0.08)',
    knownBoxShadow:
      'inset 0 0 32px rgba(16, 185, 129, 0.14), inset 0 1px 1px rgba(255, 255, 255, 0.95), 0 0 38px rgba(225, 29, 72, 0.3)',
    stackGlassStyle: {
      background: 'rgba(255, 255, 255, 0.56)',
      borderColor: 'rgba(244, 63, 94, 0.23)',
      boxShadow: 'inset 0 0 16px rgba(244, 63, 94, 0.055)',
    },
    accentText: 'text-rose-700',
    progressFill: 'bg-gradient-to-r from-rose-500 to-red-500',
    presetActiveClass:
      'border-rose-400/80 bg-rose-50/75 text-rose-950 shadow-sm shadow-rose-500/15',
    presetFillBar: 'bg-gradient-to-r from-rose-500 to-red-500',
    startButtonClass:
      'bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-700 hover:to-red-700 text-white shadow-md shadow-rose-600/25',
    levelLabel: 'Level 3 · Schwer',
    colorName: 'Rot',
  },
};

const KNOWN_BURST_RAYS = [
  { angle: -150, dist: 92, size: 8, color: '#10b981' },
  { angle: -120, dist: 112, size: 10, color: '#34d399' },
  { angle: -90, dist: 104, size: 9, color: '#fbbf24' },
  { angle: -55, dist: 116, size: 10, color: '#10b981' },
  { angle: -25, dist: 96, size: 8, color: '#0d9488' },
  { angle: 15, dist: 98, size: 7, color: '#fbbf24' },
  { angle: 45, dist: 108, size: 9, color: '#34d399' },
  { angle: 135, dist: 104, size: 8, color: '#10b981' },
  { angle: 165, dist: 96, size: 9, color: '#fbbf24' },
  { angle: -175, dist: 100, size: 7, color: '#0d9488' },
];

const UNKNOWN_BURST_RAYS = [
  { angle: -145, dist: 86, size: 8, color: '#f43f5e' },
  { angle: -105, dist: 98, size: 9, color: '#fb923c' },
  { angle: -65, dist: 94, size: 8, color: '#f43f5e' },
  { angle: -30, dist: 84, size: 7, color: '#fbbf24' },
  { angle: 35, dist: 88, size: 8, color: '#fb923c' },
  { angle: 145, dist: 90, size: 8, color: '#f43f5e' },
];

/**
 * Formatiert **fett** und *kursiv* aus NotebookLM sicher als React-Knoten.
 */
function renderFormattedText(text: string): React.ReactNode {
  const tokens = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return tokens.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-extrabold text-[#0b2545]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    return part;
  });
}

function loadHistory(): Record<string, RoundHistoryEntry[]> {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function getMascotFeedback(
  roundPercent: number,
  deckPercent: number,
  deltaPercent: number | null,
  unknownCount: number,
  roundNumber: number
): { mood: MascotMood; headline: string; speech: string; toneClass: string } {
  const deltaText =
    deltaPercent !== null && deltaPercent > 0
      ? `Du hast dich um +${deltaPercent}% gesteigert!`
      : deltaPercent !== null && deltaPercent < 0
      ? `Das sind ${deltaPercent}% im Vergleich zum letzten Stand.`
      : deltaPercent === 0
      ? 'Genau das gleiche Ergebnis wie beim letzten Durchgang.'
      : '';

  if (deckPercent === 100 || (roundPercent === 100 && unknownCount === 0)) {
    return {
      mood: 'excited',
      headline: '100% gemeistert — absolute Bestform!',
      speech:
        roundNumber > 1 && deltaPercent && deltaPercent > 0
          ? `Wahnsinn! ${deltaText} Jetzt sitzt jede geprüfte Karte richtig sicher.`
          : 'Perfekt! Alle Karten dieser Runde sitzen sicher. Du bist bereit für mehr Karten, die nächste Stufe oder den Probetest!',
      toneClass: 'border-emerald-300 bg-emerald-50/75 text-emerald-950',
    };
  }

  if (deltaPercent !== null && deltaPercent >= 12) {
    return {
      mood: 'excited',
      headline: `Starke Steigerung (+${deltaPercent}%)!`,
      speech: `${deltaText} Du stehst jetzt bei ${deckPercent}% Gesamtbeherrschung im Set. ${
        unknownCount > 0
          ? `Schnapp dir jetzt die restlichen ${unknownCount} offenen Karten!`
          : ''
      }`,
      toneClass: 'border-emerald-300 bg-emerald-50/75 text-emerald-950',
    };
  }

  if (roundPercent >= 75) {
    return {
      mood: 'happy',
      headline: 'Richtig gutes Ergebnis!',
      speech: `${roundPercent}% in dieser Runde gewusst (${deckPercent}% im ganzen Set). ${
        deltaText ? `${deltaText} ` : ''
      }Wiederhole noch die ${unknownCount} nicht gewussten Karten, dann hast du alles komplett drin!`,
      toneClass: 'border-teal-300 bg-teal-50/75 text-teal-950',
    };
  }

  if (roundPercent >= 50) {
    return {
      mood: 'thinking',
      headline:
        deltaPercent !== null && deltaPercent > 0
          ? `Guter Fortschritt (+${deltaPercent}%)!`
          : 'Solider Anfang — da geht noch mehr!',
      speech: `${roundPercent}% gewusst, ${100 - roundPercent}% noch unsicher. ${
        deltaText ? `${deltaText} ` : ''
      }Ich empfehle dir direkt eine kurze Wiederholungsrunde nur mit den ${unknownCount} nicht gewussten Karten.`,
      toneClass: 'border-amber-300 bg-amber-50/75 text-amber-950',
    };
  }

  if (roundPercent >= 25) {
    return {
      mood: 'worried',
      headline: 'Noch etwas wackelig — gezielt wiederholen!',
      speech: `In dieser Runde waren ${roundPercent}% richtig und ${unknownCount} Karten noch unbekannt. ${
        deltaText ? `${deltaText} ` : ''
      }Kein Stress: geh die ${unknownCount} markierten Karten gleich nochmal in Ruhe durch, dann steigt dein Wert sprunghaft!`,
      toneClass: 'border-orange-300 bg-orange-50/75 text-orange-950',
    };
  }

  return {
    mood: 'angry',
    headline: 'Achtung — dringend wiederholen!',
    speech: `Nur ${roundPercent}% gewusst (${unknownCount} Karten offen). ${
      deltaText ? `${deltaText} ` : ''
    }Lies dir zuerst die Lösung der markierten Karten durch und starte direkt nochmal mit den nicht gewussten Karten!`,
    toneClass: 'border-rose-300 bg-rose-50/75 text-rose-950',
  };
}

function getAmountOptions(totalCards: number, unknownCount: number) {
  const wenCount = Math.min(10, totalCards);
  const modCount = Math.min(20, totalCards);
  const vielCount = Math.min(35, totalCards);

  const options: {
    id: AmountChoice;
    label: string;
    count: number;
    desc: string;
    ratioPct: number;
  }[] = [
    {
      id: 'wenig',
      label: 'Wenig',
      count: wenCount,
      desc: 'Schnell-Check · ca. 2 Min.',
      ratioPct: Math.round((wenCount / Math.max(totalCards, 1)) * 100),
    },
    {
      id: 'moderat',
      label: 'Mittelviel',
      count: modCount,
      desc: 'Kompakte Runde · ca. 4 Min.',
      ratioPct: Math.round((modCount / Math.max(totalCards, 1)) * 100),
    },
    {
      id: 'viel',
      label: 'Viel',
      count: vielCount,
      desc: 'Intensiv-Training · ca. 7 Min.',
      ratioPct: Math.round((vielCount / Math.max(totalCards, 1)) * 100),
    },
    {
      id: 'alle',
      label: 'Sehr viel (Alle)',
      count: totalCards,
      desc: 'Komplettes 1:1 Set',
      ratioPct: 100,
    },
  ];

  if (unknownCount > 0) {
    options.push({
      id: 'unknown_only',
      label: 'Nur nicht gewusste',
      count: unknownCount,
      desc: 'Gezielte Wiederholung',
      ratioPct: Math.round((unknownCount / Math.max(totalCards, 1)) * 100),
    });
  }

  return options;
}

export function FlashcardsModule({ decks, unitId }: FlashcardsModuleProps) {
  const [selectedLevel, setSelectedLevel] = useState<FlashcardDifficulty>('easy');
  const activeDeck = useMemo(
    () => decks.find((d) => d.level === selectedLevel) || decks[0],
    [decks, selectedLevel]
  );

  const deckKey = useCallback(
    (level: FlashcardDifficulty) =>
      unitId && unitId !== 'anatomie-knochen-1' ? `${unitId}:${level}` : level,
    [unitId]
  );

  useEffect(() => {
    setSelectedLevel('easy');
    setRoundCursor(0);
    setSlideDirection(1);
    setIsFlipped(false);
    setShowHint(false);
    setShowAllCards(false);
  }, [unitId]);

  // Per-deck persistent status: 'known' | 'unknown'
  const [statusByDeck, setStatusByDeck] = useState<
    Record<string, Record<string, CardStatus>>
  >({});

  // Round history per deck for % improvement tracking
  const [roundHistoryByDeck, setRoundHistoryByDeck] = useState<
    Record<string, RoundHistoryEntry[]>
  >(() => loadHistory());

  // Pre-start configurator state per deck ('setup' -> 'playing' -> 'finished')
  const [roundPhaseByDeck, setRoundPhaseByDeck] = useState<
    Record<string, RoundPhase>
  >({});
  const [amountChoiceByDeck, setAmountChoiceByDeck] = useState<
    Record<string, AmountChoice>
  >({});
  const [shuffleBeforeStart, setShuffleBeforeStart] = useState(true);

  // Active study round queue & results
  const [roundQueuesByDeck, setRoundQueuesByDeck] = useState<
    Record<string, string[]>
  >({});
  const [roundResultsByDeck, setRoundResultsByDeck] = useState<
    Record<string, Record<string, CardStatus>>
  >({});
  const [roundModeByDeck, setRoundModeByDeck] = useState<
    Record<string, 'all' | 'unknown_only'>
  >({});
  const [roundBaselineMasteryByDeck, setRoundBaselineMasteryByDeck] = useState<
    Record<string, number>
  >({});
  const [roundCursor, setRoundCursor] = useState(0);

  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [showAllCards, setShowAllCards] = useState(false);

  // Celebration / feedback animation state
  const [cardFeedback, setCardFeedback] = useState<'none' | 'known' | 'unknown'>(
    'none'
  );
  const [burstKey, setBurstKey] = useState(0);
  const advanceTimerRef = useRef<number | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const activeKey = deckKey(activeDeck.level);
  const deckStatus = statusByDeck[activeKey] || {};
  const deckHistory = roundHistoryByDeck[activeKey] || [];
  const roundMode = roundModeByDeck[activeKey] || 'all';
  const roundPhase: RoundPhase = roundPhaseByDeck[activeKey] || 'setup';
  const amountChoice: AmountChoice = amountChoiceByDeck[activeKey] || 'moderat';
  const roundResults = roundResultsByDeck[activeKey] || {};

  // Overall deck stats
  const totalCardsInDeck = activeDeck.cards.length;
  const knownInDeckCount = activeDeck.cards.filter(
    (c) => deckStatus[c.id] === 'known'
  ).length;
  const unknownInDeckCount = activeDeck.cards.filter(
    (c) => deckStatus[c.id] === 'unknown'
  ).length;
  const deckMasteredPct = Math.round(
    (knownInDeckCount / Math.max(totalCardsInDeck, 1)) * 100
  );

  const amountOptions = useMemo(
    () => getAmountOptions(totalCardsInDeck, unknownInDeckCount),
    [totalCardsInDeck, unknownInDeckCount]
  );

  const selectedPreset = useMemo(() => {
    const found = amountOptions.find((o) => o.id === amountChoice);
    return found || amountOptions[1] || amountOptions[0];
  }, [amountChoice, amountOptions]);

  // Active queue of remaining cards in the current round
  const activeQueueIds = useMemo(() => {
    const existing = roundQueuesByDeck[activeKey];
    if (existing !== undefined) return existing;
    return activeDeck.cards.map((c) => c.id);
  }, [roundQueuesByDeck, activeKey, activeDeck]);

  const remainingCards = useMemo(
    () =>
      activeQueueIds
        .map((id) => activeDeck.cards.find((c) => c.id === id))
        .filter((c): c is NonNullable<typeof c> => Boolean(c)),
    [activeQueueIds, activeDeck.cards]
  );

  const safeCursor = Math.min(roundCursor, Math.max(remainingCards.length - 1, 0));
  const currentCard = remainingCards[safeCursor];
  const style = LEVEL_STYLES[activeDeck.level];

  // Current round counts
  const roundAnsweredIds = Object.keys(roundResults);
  const roundTotalInSession = roundAnsweredIds.length + remainingCards.length;
  const roundKnownCount = roundAnsweredIds.filter(
    (id) => roundResults[id] === 'known'
  ).length;
  const roundUnknownIds = roundAnsweredIds.filter(
    (id) => roundResults[id] === 'unknown'
  );
  const roundUnknownCount = roundUnknownIds.length;
  const roundProgressPct = Math.round(
    (roundAnsweredIds.length / Math.max(roundTotalInSession, 1)) * 100
  );

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current !== null) {
        window.clearTimeout(advanceTimerRef.current);
      }
    };
  }, []);

  const clearPendingAdvance = () => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    setCardFeedback('none');
  };

  const shuffleList = (list: string[]) => {
    const arr = [...list];
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };

  const startConfiguredRound = useCallback(
    (
      level: FlashcardDifficulty,
      choice: AmountChoice,
      shouldShuffle: boolean
    ) => {
      clearPendingAdvance();
      const targetDeck = decks.find((d) => d.level === level) || activeDeck;
      const scope = deckKey(level);
      const currentStatus = statusByDeck[scope] || {};
      const currentDeckMasteredPct = Math.round(
        (targetDeck.cards.filter((c) => currentStatus[c.id] === 'known').length /
          Math.max(targetDeck.cards.length, 1)) *
          100
      );

      let mode: 'all' | 'unknown_only' = 'all';
      let ids: string[] = [];

      if (choice === 'unknown_only') {
        const missed = targetDeck.cards
          .filter((c) => currentStatus[c.id] === 'unknown')
          .map((c) => c.id);
        if (missed.length > 0) {
          ids = shouldShuffle ? shuffleList(missed) : missed;
          mode = 'unknown_only';
        }
      }

      if (ids.length === 0) {
        const total = targetDeck.cards.length;
        const targetCount =
          choice === 'wenig'
            ? Math.min(10, total)
            : choice === 'moderat'
            ? Math.min(20, total)
            : choice === 'viel'
            ? Math.min(35, total)
            : total;

        if (shouldShuffle) {
          // Prioritize cards not yet mastered, then fill with remaining mastered cards if needed
          const unlearned = targetDeck.cards
            .filter((c) => currentStatus[c.id] !== 'known')
            .map((c) => c.id);
          const learned = targetDeck.cards
            .filter((c) => currentStatus[c.id] === 'known')
            .map((c) => c.id);
          const pool = [...shuffleList(unlearned), ...shuffleList(learned)];
          ids = pool.slice(0, targetCount);
        } else {
          ids = targetDeck.cards.slice(0, targetCount).map((c) => c.id);
        }
      }

      setRoundQueuesByDeck((prev) => ({ ...prev, [scope]: ids }));
      setRoundResultsByDeck((prev) => ({ ...prev, [scope]: {} }));
      setRoundModeByDeck((prev) => ({ ...prev, [scope]: mode }));
      setRoundBaselineMasteryByDeck((prev) => ({
        ...prev,
        [scope]: currentDeckMasteredPct,
      }));
      setRoundPhaseByDeck((prev) => ({ ...prev, [scope]: 'playing' }));
      setRoundCursor(0);
      setSlideDirection(1);
      setIsFlipped(false);
      setShowHint(false);
    },
    [activeDeck, deckKey, decks, statusByDeck]
  );

  const switchDeck = (level: FlashcardDifficulty) => {
    clearPendingAdvance();
    setSelectedLevel(level);
    setRoundCursor(0);
    setSlideDirection(1);
    setIsFlipped(false);
    setShowHint(false);
  };

  const handleShuffle = () => {
    clearPendingAdvance();
    const ids = shuffleList(activeQueueIds);
    setRoundQueuesByDeck((prev) => ({ ...prev, [activeKey]: ids }));
    setRoundCursor(0);
    setSlideDirection(1);
    setIsFlipped(false);
    setShowHint(false);
  };

  const handleNext = useCallback(() => {
    if (remainingCards.length <= 1) return;
    clearPendingAdvance();
    setSlideDirection(1);
    setIsFlipped(false);
    setShowHint(false);
    setRoundCursor((prev) => (prev + 1) % remainingCards.length);
  }, [remainingCards.length]);

  const handlePrev = useCallback(() => {
    if (remainingCards.length <= 1) return;
    clearPendingAdvance();
    setSlideDirection(-1);
    setIsFlipped(false);
    setShowHint(false);
    setRoundCursor(
      (prev) => (prev - 1 + remainingCards.length) % remainingCards.length
    );
  }, [remainingCards.length]);

  const finalizeRound = useCallback(
    (
      level: FlashcardDifficulty,
      finalRoundResults: Record<string, CardStatus>,
      updatedDeckStatus: Record<string, CardStatus>
    ) => {
      const deck = decks.find((d) => d.level === level) || activeDeck;
      const scope = deckKey(level);
      const answered = Object.keys(finalRoundResults);
      const rKnown = answered.filter(
        (id) => finalRoundResults[id] === 'known'
      ).length;
      const rTotal = Math.max(answered.length, 1);
      const rUnknown = answered.length - rKnown;
      const rPercent = Math.round((rKnown / rTotal) * 100);

      const deckMasteredCount = deck.cards.filter(
        (c) => updatedDeckStatus[c.id] === 'known'
      ).length;
      const deckMasteredPercent = Math.round(
        (deckMasteredCount / Math.max(deck.cards.length, 1)) * 100
      );

      const prevEntries = roundHistoryByDeck[scope] || [];
      const prevEntry = prevEntries[0];
      const baseline = roundBaselineMasteryByDeck[scope];
      const deltaDeckPercent =
        prevEntry !== undefined
          ? deckMasteredPercent - prevEntry.deckMasteredPercent
          : baseline !== undefined && prevEntries.length > 0
          ? deckMasteredPercent - baseline
          : null;
      const deltaRoundPercent =
        prevEntry !== undefined ? rPercent - prevEntry.roundPercent : null;

      const entry: RoundHistoryEntry = {
        id: `${scope}-${Date.now()}`,
        roundNumber: prevEntries.length + 1,
        mode: roundModeByDeck[scope] || 'all',
        roundKnown: rKnown,
        roundUnknown: rUnknown,
        roundTotal: answered.length,
        roundPercent: rPercent,
        deckMasteredPercent,
        deltaDeckPercent,
        deltaRoundPercent,
        createdAtIso: new Date().toISOString(),
      };

      const nextHistoryForLevel = [entry, ...prevEntries].slice(0, 8);
      const nextAllHistory = {
        ...roundHistoryByDeck,
        [scope]: nextHistoryForLevel,
      };
      try {
        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(nextAllHistory));
      } catch {
        // optional storage
      }
      setRoundHistoryByDeck(nextAllHistory);
      setRoundPhaseByDeck((prev) => ({ ...prev, [scope]: 'finished' }));
      notifyProgressUpdated();
    },
    [
      activeDeck,
      deckKey,
      decks,
      roundBaselineMasteryByDeck,
      roundHistoryByDeck,
      roundModeByDeck,
    ]
  );

  const rateCard = useCallback(
    (known: boolean) => {
      if (!currentCard || cardFeedback !== 'none' || roundPhase !== 'playing')
        return;
      const targetCardId = currentCard.id;
      const level = activeDeck.level;
      const scope = deckKey(level);
      const outcome: CardStatus = known ? 'known' : 'unknown';

      setSlideDirection(known ? 1 : -1);
      setCardFeedback(known ? 'known' : 'unknown');
      setBurstKey((k) => k + 1);

      const delay = known ? 480 : 420;
      advanceTimerRef.current = window.setTimeout(() => {
        const nextDeckStatus: Record<string, CardStatus> = {
          ...(statusByDeck[scope] || {}),
          [targetCardId]: outcome,
        };
        const nextRoundResults: Record<string, CardStatus> = {
          ...(roundResultsByDeck[scope] || {}),
          [targetCardId]: outcome,
        };
        const nextQueue = activeQueueIds.filter((id) => id !== targetCardId);

        setStatusByDeck((prev) => ({ ...prev, [scope]: nextDeckStatus }));
        setRoundResultsByDeck((prev) => ({ ...prev, [scope]: nextRoundResults }));
        setRoundQueuesByDeck((prev) => ({ ...prev, [scope]: nextQueue }));
        setCardFeedback('none');
        setIsFlipped(false);
        setShowHint(false);

        if (nextQueue.length === 0) {
          setRoundCursor(0);
          finalizeRound(level, nextRoundResults, nextDeckStatus);
        } else {
          setRoundCursor((prev) => (prev >= nextQueue.length ? 0 : prev));
        }
        advanceTimerRef.current = null;
      }, delay);
    },
    [
      activeDeck.level,
      activeQueueIds,
      cardFeedback,
      currentCard,
      deckKey,
      finalizeRound,
      roundPhase,
      roundResultsByDeck,
      statusByDeck,
    ]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (roundPhase !== 'playing') return;
      if (e.key === 'ArrowRight') {
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      } else if (e.key === ' ') {
        e.preventDefault();
        setIsFlipped((f) => !f);
      } else if (e.key.toLowerCase() === 'g') {
        rateCard(true);
      } else if (e.key.toLowerCase() === 'n') {
        rateCard(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNext, handlePrev, rateCard, roundPhase]);

  const nextLevelDeck =
    activeDeck.level === 'easy'
      ? decks.find((d) => d.level === 'medium')
      : activeDeck.level === 'medium'
      ? decks.find((d) => d.level === 'hard')
      : null;

  // Analytics metrics for the completed round screen
  const latestRound = deckHistory[0];
  const finalKnownPct = latestRound ? latestRound.roundPercent : deckMasteredPct;
  const finalUnknownPct = 100 - finalKnownPct;
  const finalKnownCount = latestRound ? latestRound.roundKnown : knownInDeckCount;
  const finalUnknownCount = latestRound
    ? latestRound.roundUnknown
    : unknownInDeckCount;
  const finalTotalCount = latestRound ? latestRound.roundTotal : totalCardsInDeck;

  const displayDeltaPercent =
    latestRound?.mode === 'unknown_only'
      ? latestRound.deltaDeckPercent
      : latestRound?.deltaRoundPercent ?? latestRound?.deltaDeckPercent ?? null;

  const missedCardsInRound = useMemo(() => {
    if (roundUnknownIds.length > 0) {
      return activeDeck.cards.filter((c) => roundUnknownIds.includes(c.id));
    }
    return activeDeck.cards.filter((c) => deckStatus[c.id] === 'unknown');
  }, [activeDeck.cards, deckStatus, roundUnknownIds]);

  const mascotFeedback = useMemo(
    () =>
      getMascotFeedback(
        finalKnownPct,
        deckMasteredPct,
        displayDeltaPercent,
        missedCardsInRound.length,
        latestRound?.roundNumber || 1
      ),
    [
      deckMasteredPct,
      displayDeltaPercent,
      finalKnownPct,
      latestRound?.roundNumber,
      missedCardsInRound.length,
    ]
  );

  // SVG Donut (Kreisdiagramm) geometry
  const donutRadius = 62;
  const donutCircumference = 2 * Math.PI * donutRadius;
  const knownArcLength = (finalKnownPct / 100) * donutCircumference;

  return (
    <div className="space-y-6">
      {/* 3 Color-Coded NotebookLM Levels: Grün = Leicht, Orange = Mittel, Rot = Schwer */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {decks.map((deck) => {
          const st = LEVEL_STYLES[deck.level];
          const isSelected = deck.level === activeDeck.level;
          const dStatus = statusByDeck[deckKey(deck.level)] || {};
          const deckKnown = deck.cards.filter(
            (c) => dStatus[c.id] === 'known'
          ).length;
          const deckPct = Math.round(
            (deckKnown / Math.max(deck.cards.length, 1)) * 100
          );
          return (
            <button
              key={deck.level}
              type="button"
              onClick={() => switchDeck(deck.level)}
              style={!isSelected ? st.tabIdleEdgeStyle : undefined}
              className={`text-left rounded-2xl p-4 sm:p-5 border transition-all duration-200 cursor-pointer ${
                isSelected ? st.tabActive : st.tabIdle
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-xs font-bold tracking-wide">
                  {st.levelLabel} · {st.colorName}
                </span>
                <span className="font-mono text-xs font-bold tabular-nums opacity-95">
                  {deckKnown}/{deck.cards.length} ({deckPct}%)
                </span>
              </div>
              <div className="font-display font-bold text-base leading-snug">
                {deck.title.replace(/^Level \d+ · /, '')}
              </div>
              <p
                className={`text-xs mt-1 line-clamp-2 leading-relaxed ${
                  isSelected ? 'text-white/90' : 'opacity-85'
                }`}
              >
                {deck.subtitle}
              </p>

              <div
                className={`w-full h-1.5 rounded-full overflow-hidden mt-3 ${
                  isSelected ? st.tabProgressTrack : 'bg-black/10'
                }`}
              >
                <div
                  className={`h-full transition-all duration-500 ${
                    isSelected ? st.tabProgressFill : st.progressFill
                  }`}
                  style={{ width: `${deckPct}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Deck Stage */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-7 shadow-xs">
        {/* Toolbar Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className={style.accentText}>
                {activeDeck.badgeLabel} ({style.colorName}) · {totalCardsInDeck}{' '}
                Original-Karten
              </span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              {roundPhase === 'playing' ? (
                <>
                  <span className="font-mono text-slate-600 tabular-nums">
                    Noch {remainingCards.length} von {roundTotalInSession} offen
                  </span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span className="font-mono text-emerald-700 tabular-nums">
                    Gewusst: {roundKnownCount}
                  </span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span className="font-mono text-rose-600 tabular-nums">
                    Nicht gewusst: {roundUnknownCount}
                  </span>
                </>
              ) : roundPhase === 'finished' ? (
                <span className="font-mono text-emerald-700 tabular-nums">
                  Runde abgeschlossen · Gesamtstand: {knownInDeckCount}/
                  {totalCardsInDeck} ({deckMasteredPct}%)
                </span>
              ) : (
                <span className="font-mono text-slate-600 tabular-nums">
                  Bisher gewusst: {knownInDeckCount}/{totalCardsInDeck} (
                  {deckMasteredPct}%)
                </span>
              )}
            </div>
            <h3 className="font-display text-lg sm:text-xl font-bold text-[#0b2545] mt-1">
              {activeDeck.title}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {roundPhase === 'playing' && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    clearPendingAdvance();
                    setRoundPhaseByDeck((prev) => ({
                      ...prev,
                      [activeKey]: 'setup',
                    }));
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 min-h-[42px] rounded-xl text-xs font-semibold border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Menge ändern</span>
                </button>
                <button
                  type="button"
                  onClick={handleShuffle}
                  className="inline-flex items-center gap-1.5 px-3.5 min-h-[42px] rounded-xl text-xs font-semibold border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>Mischen</span>
                </button>
              </>
            )}

            {roundPhase === 'finished' && (
              <button
                type="button"
                onClick={() => {
                  clearPendingAdvance();
                  setRoundPhaseByDeck((prev) => ({
                    ...prev,
                    [activeKey]: 'setup',
                  }));
                }}
                className="inline-flex items-center gap-1.5 px-3.5 min-h-[42px] rounded-xl text-xs font-semibold border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Neue Menge wählen</span>
              </button>
            )}

            {Boolean(activeDeck.externalUrl) && (
              <a
                href={activeDeck.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 min-h-[42px] rounded-xl text-xs font-semibold border border-slate-200 bg-slate-50 text-[#0b2545] hover:bg-slate-100 whitespace-nowrap"
              >
                <span>1:1 in NotebookLM</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>

        {/* Round Progress Bar (shown when playing or finished) */}
        {roundPhase !== 'setup' && (
          <div className="relative w-full h-2 bg-slate-100 rounded-full overflow-hidden my-5">
            <motion.div
              className={`h-full rounded-full ${style.progressFill}`}
              initial={false}
              animate={{
                width: `${roundPhase === 'finished' ? 100 : roundProgressPct}%`,
              }}
              transition={{ type: 'spring', stiffness: 180, damping: 24 }}
            />
          </div>
        )}

        {/* STATE 0: Pre-Start Round Length Selector (Wenig -> Sehr viel / Alle) */}
        {roundPhase === 'setup' && (
          <motion.div
            key={`setup-${activeDeck.level}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="pt-5 space-y-6"
          >
            <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-gradient-to-br from-slate-50/90 via-white to-slate-50/80 p-5 sm:p-7">
              {/* Soft Ambient Corner Orbs matching Deck Color */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute -top-16 -left-16 w-56 h-56 rounded-full blur-3xl opacity-55 ${style.ambientGlowTop}`}
              />
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute -bottom-20 -right-16 w-64 h-64 rounded-full blur-3xl opacity-55 ${style.ambientGlowBottom}`}
              />

              <div className="relative z-10 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div
                      className={`inline-flex items-center gap-1.5 text-xs font-bold ${style.accentText}`}
                    >
                      <Layers className="w-4 h-4" />
                      <span>Schritt vor dem Start · Kartenanzahl wählen</span>
                    </div>
                    <h4 className="font-display text-lg sm:text-xl font-bold text-[#0b2545] mt-1">
                      Wie viele Karten möchtest du jetzt üben?
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                      Dieses 1:1 NotebookLM-Set enthält{' '}
                      <strong className="text-[#0b2545]">
                        {totalCardsInDeck} Karteikarten
                      </strong>
                      . Wähle zwischen einer kurzen Runde und dem kompletten Stapel.
                    </p>
                  </div>

                  {/* Quick Order Toggle */}
                  <div
                    className="inline-flex items-center p-1 rounded-xl bg-white/90 border border-slate-200 shadow-2xs self-start sm:self-center shrink-0"
                    role="group"
                    aria-label="Kartenreihenfolge"
                  >
                    <button
                      type="button"
                      onClick={() => setShuffleBeforeStart(true)}
                      className={`inline-flex items-center gap-1.5 px-3 min-h-[38px] rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                        shuffleBeforeStart
                          ? 'bg-[#0b2545] text-white'
                          : 'text-slate-600 hover:text-[#0b2545]'
                      }`}
                    >
                      <Shuffle className="w-3.5 h-3.5" />
                      <span>Gemischt</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShuffleBeforeStart(false)}
                      className={`inline-flex items-center gap-1.5 px-3 min-h-[38px] rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                        !shuffleBeforeStart
                          ? 'bg-[#0b2545] text-white'
                          : 'text-slate-600 hover:text-[#0b2545]'
                      }`}
                    >
                      <span>1:1 Reihenfolge</span>
                    </button>
                  </div>
                </div>

                {/* Amount Presets Grid: Wenig -> Mittelviel -> Viel -> Sehr viel (Alle) */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  {amountOptions.map((opt) => {
                    const isPicked = selectedPreset.id === opt.id;
                    return (
                      <motion.button
                        key={opt.id}
                        type="button"
                        whileTap={{ scale: 0.98 }}
                        onClick={() =>
                          setAmountChoiceByDeck((prev) => ({
                            ...prev,
                            [activeKey]: opt.id,
                          }))
                        }
                        className={`text-left rounded-2xl p-4 border backdrop-blur-md transition-all cursor-pointer flex flex-col justify-between gap-2.5 min-h-[112px] ${
                          isPicked
                            ? style.presetActiveClass
                            : 'border-slate-200/90 bg-white/85 hover:bg-white text-[#0b2545]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-display text-sm font-extrabold">
                            {opt.label}
                          </span>
                          <span className="font-mono text-base font-extrabold tabular-nums">
                            {opt.count}
                          </span>
                        </div>

                        <div className="space-y-1.5">
                          <div className="text-[11px] font-medium opacity-80">
                            {opt.desc}
                          </div>
                          <div className="w-full h-1.5 rounded-full bg-slate-200/80 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${style.presetFillBar}`}
                              style={{ width: `${opt.ratioPct}%` }}
                            />
                          </div>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>

                {/* Start Action Row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                  <p className="text-xs text-slate-500">
                    {shuffleBeforeStart
                      ? 'Hinweis: Ungelernte und unsichere Karten werden bei kleineren Runden bevorzugt zuerst gewählt.'
                      : `Startet direkt mit Karte 1 bis ${selectedPreset.count} in der exakten NotebookLM-Reihenfolge.`}
                  </p>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() =>
                      startConfiguredRound(
                        activeDeck.level,
                        selectedPreset.id,
                        shuffleBeforeStart
                      )
                    }
                    className={`inline-flex items-center justify-center gap-2 px-6 min-h-[50px] rounded-xl text-sm font-bold transition-all cursor-pointer shrink-0 ${style.startButtonClass}`}
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>
                      Runde mit {selectedPreset.count}{' '}
                      {selectedPreset.count === 1 ? 'Karte' : 'Karten'} starten
                    </span>
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* STATE A: Interactive Frosted-Glass 3D Flashcard Queue */}
        {roundPhase === 'playing' && currentCard && (
          <div className="max-w-2xl mx-auto pt-2 pb-1 relative">
            {/* Ambient Frosted Backdrop Field behind the card stack */}
            <div className="relative rounded-[28px] p-2 sm:p-4 bg-gradient-to-br from-slate-100/70 via-white/75 to-slate-100/70 border border-slate-200/60 overflow-visible">
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute -top-6 -left-6 w-48 h-48 rounded-full blur-3xl opacity-65 ${style.ambientGlowTop}`}
              />
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute -bottom-6 -right-6 w-52 h-52 rounded-full blur-3xl opacity-65 ${style.ambientGlowBottom}`}
              />

              <AnimatePresence>
                {cardFeedback === 'known' && (
                  <div
                    key={`burst-known-${burstKey}`}
                    className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center overflow-visible"
                    aria-hidden="true"
                  >
                    <motion.div
                      initial={{ scale: 0.85, opacity: 0.9 }}
                      animate={{ scale: 1.18, opacity: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute inset-2 rounded-3xl border-4 border-emerald-400"
                    />

                    <motion.div
                      initial={{ opacity: 0, y: 12, scale: 0.75 }}
                      animate={{ opacity: 1, y: -26, scale: 1.05 }}
                      exit={{ opacity: 0, y: -44, scale: 0.95 }}
                      transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute -top-3 px-4 py-1.5 rounded-full bg-emerald-600 text-white font-display text-xs sm:text-sm font-bold shadow-lg shadow-emerald-600/35 flex items-center gap-1.5"
                    >
                      <Sparkles className="w-4 h-4 text-amber-300" />
                      <span>Gewusst! Abgehakt</span>
                    </motion.div>

                    {KNOWN_BURST_RAYS.map((ray, i) => {
                      const rad = (ray.angle * Math.PI) / 180;
                      return (
                        <motion.span
                          key={i}
                          initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                          animate={{
                            x: Math.cos(rad) * ray.dist,
                            y: Math.sin(rad) * ray.dist,
                            scale: [0, 1.3, 0.4],
                            opacity: [1, 1, 0],
                          }}
                          transition={{
                            duration: 0.55,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          style={{
                            width: ray.size,
                            height: ray.size,
                            backgroundColor: ray.color,
                          }}
                          className="absolute rounded-full shadow-xs"
                        />
                      );
                    })}
                  </div>
                )}

                {cardFeedback === 'unknown' && (
                  <div
                    key={`burst-unknown-${burstKey}`}
                    className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center overflow-visible"
                    aria-hidden="true"
                  >
                    <motion.div
                      initial={{ scale: 0.92, opacity: 0.9 }}
                      animate={{ scale: 1.14, opacity: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute inset-2 rounded-3xl border-4 border-rose-400"
                    />

                    <motion.div
                      initial={{ opacity: 0, y: 12, scale: 0.78 }}
                      animate={{ opacity: 1, y: -26, scale: 1.04 }}
                      exit={{ opacity: 0, y: -42, scale: 0.95 }}
                      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute -top-3 px-4 py-1.5 rounded-full bg-rose-600 text-white font-display text-xs sm:text-sm font-bold shadow-lg shadow-rose-600/35 flex items-center gap-1.5"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-amber-200" />
                      <span>Nicht gewusst · Vorgemerkt</span>
                    </motion.div>

                    {UNKNOWN_BURST_RAYS.map((ray, i) => {
                      const rad = (ray.angle * Math.PI) / 180;
                      return (
                        <motion.span
                          key={i}
                          initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                          animate={{
                            x: Math.cos(rad) * ray.dist,
                            y: Math.sin(rad) * ray.dist,
                            scale: [0, 1.2, 0.3],
                            opacity: [1, 1, 0],
                          }}
                          transition={{
                            duration: 0.48,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          style={{
                            width: ray.size,
                            height: ray.size,
                            backgroundColor: ray.color,
                          }}
                          className="absolute rounded-full shadow-xs"
                        />
                      );
                    })}
                  </div>
                )}
              </AnimatePresence>

              {/* Physical Frosted-Glass Deck Stack Layers */}
              <div className="relative pb-4">
                {remainingCards.length > 2 && (
                  <div
                    aria-hidden="true"
                    style={style.stackGlassStyle}
                    className="pointer-events-none absolute inset-x-4 top-3 bottom-0 rounded-3xl border backdrop-blur-md opacity-75"
                  />
                )}
                {remainingCards.length > 1 && (
                  <div
                    aria-hidden="true"
                    style={style.stackGlassStyle}
                    className="pointer-events-none absolute inset-x-2 top-1.5 bottom-2 rounded-3xl border backdrop-blur-md opacity-90"
                  />
                )}

                <AnimatePresence mode="wait" custom={slideDirection}>
                  <motion.div
                    key={currentCard.id}
                    custom={slideDirection}
                    initial={{
                      opacity: 0,
                      x: slideDirection * 44,
                      scale: 0.97,
                    }}
                    animate={{
                      opacity: cardFeedback !== 'none' ? 0.95 : 1,
                      x:
                        cardFeedback === 'known'
                          ? 22
                          : cardFeedback === 'unknown'
                          ? -20
                          : 0,
                      rotate:
                        cardFeedback === 'known'
                          ? 2
                          : cardFeedback === 'unknown'
                          ? -2.2
                          : 0,
                      scale:
                        cardFeedback === 'known'
                          ? 1.02
                          : cardFeedback === 'unknown'
                          ? 0.985
                          : 1,
                    }}
                    exit={{
                      opacity: 0,
                      x:
                        cardFeedback === 'unknown'
                          ? -64
                          : cardFeedback === 'known'
                          ? 64
                          : -slideDirection * 48,
                      scale: 0.94,
                    }}
                    transition={{
                      duration: 0.24,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    onTouchStart={(e) => {
                      const touch = e.touches[0];
                      touchStartRef.current = {
                        x: touch.clientX,
                        y: touch.clientY,
                      };
                    }}
                    onTouchEnd={(e) => {
                      if (!touchStartRef.current) return;
                      const touch = e.changedTouches[0];
                      const dx = touch.clientX - touchStartRef.current.x;
                      const dy = touch.clientY - touchStartRef.current.y;
                      touchStartRef.current = null;
                      if (
                        Math.abs(dx) > 60 &&
                        Math.abs(dx) > Math.abs(dy) * 1.4
                      ) {
                        if (dx < 0) handleNext();
                        else handlePrev();
                      }
                    }}
                    data-no-studio-swipe="true"
                    className="perspective-1400 relative z-10"
                  >
                    <motion.div
                      role="button"
                      tabIndex={0}
                      aria-label={
                        isFlipped
                          ? 'Karteikarte umdrehen zur Frage'
                          : 'Karteikarte umdrehen zur Lösung'
                      }
                      onClick={() => {
                        if (cardFeedback !== 'none') return;
                        setIsFlipped((f) => !f);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          setIsFlipped((f) => !f);
                        }
                      }}
                      animate={{
                        rotateY: isFlipped ? 180 : 0,
                      }}
                      transition={{
                        type: 'spring',
                        stiffness: 250,
                        damping: 24,
                        mass: 0.92,
                      }}
                      style={{
                        boxShadow:
                          cardFeedback === 'known'
                            ? '0 0 0 2.5px #10b981, 0 0 42px rgba(16, 185, 129, 0.55)'
                            : cardFeedback === 'unknown'
                            ? '0 0 0 2.5px #f43f5e, 0 0 36px rgba(244, 63, 94, 0.42)'
                            : deckStatus[currentCard.id] === 'known'
                            ? style.knownBoxShadow
                            : style.glassBoxShadow,
                      }}
                      className="preserve-3d relative w-full min-h-[300px] sm:min-h-[340px] rounded-3xl cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0d9488]"
                    >
                      {/* Shimmer Sweep for Known or Unknown */}
                      {cardFeedback !== 'none' && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 z-30 rounded-3xl overflow-hidden"
                        >
                          <div
                            className={`animate-card-shimmer absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent ${
                              cardFeedback === 'known'
                                ? 'via-emerald-300/65'
                                : 'via-rose-300/65'
                            } to-transparent`}
                          />
                        </div>
                      )}

                      {/* FRONT FACE (Frage) — Frosted Glass + Soft Edge-Fade Glow */}
                      <div
                        className={`backface-hidden absolute inset-0 rounded-3xl border bg-white/80 backdrop-blur-2xl overflow-hidden flex flex-col justify-between ${
                          cardFeedback === 'known'
                            ? 'border-emerald-400'
                            : cardFeedback === 'unknown'
                            ? 'border-rose-400'
                            : style.cardBorderClass
                        }`}
                      >
                        {/* Soft Edge-Fade Color Wash fading seamlessly into clear frosted center */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0"
                          style={{ backgroundImage: style.frontEdgeGradient }}
                        />
                        {/* Top-edge specular glass glint */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent opacity-90"
                        />

                        <div className="relative z-10 px-5 py-5 sm:px-8 sm:py-7 flex-1 flex flex-col justify-between">
                          <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                            <span className={style.accentText}>
                              Frage · {activeDeck.badgeLabel} ({style.colorName})
                            </span>
                            {deckStatus[currentCard.id] === 'known' ? (
                              <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                                <CheckCircle2 className="w-4 h-4" />
                                <span>Zuvor gewusst</span>
                              </span>
                            ) : deckStatus[currentCard.id] === 'unknown' ? (
                              <span className="inline-flex items-center gap-1 text-rose-600 font-bold">
                                <XCircle className="w-4 h-4" />
                                <span>Wiederholung</span>
                              </span>
                            ) : (
                              <span className="font-mono text-slate-400 tabular-nums">
                                #{String(safeCursor + 1).padStart(2, '0')}
                              </span>
                            )}
                          </div>

                          <div className="my-auto py-4">
                            <p className="font-display text-xl sm:text-2xl font-bold text-[#0b2545] leading-snug text-balance whitespace-pre-line">
                              {renderFormattedText(currentCard.front)}
                            </p>

                            {currentCard.hint && (
                              <div className="mt-4">
                                {showHint ? (
                                  <p className="text-xs sm:text-sm text-slate-700 bg-white/80 backdrop-blur-md border border-slate-200/80 rounded-xl px-3.5 py-2.5">
                                    Hinweis: {currentCard.hint}
                                  </p>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setShowHint(true);
                                    }}
                                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#0b2545] py-1 cursor-pointer"
                                  >
                                    <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                                    <span>Hinweis einblenden</span>
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="relative z-10 px-5 sm:px-8 py-3 bg-white/45 backdrop-blur-md border-t border-slate-900/5 flex items-center justify-between text-xs text-slate-600">
                          <span className="inline-flex items-center gap-1.5 font-medium">
                            <RotateCw className="w-3.5 h-3.5" />
                            <span>Antippen oder Leertaste zum Umdrehen</span>
                          </span>
                          <span className="font-mono tabular-nums font-semibold">
                            Rest: {remainingCards.length}
                          </span>
                        </div>
                      </div>

                      {/* BACK FACE (Lösung) — Frosted Pearl Glass + Soft Edge-Fade Glow */}
                      <div
                        className={`backface-hidden rotate-y-180 absolute inset-0 rounded-3xl border bg-white/86 backdrop-blur-2xl overflow-hidden flex flex-col justify-between ${
                          cardFeedback === 'known'
                            ? 'border-emerald-400'
                            : cardFeedback === 'unknown'
                            ? 'border-rose-400'
                            : style.cardBorderClass
                        }`}
                      >
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0"
                          style={{ backgroundImage: style.backEdgeGradient }}
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent opacity-90"
                        />

                        <div className="relative z-10 px-5 py-5 sm:px-8 sm:py-7 flex-1 flex flex-col justify-between">
                          <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                            <span className="text-[#0b2545] font-bold">
                              Lösung · {activeDeck.badgeLabel} ({style.colorName})
                            </span>
                            <span className="font-mono text-slate-500 tabular-nums">
                              Noch {remainingCards.length} offen
                            </span>
                          </div>

                          <div className="my-auto py-4">
                            <p className="text-base sm:text-xl text-[#0b2545] leading-relaxed font-semibold whitespace-pre-line">
                              {renderFormattedText(currentCard.back)}
                            </p>
                          </div>
                        </div>

                        <div className="relative z-10 px-5 sm:px-8 py-3 bg-white/45 backdrop-blur-md border-t border-slate-900/5 flex items-center justify-between text-xs text-slate-600">
                          <span className="inline-flex items-center gap-1.5 font-medium">
                            <RotateCw className="w-3.5 h-3.5" />
                            <span>Zurück zur Frage · Unten bewerten</span>
                          </span>
                          <span className="font-mono tabular-nums font-semibold">
                            {roundAnsweredIds.length + 1}/{roundTotalInSession}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Action & Navigation Controls */}
            <div className="mt-4 sm:mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="grid grid-cols-2 sm:flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrev}
                  disabled={remainingCards.length <= 1}
                  className="inline-flex items-center justify-center gap-1.5 px-4 min-h-[46px] rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 active:scale-[0.98] transition-all cursor-pointer disabled:cursor-not-allowed"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Überspringen</span>
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  disabled={remainingCards.length <= 1}
                  className="inline-flex items-center justify-center gap-1.5 px-4 min-h-[46px] rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 active:scale-[0.98] transition-all cursor-pointer disabled:cursor-not-allowed"
                >
                  <span>Später</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:flex items-center gap-2.5">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => rateCard(false)}
                  disabled={cardFeedback !== 'none'}
                  className="inline-flex items-center justify-center gap-2 px-4 min-h-[48px] rounded-xl border-2 border-rose-200 bg-rose-50 hover:bg-rose-100 hover:border-rose-300 text-rose-800 text-sm font-bold shadow-xs transition-all cursor-pointer disabled:opacity-65"
                >
                  <XCircle className="w-4 h-4 shrink-0" />
                  <span>Nicht gewusst</span>
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => rateCard(true)}
                  disabled={cardFeedback !== 'none'}
                  className="inline-flex items-center justify-center gap-2 px-5 min-h-[48px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm shadow-emerald-600/25 transition-all cursor-pointer disabled:opacity-75"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Gewusst!</span>
                </motion.button>
              </div>
            </div>

            <p className="hidden sm:block text-center text-xs text-slate-400 mt-4">
              Tastatur: Leertaste = Umdrehen · G = Gewusst · N = Nicht gewusst · Pfeiltasten = Später ansehen
            </p>
          </div>
        )}

        {/* STATE B: End-of-Round Analytics, Kreisdiagramm, Improvement Delta & Mascot Reaction */}
        {roundPhase === 'finished' && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-6 pt-1"
          >
            {/* Mascot Reaction + Improvement Headline */}
            <div
              className={`rounded-2xl border p-5 sm:p-6 ${mascotFeedback.toneClass}`}
            >
              <div className="flex flex-col md:flex-row items-center gap-5">
                <div className="w-22 h-26 sm:w-26 sm:h-30 shrink-0 flex items-center justify-center drop-shadow-[0_10px_16px_rgba(11,37,69,0.2)] animate-mascot-float">
                  <MascotAvatar
                    mood={mascotFeedback.mood}
                    className="w-full h-full"
                  />
                </div>

                <div className="flex-1 space-y-2.5 text-center md:text-left">
                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5 text-xs font-bold">
                    <span className="inline-flex items-center gap-1.5 text-[#0b2545]">
                      <BarChart3 className="w-4 h-4 text-[#0d9488]" />
                      <span>
                        Runde #{latestRound?.roundNumber || 1} abgeschlossen ·{' '}
                        {roundMode === 'unknown_only'
                          ? 'Wiederholung nicht gewusster Karten'
                          : `${finalTotalCount} Karten geübt`}
                      </span>
                    </span>

                    {displayDeltaPercent !== null && (
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg border font-mono tabular-nums ${
                          displayDeltaPercent > 0
                            ? 'bg-emerald-600 text-white border-emerald-700'
                            : displayDeltaPercent < 0
                            ? 'bg-rose-600 text-white border-rose-700'
                            : 'bg-white text-slate-700 border-slate-300'
                        }`}
                      >
                        {displayDeltaPercent > 0 ? (
                          <TrendingUp className="w-3.5 h-3.5" />
                        ) : displayDeltaPercent < 0 ? (
                          <TrendingDown className="w-3.5 h-3.5" />
                        ) : null}
                        <span>
                          {displayDeltaPercent > 0
                            ? `+${displayDeltaPercent}% Steigerung`
                            : displayDeltaPercent < 0
                            ? `${displayDeltaPercent}% zur Vorrunde`
                            : '±0% zur Vorrunde'}
                        </span>
                      </span>
                    )}
                  </div>

                  <h4 className="font-display text-xl sm:text-2xl font-extrabold text-[#0b2545]">
                    {mascotFeedback.headline}
                  </h4>

                  <p className="text-sm sm:text-base font-medium leading-relaxed bg-white/85 rounded-xl p-3.5 sm:p-4 border border-slate-200/80 text-slate-800">
                    „{mascotFeedback.speech}“
                  </p>
                </div>
              </div>
            </div>

            {/* Kreisdiagramm (Donut Chart) + Clear Labeled Analytics */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-[#f8fafc] p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-6">
                {/* Animated SVG Donut Chart */}
                <div className="relative w-40 h-40 shrink-0 flex items-center justify-center">
                  <svg
                    viewBox="0 0 160 160"
                    className="w-40 h-40 -rotate-90"
                    role="img"
                    aria-label={`Kreisdiagramm: ${finalKnownPct}% gewusst, ${finalUnknownPct}% nicht gewusst`}
                  >
                    <circle
                      cx="80"
                      cy="80"
                      r={donutRadius}
                      fill="none"
                      stroke="#fda4af"
                      strokeWidth="22"
                    />
                    <motion.circle
                      cx="80"
                      cy="80"
                      r={donutRadius}
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="22"
                      strokeLinecap={finalKnownPct === 100 ? 'butt' : 'round'}
                      strokeDasharray={donutCircumference}
                      initial={{ strokeDashoffset: donutCircumference }}
                      animate={{
                        strokeDashoffset: donutCircumference - knownArcLength,
                      }}
                      transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                    <span className="font-mono text-2xl font-extrabold text-[#0b2545] tabular-nums">
                      {finalKnownPct}%
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500">
                      Gewusst
                    </span>
                  </div>
                </div>

                {/* Crystal-Clear Labeled Breakdown */}
                <div className="flex-1 w-full space-y-3">
                  <div className="text-xs font-bold text-slate-500">
                    Auswertung dieser Runde ({finalTotalCount} Karten)
                  </div>

                  <div className="rounded-xl border border-emerald-200 bg-white px-3.5 py-2.5 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-emerald-900">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Gewusst</span>
                    </span>
                    <span className="font-mono text-sm font-extrabold text-emerald-700 tabular-nums">
                      {finalKnownCount} ({finalKnownPct}%)
                    </span>
                  </div>

                  <div className="rounded-xl border border-rose-200 bg-white px-3.5 py-2.5 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-rose-900">
                      <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                      <span>Nicht gewusst</span>
                    </span>
                    <span className="font-mono text-sm font-extrabold text-rose-700 tabular-nums">
                      {finalUnknownCount} ({finalUnknownPct}%)
                    </span>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-600">
                      Gesamt-Beherrschung Set
                    </span>
                    <span className="font-mono text-sm font-extrabold text-[#0b2545] tabular-nums">
                      {knownInDeckCount}/{totalCardsInDeck} ({deckMasteredPct}%)
                    </span>
                  </div>
                </div>
              </div>

              {/* Next Steps & Round-over-Round Improvement History */}
              <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  <h5 className="font-display text-base font-bold text-[#0b2545]">
                    Empfohlener nächster Schritt
                  </h5>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {missedCardsInRound.length > 0
                      ? `Gehe jetzt gezielt die ${missedCardsInRound.length} nicht gewussten Karten durch — oder wähle eine neue Kartenmenge (wenig bis sehr viel).`
                      : `Du hast alle ${finalTotalCount} Karten dieser Runde gewusst! Du kannst die Kartenanzahl steigern, alle ${totalCardsInDeck} Karten üben oder das Level wechseln.`}
                  </p>

                  <div className="flex flex-col sm:flex-row flex-wrap gap-2.5 pt-1">
                    {missedCardsInRound.length > 0 && (
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        onClick={() =>
                          startConfiguredRound(
                            activeDeck.level,
                            'unknown_only',
                            shuffleBeforeStart
                          )
                        }
                        className="inline-flex items-center justify-center gap-2 px-4 min-h-[48px] rounded-xl bg-[#0b2545] hover:bg-[#133868] text-white text-xs sm:text-sm font-bold cursor-pointer shadow-xs"
                      >
                        <RotateCcw className="w-4 h-4 shrink-0" />
                        <span>
                          Nur nicht gewusste üben ({missedCardsInRound.length})
                        </span>
                      </motion.button>
                    )}

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      onClick={() =>
                        startConfiguredRound(
                          activeDeck.level,
                          'alle',
                          shuffleBeforeStart
                        )
                      }
                      className={`inline-flex items-center justify-center gap-2 px-4 min-h-[48px] rounded-xl text-xs sm:text-sm font-bold cursor-pointer ${
                        missedCardsInRound.length === 0
                          ? 'bg-[#0b2545] hover:bg-[#133868] text-white'
                          : 'border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[#0b2545]'
                      }`}
                    >
                      <RotateCcw className="w-4 h-4 shrink-0" />
                      <span>Alle {totalCardsInDeck} Karten üben</span>
                    </motion.button>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      onClick={() =>
                        setRoundPhaseByDeck((prev) => ({
                          ...prev,
                          [activeKey]: 'setup',
                        }))
                      }
                      className="inline-flex items-center justify-center gap-2 px-4 min-h-[48px] rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-[#0b2545] text-xs sm:text-sm font-bold cursor-pointer"
                    >
                      <SlidersHorizontal className="w-4 h-4 shrink-0" />
                      <span>Menge wählen</span>
                    </motion.button>

                    {nextLevelDeck && (
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        onClick={() => switchDeck(nextLevelDeck.level)}
                        className="inline-flex items-center justify-center gap-2 px-4 min-h-[48px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold cursor-pointer"
                      >
                        <Award className="w-4 h-4 shrink-0" />
                        <span>Weiter: {nextLevelDeck.badgeLabel}</span>
                      </motion.button>
                    )}
                  </div>
                </div>

                {/* Progress Across Rounds */}
                {deckHistory.length > 0 && (
                  <div className="pt-4 border-t border-slate-100 space-y-2">
                    <div className="text-xs font-bold text-slate-500">
                      Dein Verlauf &amp; Steigerung in diesem Set:
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {deckHistory.slice(0, 4).map((entry) => (
                        <div
                          key={entry.id}
                          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs space-y-0.5"
                        >
                          <div className="font-mono font-bold text-[#0b2545] tabular-nums">
                            Runde {entry.roundNumber}
                          </div>
                          <div className="font-mono text-emerald-700 font-extrabold tabular-nums">
                            {entry.roundPercent}% Runde
                          </div>
                          <div className="font-mono text-[11px] text-slate-500 tabular-nums">
                            Set: {entry.deckMasteredPercent}%
                            {entry.deltaDeckPercent !== null &&
                            entry.deltaDeckPercent !== 0
                              ? ` (${entry.deltaDeckPercent > 0 ? '+' : ''}${
                                  entry.deltaDeckPercent
                                }%)`
                              : ''}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Missed Cards Quick Review List */}
            {missedCardsInRound.length > 0 && (
              <div className="rounded-2xl border border-rose-200 bg-rose-50/40 p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h5 className="font-display text-sm sm:text-base font-bold text-rose-950">
                    Diese {missedCardsInRound.length} Karten solltest du dir nochmal ansehen:
                  </h5>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {missedCardsInRound.map((card) => (
                    <div
                      key={card.id}
                      className="rounded-xl border border-rose-200 bg-white p-3.5 space-y-1.5"
                    >
                      <div className="text-xs font-bold text-[#0b2545] whitespace-pre-line">
                        {renderFormattedText(card.front)}
                      </div>
                      <div className="text-xs text-slate-700 leading-relaxed border-t border-slate-100 pt-1.5 whitespace-pre-line">
                        <strong className="text-[#0d9488]">Lösung:</strong>{' '}
                        {renderFormattedText(card.back)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </div>

      {/* Complete 1:1 Deck Overview List */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <button
          type="button"
          onClick={() => setShowAllCards((v) => !v)}
          className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <Eye className={`w-4 h-4 shrink-0 ${style.accentText}`} />
            <span className="font-display text-sm sm:text-base font-bold text-[#0b2545] truncate">
              Alle {activeDeck.cards.length} Karteikarten von{' '}
              {activeDeck.badgeLabel} ({style.colorName}) anzeigen
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 shrink-0">
            <span>{showAllCards ? 'Einklappen' : 'Übersicht öffnen'}</span>
            {showAllCards ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </span>
        </button>

        {showAllCards && (
          <div className="p-4 sm:p-6 pt-2 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {activeDeck.cards.map((card, idx) => {
              const status = deckStatus[card.id];
              const isCurrent =
                roundPhase === 'playing' && currentCard?.id === card.id;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => {
                    clearPendingAdvance();
                    const pos = remainingCards.findIndex((c) => c.id === card.id);
                    if (pos >= 0 && roundPhase === 'playing') {
                      setRoundCursor(pos);
                    } else {
                      setRoundQueuesByDeck((prev) => ({
                        ...prev,
                        [activeKey]: [
                          card.id,
                          ...activeDeck.cards
                            .filter((c) => c.id !== card.id)
                            .map((c) => c.id),
                        ],
                      }));
                      setRoundResultsByDeck((prev) => ({
                        ...prev,
                        [activeKey]: {},
                      }));
                      setRoundModeByDeck((prev) => ({
                        ...prev,
                        [activeKey]: 'all',
                      }));
                      setRoundPhaseByDeck((prev) => ({
                        ...prev,
                        [activeKey]: 'playing',
                      }));
                      setRoundCursor(0);
                    }
                    setIsFlipped(false);
                    setShowHint(false);
                  }}
                  style={
                    !status
                      ? { backgroundImage: style.frontEdgeGradient }
                      : undefined
                  }
                  className={`text-left rounded-2xl p-4 border transition-all cursor-pointer flex flex-col justify-between gap-2.5 ${
                    isCurrent
                      ? `${style.cardBorderClass} bg-white/95 ring-2 ring-[#0b2545]/15 shadow-xs`
                      : status === 'known'
                      ? 'border-emerald-300 bg-emerald-50/40 hover:bg-emerald-50/70'
                      : status === 'unknown'
                      ? 'border-rose-300 bg-rose-50/40 hover:bg-rose-50/70'
                      : `${style.cardBorderClass} bg-white/90 hover:shadow-xs`
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold mb-1.5">
                      <span
                        className={`font-mono tabular-nums ${style.accentText}`}
                      >
                        Karte #{String(idx + 1).padStart(2, '0')}
                      </span>
                      {status === 'known' ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Gewusst
                        </span>
                      ) : status === 'unknown' ? (
                        <span className="inline-flex items-center gap-1 text-rose-600">
                          <XCircle className="w-3.5 h-3.5" />
                          Nicht gewusst
                        </span>
                      ) : null}
                    </div>
                    <div className="font-display text-sm font-bold text-[#0b2545] leading-snug whitespace-pre-line">
                      {renderFormattedText(card.front)}
                    </div>
                  </div>
                  <div className="pt-2 border-t border-slate-900/5 text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                    {renderFormattedText(card.back)}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
