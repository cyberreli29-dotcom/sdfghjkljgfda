import type { TestItem } from '../types';
import {
  BIO_FLY_QUESTION_BANK,
  buildShuffledGameQuestion,
  getGameUnitLabel,
} from './gameQuestions';
import { buildGameQuestionPool } from './gameEngine';
import type { GameQuestion } from './gameTypes';

export type SnakeDirection = 'UP' | 'RIGHT' | 'DOWN' | 'LEFT';

export interface GridPoint {
  x: number;
  y: number;
}

export interface SnakeConfig {
  cols: number;
  rows: number;
  quizEveryFlasks: number;
  openMouthDistanceCells: number;
}

export const SNAKE_DEFAULT_CONFIG: SnakeConfig = {
  cols: 16,
  rows: 12,
  quizEveryFlasks: 5,
  openMouthDistanceCells: 3,
};

export interface SnakeState {
  cols: number;
  rows: number;
  segments: GridPoint[]; // index 0 = head, last = tail
  prevSegments: GridPoint[]; // previous tick positions for 60 FPS interpolation
  dir: SnakeDirection;
  turnQueue: SnakeDirection[];
  food: GridPoint;
  flasksEaten: number;
  score: number;
  growingPending: number;
  justGrew: boolean;
  lastEatenPoint: GridPoint | null;
  swallowPulses: number[]; // normalized progress [0..1] along snake length
  alive: boolean;
  deathReason: 'wall' | 'self' | null;
  tickCount: number;
}

export type SegmentKind = 'head' | 'straight' | 'corner' | 'tail';

export interface SegmentPose {
  kind: SegmentKind;
  rotationRad: number;
}

export const DIR_VECTORS: Record<SnakeDirection, GridPoint> = {
  UP: { x: 0, y: -1 },
  RIGHT: { x: 1, y: 0 },
  DOWN: { x: 0, y: 1 },
  LEFT: { x: -1, y: 0 },
};

export function isOppositeDirection(a: SnakeDirection, b: SnakeDirection): boolean {
  return (
    (a === 'UP' && b === 'DOWN') ||
    (a === 'DOWN' && b === 'UP') ||
    (a === 'LEFT' && b === 'RIGHT') ||
    (a === 'RIGHT' && b === 'LEFT')
  );
}

export function directionFromDelta(dx: number, dy: number): SnakeDirection {
  if (Math.abs(dx) >= Math.abs(dy)) {
    return dx >= 0 ? 'RIGHT' : 'LEFT';
  }
  return dy >= 0 ? 'DOWN' : 'UP';
}

export function directionToRotationRad(dir: SnakeDirection): number {
  switch (dir) {
    case 'UP':
      return 0;
    case 'RIGHT':
      return Math.PI / 2;
    case 'DOWN':
      return Math.PI;
    case 'LEFT':
      return -Math.PI / 2;
  }
}

export function enqueueSnakeDirection(
  state: SnakeState,
  nextDir: SnakeDirection
): SnakeState {
  const referenceDir =
    state.turnQueue.length > 0
      ? state.turnQueue[state.turnQueue.length - 1]
      : state.dir;

  if (nextDir === referenceDir || isOppositeDirection(nextDir, referenceDir)) {
    return state;
  }
  if (state.turnQueue.length >= 2) {
    return state;
  }
  return {
    ...state,
    turnQueue: [...state.turnQueue, nextDir],
  };
}

export function spawnErlenmeyerFood(
  cols: number,
  rows: number,
  occupied: readonly GridPoint[],
  rng: () => number = Math.random
): GridPoint {
  const occupiedSet = new Set(occupied.map((p) => `${p.x},${p.y}`));
  const free: GridPoint[] = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      if (!occupiedSet.has(`${x},${y}`)) {
        free.push({ x, y });
      }
    }
  }
  if (free.length === 0) {
    return { x: Math.floor(cols / 2), y: Math.floor(rows / 2) };
  }
  const idx = Math.min(free.length - 1, Math.floor(rng() * free.length));
  return free[idx];
}

export function createInitialSnakeState(
  config: Partial<SnakeConfig> = {},
  rng: () => number = Math.random
): SnakeState {
  const cols = config.cols ?? SNAKE_DEFAULT_CONFIG.cols;
  const rows = config.rows ?? SNAKE_DEFAULT_CONFIG.rows;
  const headX = Math.max(4, Math.floor(cols * 0.35));
  const headY = Math.floor(rows / 2);

  // Start facing RIGHT with 3 clean connected segments: [head, mid, tail]
  const segments: GridPoint[] = [
    { x: headX, y: headY },
    { x: headX - 1, y: headY },
    { x: headX - 2, y: headY },
  ];

  // Place initial Erlenmeyer flask straight ahead (at least 4 cells right so player sees closed -> open transition!)
  const preferredX = Math.min(cols - 2, headX + 5);
  const food =
    preferredX > headX
      ? { x: preferredX, y: headY }
      : spawnErlenmeyerFood(cols, rows, segments, rng);

  return {
    cols,
    rows,
    segments,
    prevSegments: segments.map((s) => ({ ...s })),
    dir: 'RIGHT',
    turnQueue: [],
    food,
    flasksEaten: 0,
    score: 0,
    growingPending: 0,
    justGrew: false,
    lastEatenPoint: null,
    swallowPulses: [],
    alive: true,
    deathReason: null,
    tickCount: 0,
  };
}

/**
 * Exact requested open-mouth condition:
 * Opens mouth whenever the snake head approaches the Erlenmeyer flask in a straight line
 * along its current facing direction within `maxCells` (default 3 cells away: dist 1, 2, or 3).
 */
export function shouldOpenMouthTowardFood(
  head: GridPoint,
  dir: SnakeDirection,
  food: GridPoint,
  maxCells = SNAKE_DEFAULT_CONFIG.openMouthDistanceCells
): boolean {
  const dx = food.x - head.x;
  const dy = food.y - head.y;
  switch (dir) {
    case 'UP':
      return dx === 0 && dy < 0 && -dy <= maxCells;
    case 'DOWN':
      return dx === 0 && dy > 0 && dy <= maxCells;
    case 'LEFT':
      return dy === 0 && dx < 0 && -dx <= maxCells;
    case 'RIGHT':
      return dy === 0 && dx > 0 && dx <= maxCells;
  }
}

export function getSnakeTickIntervalMs(flasksEaten: number): number {
  // Smooth comfortable desktop pace: starts gentle (~165ms/cell) and ramps up cleanly without feeling erratic
  const speedUp = Math.min(58, flasksEaten * 2.1);
  return Math.max(105, Math.round(165 - speedUp));
}

export interface StepSnakeResult {
  state: SnakeState;
  ateFood: boolean;
  triggeredQuiz: boolean;
  died: boolean;
}

export function stepSnakeTick(
  state: SnakeState,
  config: Partial<SnakeConfig> = {},
  rng: () => number = Math.random
): StepSnakeResult {
  if (!state.alive) {
    return { state, ateFood: false, triggeredQuiz: false, died: false };
  }

  const quizEvery = config.quizEveryFlasks ?? SNAKE_DEFAULT_CONFIG.quizEveryFlasks;
  const [queuedDir, ...restQueue] = state.turnQueue;
  const activeDir =
    queuedDir && !isOppositeDirection(queuedDir, state.dir) ? queuedDir : state.dir;

  const vec = DIR_VECTORS[activeDir];
  const currentHead = state.segments[0];
  const nextHead: GridPoint = {
    x: currentHead.x + vec.x,
    y: currentHead.y + vec.y,
  };

  // Wall collision check
  if (
    nextHead.x < 0 ||
    nextHead.x >= state.cols ||
    nextHead.y < 0 ||
    nextHead.y >= state.rows
  ) {
    return {
      state: {
        ...state,
        dir: activeDir,
        turnQueue: restQueue,
        alive: false,
        deathReason: 'wall',
      },
      ateFood: false,
      triggeredQuiz: false,
      died: true,
    };
  }

  const ateFood = nextHead.x === state.food.x && nextHead.y === state.food.y;
  const willGrowThisTick = ateFood || state.growingPending > 0;

  // Tail moves out of its cell unless growing this tick, so moving into the vacating tail cell is legal
  const bodyToCheck = willGrowThisTick
    ? state.segments
    : state.segments.slice(0, state.segments.length - 1);

  const hitSelf = bodyToCheck.some((seg) => seg.x === nextHead.x && seg.y === nextHead.y);
  if (hitSelf) {
    return {
      state: {
        ...state,
        dir: activeDir,
        turnQueue: restQueue,
        alive: false,
        deathReason: 'self',
      },
      ateFood: false,
      triggeredQuiz: false,
      died: true,
    };
  }

  const prevSegments = state.segments.map((s) => ({ ...s }));
  const nextSegments: GridPoint[] = willGrowThisTick
    ? [nextHead, ...state.segments.map((s) => ({ ...s }))]
    : [nextHead, ...state.segments.slice(0, state.segments.length - 1).map((s) => ({ ...s }))];

  const nextGrowingPending = Math.max(
    0,
    state.growingPending + (ateFood ? 1 : 0) - (willGrowThisTick ? 1 : 0)
  );
  const nextFlasksEaten = state.flasksEaten + (ateFood ? 1 : 0);
  const nextFood = ateFood
    ? spawnErlenmeyerFood(state.cols, state.rows, nextSegments, rng)
    : state.food;

  // Advance any swallow bulges traveling down the snake spine
  const nextPulses = state.swallowPulses
    .map((p) => p + 1)
    .filter((p) => p < nextSegments.length);
  if (ateFood) {
    nextPulses.push(0);
  }

  const triggeredQuiz =
    ateFood && quizEvery > 0 && nextFlasksEaten > 0 && nextFlasksEaten % quizEvery === 0;

  return {
    state: {
      ...state,
      segments: nextSegments,
      prevSegments,
      dir: activeDir,
      turnQueue: restQueue,
      food: nextFood,
      flasksEaten: nextFlasksEaten,
      score: state.score + (ateFood ? 1 : 0),
      growingPending: nextGrowingPending,
      justGrew: willGrowThisTick,
      lastEatenPoint: ateFood ? { ...nextHead } : state.lastEatenPoint,
      swallowPulses: nextPulses,
      tickCount: state.tickCount + 1,
    },
    ateFood,
    triggeredQuiz,
    died: false,
  };
}

/**
 * Resolves exact tile sprite type & rotation for segment at `index` in `segments`:
 * - Head sprite faces UP (connects BOTTOM).
 * - Tail sprite connects TOP (tip points DOWN).
 * - Straight sprite connects TOP & BOTTOM.
 * - Corner sprite (`Viereck_mit_Kurve_erstellen`) connects BOTTOM & RIGHT at rotation 0.
 */
export function resolveSegmentPose(
  segments: readonly GridPoint[],
  index: number,
  headDir: SnakeDirection
): SegmentPose {
  if (index === 0) {
    return {
      kind: 'head',
      rotationRad: directionToRotationRad(headDir),
    };
  }

  const curr = segments[index];
  const prev = segments[index - 1];

  if (index === segments.length - 1) {
    const towardPrev = directionFromDelta(prev.x - curr.x, prev.y - curr.y);
    return {
      kind: 'tail',
      rotationRad: directionToRotationRad(towardPrev),
    };
  }

  const next = segments[index + 1];
  const dPrev = directionFromDelta(prev.x - curr.x, prev.y - curr.y);
  const dNext = directionFromDelta(next.x - curr.x, next.y - curr.y);

  // Straight segment if connections are opposite (UP/DOWN or LEFT/RIGHT)
  if (isOppositeDirection(dPrev, dNext)) {
    const vertical = dPrev === 'UP' || dPrev === 'DOWN';
    return {
      kind: 'straight',
      rotationRad: vertical ? 0 : Math.PI / 2,
    };
  }

  // Corner sprite at rot=0 connects BOTTOM (DOWN) & RIGHT
  const pair = new Set<SnakeDirection>([dPrev, dNext]);
  if (pair.has('DOWN') && pair.has('RIGHT')) {
    return { kind: 'corner', rotationRad: 0 };
  }
  if (pair.has('DOWN') && pair.has('LEFT')) {
    return { kind: 'corner', rotationRad: Math.PI / 2 };
  }
  if (pair.has('UP') && pair.has('LEFT')) {
    return { kind: 'corner', rotationRad: Math.PI };
  }
  // UP & RIGHT
  return { kind: 'corner', rotationRad: -Math.PI / 2 };
}

const BONUS_LAB_QUESTIONS: readonly {
  unitId: string;
  unitLabel: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}[] = [
  {
    unitId: 'chemie-labor-bonus',
    unitLabel: 'Chemie · Laborpraxis',
    prompt: 'Wofür eignet sich ein Erlenmeyerkolben durch seine konische Form im Labor besonders gut?',
    options: [
      'Zum gefahrlosen Schwenken und Mischen von Lösungen ohne Überschwappen',
      'Als hochpräziser Messzylinder auf 0,01 ml genau',
      'Als Vakuum-Zentrifuge bei 15.000 U/min',
      'Zur Schmelzpunktbestimmung fester Salze bis 1200 °C',
    ],
    correctIndex: 0,
    explanation:
      'Durch die nach oben verjüngte Kegelform lassen sich Flüssigkeiten im Erlenmeyerkolben sicher schwenken, titrieren und erhitzen.',
  },
  {
    unitId: 'chemie-labor-bonus',
    unitLabel: 'Chemie · Analytik',
    prompt: 'Welchen pH-Bereich besitzen wässrige Säuren bei 25 °C?',
    options: ['pH < 7', 'Genau pH = 7', 'pH > 7 bis 14', 'Immer negativ (< 0)'],
    correctIndex: 0,
    explanation:
      'Saure Lösungen haben einen pH-Wert unter 7, neutrales reines Wasser liegt bei 7, alkalische Lösungen über 7.',
  },
  {
    unitId: 'biologie-labor-bonus',
    unitLabel: 'Biologie · Zelllehre',
    prompt: 'Welches Zellorganell wird als „Kraftwerk der Zelle“ bezeichnet, weil dort ATP produziert wird?',
    options: ['Mitochondrium', 'Golgi-Apparat', 'Lysosom', 'Peroxisom'],
    correctIndex: 0,
    explanation:
      'In den Mitochondrien läuft die Zellatmung (Citratzyklus & Atmungskette) ab, die den Großteil des zellulären ATP liefert.',
  },
  {
    unitId: 'biologie-labor-bonus',
    unitLabel: 'Biologie · Genetik',
    prompt: 'Welche Basen paaren sich in der DNA-Doppelhelix komplementär miteinander?',
    options: [
      'Adenin mit Thymin & Guanin mit Cytosin',
      'Adenin mit Uracil & Thymin mit Cytosin',
      'Adenin mit Guanin & Cytosin mit Thymin',
      'Guanin mit Uracil & Adenin mit Cytosin',
    ],
    correctIndex: 0,
    explanation:
      'In der DNA bildet Adenin zwei Wasserstoffbrücken mit Thymin (A–T) und Guanin drei mit Cytosin (G–C).',
  },
  {
    unitId: 'chemie-labor-bonus',
    unitLabel: 'Chemie · Laborpraxis',
    prompt: 'Wie lautet die wichtige Sicherheitsregel beim Verdünnen konzentrierter Schwefelsäure mit Wasser?',
    options: [
      '„Erst das Wasser, dann die Säure – sonst geschieht das Ungeheure!“',
      '„Erst die Säure, dann das Wasser – mischt sich viel schneller!“',
      'Beide exakt gleichzeitig bei 100 °C zusammenkippen',
      'Schwefelsäure lässt sich niemals mit Wasser mischen',
    ],
    correctIndex: 0,
    explanation:
      'Beim Lösen entsteht stark Wärme; gibt man langsam Säure ins vorgelegte Wasser, verteilt sich die Hitze ohne gefährliches Siedeverzug-Spritzen.',
  },
  {
    unitId: 'biologie-labor-bonus',
    unitLabel: 'Anatomie · Blutkreislauf',
    prompt: 'Welche Blutzellen sind für den Sauerstofftransport mithilfe von Hämoglobin zuständig?',
    options: ['Erythrozyten', 'Leukozyten', 'Thrombozyten', 'Makrophagen'],
    correctIndex: 0,
    explanation:
      'Rote Blutkörperchen (Erythrozyten) binden Sauerstoff reversibel am eisenhaltigen Hämoglobin.',
  },
];

/**
 * Builds a mixed cross-subject quiz pool across all platform topics + lab questions
 * for the Snake 5-flask knowledge checkpoint.
 */
export function buildSnakeQuizPool(
  tests: TestItem[],
  rng: () => number = Math.random
): GameQuestion[] {
  const fromTests = buildGameQuestionPool(tests, 'all', rng);
  const curatedAll: GameQuestion[] = [];

  for (const [unitId, seeds] of Object.entries(BIO_FLY_QUESTION_BANK)) {
    const label = getGameUnitLabel(unitId, unitId);
    for (const seed of seeds) {
      curatedAll.push(buildShuffledGameQuestion(seed, unitId, label, rng));
    }
  }

  for (let i = 0; i < BONUS_LAB_QUESTIONS.length; i++) {
    const q = BONUS_LAB_QUESTIONS[i];
    curatedAll.push(
      buildShuffledGameQuestion(
        {
          id: `snake-lab-${i + 1}`,
          prompt: q.prompt,
          options: q.options,
          correctIndex: q.correctIndex,
          explanation: q.explanation,
        },
        q.unitId,
        q.unitLabel,
        rng
      )
    );
  }

  const seen = new Set<string>();
  const combined: GameQuestion[] = [];
  for (const q of [...curatedAll, ...fromTests]) {
    const key = q.prompt.trim().toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    combined.push(q);
  }

  for (let i = combined.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [combined[i], combined[j]] = [combined[j], combined[i]];
  }
  return combined;
}
