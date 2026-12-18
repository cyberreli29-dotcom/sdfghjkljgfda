import type { TestItem } from '../types';
import type {
  DifficultyPhase,
  EnemyEntity,
  EnemyKind,
  GameQuestion,
  GateEntity,
  PlayerState,
} from './gameTypes';

export const PHYSICS_CONFIG = {
  gravity: 780, // gentle floaty fall
  flapImpulse: -300, // smooth lift per click/tap
  maxFallSpeed: 375,
  maxRiseSpeed: -350,
  floatAmpPx: 3.5, // matches mascot gentle float animation
  floatFreqRad: 3.1,
  gateIntervalObstacles: 5, // DNA Knowledge Gate appears every 5 dodged obstacles
} as const;

/**
 * Progressive enemy unlock & difficulty curve matching the exact requested order:
 * 1) Vogel only
 * 2) Großes unbewegliches Virus + Vogel
 * 3) Flaches Auf-und-Ab-Hindernis + Rest
 * 4) Kleines Gasgebilde + Rest + schnelleres Tempo
 */
export function getDifficultyPhase(score: number): DifficultyPhase {
  if (score < 3) {
    return {
      level: 1,
      title: 'Phase 1 · Bio-Vögel',
      subtitle: 'Gleite geschmeidig durch den Wind und weiche den fliegenden Vögeln aus.',
      allowedEnemies: ['bird'],
      scrollSpeed: 225,
      spawnIntervalSec: 1.85,
    };
  }
  if (score < 7) {
    return {
      level: 2,
      title: 'Phase 2 · Riesen-Viren',
      subtitle: 'Große, unbewegliche Viren blockieren jetzt weite Teile des Himmels!',
      allowedEnemies: ['bird', 'virus'],
      scrollSpeed: 255,
      spawnIntervalSec: 1.68,
    };
  }
  if (score < 12) {
    return {
      level: 3,
      title: 'Phase 3 · Schwebende Barrieren',
      subtitle: 'Flache Zell-Schleusen bewegen sich jetzt von oben nach unten.',
      allowedEnemies: ['bird', 'virus', 'flatBar'],
      scrollSpeed: 285,
      spawnIntervalSec: 1.5,
    };
  }

  const extra = Math.min(115, (score - 12) * 5.5);
  const intervalTighten = Math.min(0.4, (score - 12) * 0.02);
  return {
    level: 4,
    title: 'Phase 4 · Toxische Gaswolken',
    subtitle: 'Kleine Gasgebilde & volles Tempo — höchste Reaktions-Stufe!',
    allowedEnemies: ['bird', 'virus', 'flatBar', 'gas'],
    scrollSpeed: 315 + extra,
    spawnIntervalSec: Math.max(0.98, 1.38 - intervalTighten),
  };
}

export function createInitialPlayer(arenaHeight: number, arenaWidth: number): PlayerState {
  const clampedX = Math.max(76, Math.min(205, arenaWidth * 0.22));
  return {
    x: clampedX,
    y: arenaHeight * 0.42,
    vy: -130,
    radius: Math.max(24, Math.min(34, Math.min(arenaWidth, arenaHeight) * 0.064)),
    tiltRad: 0,
    flapBoostTimer: 0,
    invulnTimer: 0.5,
  };
}

export function applyFlapImpulse(player: PlayerState): PlayerState {
  return {
    ...player,
    vy: PHYSICS_CONFIG.flapImpulse,
    flapBoostTimer: 0.24,
  };
}

export function stepPlayerPhysics(
  player: PlayerState,
  dt: number,
  elapsedSec: number
): PlayerState {
  const nextVy = Math.max(
    PHYSICS_CONFIG.maxRiseSpeed,
    Math.min(PHYSICS_CONFIG.maxFallSpeed, player.vy + PHYSICS_CONFIG.gravity * dt)
  );
  // Subtle buoyancy float offset baked into effective feel without drifting vertical equilibrium
  const floatRipple = Math.cos(elapsedSec * PHYSICS_CONFIG.floatFreqRad) * 14 * dt;
  const nextY = player.y + nextVy * dt + floatRipple;
  const targetTilt = Math.max(-0.34, Math.min(0.42, nextVy / 680));
  const nextTilt = player.tiltRad + (targetTilt - player.tiltRad) * Math.min(1, dt * 10);

  return {
    ...player,
    y: nextY,
    vy: nextVy,
    tiltRad: nextTilt,
    flapBoostTimer: Math.max(0, player.flapBoostTimer - dt),
    invulnTimer: Math.max(0, player.invulnTimer - dt),
  };
}

/**
 * Steady, calm, even wing-beat rhythm: equal up and down phases without frantic fluttering.
 */
export function isBirdWingsDown(elapsedSec: number, phaseOffset: number): boolean {
  const cycle = (elapsedSec + phaseOffset) % 1.24;
  return cycle >= 0.62;
}

export function chooseEnemyKindForPhase(
  phase: DifficultyPhase,
  rng: () => number = Math.random
): EnemyKind {
  const pool = phase.allowedEnemies;
  if (pool.length === 1) return pool[0];
  // Emphasize newly unlocked enemy slightly so progression feels tangible right away
  const newest = pool[pool.length - 1];
  if (rng() < 0.42) return newest;
  const idx = Math.floor(rng() * pool.length);
  return pool[idx] ?? pool[0];
}

export function createEnemyEntity(
  id: number,
  kind: EnemyKind,
  arenaWidth: number,
  arenaHeight: number,
  rng: () => number = Math.random
): EnemyEntity {
  const minDim = Math.min(arenaWidth, arenaHeight);
  const baseScale = Math.max(0.86, Math.min(1.42, minDim / 450));
  const spawnX = arenaWidth + 95;
  const safePadTop = Math.max(72, arenaHeight * 0.14);
  const safePadBottom = Math.max(78, arenaHeight * 0.15);
  const usableH = Math.max(120, arenaHeight - safePadTop - safePadBottom);

  if (kind === 'virus') {
    // Large immobile storm-cloud obstacle with generous hitbox covering full spike silhouette
    const size = Math.round(164 * baseScale);
    const y = safePadTop + rng() * usableH;
    return {
      id,
      kind,
      x: spawnX + 35,
      y,
      baseY: y,
      width: size,
      height: size,
      hitboxRadiusX: size * 0.49,
      hitboxRadiusY: size * 0.49,
      speedMultiplier: 1.0, // strictly stationary relative to scrolled sky
      oscAmp: 0,
      oscFreq: 0,
      oscPhase: 0,
      wingPhaseOffset: 0,
      scored: false,
    };
  }

  if (kind === 'flatBar') {
    // Flat horizontal capsule moving up and down (not charging toward player)
    const width = Math.round(176 * baseScale);
    const height = Math.round(72 * baseScale);
    const midY = safePadTop + usableH * (0.28 + rng() * 0.44);
    const oscAmp = Math.min(usableH * 0.34, Math.max(58, arenaHeight * 0.18));
    return {
      id,
      kind,
      x: spawnX + 20,
      y: midY,
      baseY: midY,
      width,
      height,
      hitboxRadiusX: width * 0.50,
      hitboxRadiusY: height * 0.46,
      speedMultiplier: 1.0, // matches world scroll — purely vertical obstacle motion
      oscAmp,
      oscFreq: 1.45 + rng() * 0.45,
      oscPhase: rng() * Math.PI * 2,
      wingPhaseOffset: 0,
      scored: false,
    };
  }

  if (kind === 'gas') {
    // Smaller than bird, nimble late-game flying hazard
    const width = Math.round(92 * baseScale);
    const height = Math.round(72 * baseScale);
    const y = safePadTop + rng() * usableH;
    return {
      id,
      kind,
      x: spawnX,
      y,
      baseY: y,
      width,
      height,
      hitboxRadiusX: width * 0.47,
      hitboxRadiusY: height * 0.46,
      speedMultiplier: 1.22,
      oscAmp: 9 * baseScale,
      oscFreq: 2.1,
      oscPhase: rng() * Math.PI * 2,
      wingPhaseOffset: 0,
      scored: false,
    };
  }

  // Default: Bird enemy with steady rhythmic vertical glide
  const width = Math.round(112 * baseScale);
  const height = Math.round(104 * baseScale);
  const y = safePadTop + rng() * usableH;
  return {
    id,
    kind: 'bird',
    x: spawnX,
    y,
    baseY: y,
    width,
    height,
    hitboxRadiusX: width * 0.46,
    hitboxRadiusY: height * 0.43,
    speedMultiplier: 1.14,
    oscAmp: 12 * baseScale,
    oscFreq: 1.65,
    oscPhase: rng() * Math.PI * 2,
    wingPhaseOffset: rng() * 1.24,
    scored: false,
  };
}

/**
 * Ensures a newly spawned enemy picks a Y lane (and X offset if needed) with clear margin from active neighbors.
 */
export function createNonOverlappingEnemy(
  id: number,
  kind: EnemyKind,
  arenaWidth: number,
  arenaHeight: number,
  existingEnemies: EnemyEntity[],
  rng: () => number = Math.random
): EnemyEntity {
  const safePadTop = Math.max(72, arenaHeight * 0.14);
  const safePadBottom = Math.max(78, arenaHeight * 0.15);
  const usableH = Math.max(120, arenaHeight - safePadTop - safePadBottom);

  let bestCandidate = createEnemyEntity(id, kind, arenaWidth, arenaHeight, rng);
  let bestScore = -Infinity;

  for (let attempt = 0; attempt < 10; attempt++) {
    const candidate =
      attempt === 0
        ? bestCandidate
        : createEnemyEntity(id, kind, arenaWidth, arenaHeight, rng);
    let minClearance = Infinity;
    for (const other of existingEnemies) {
      const reqDx = (candidate.width + other.width) * 0.5 + 28;
      const reqDy = (candidate.height + other.height) * 0.5 + 24;
      const dx = Math.abs(candidate.x - other.x);
      const dy = Math.abs(candidate.y - other.y);
      if (dx < reqDx && dy < reqDy) {
        const pen = Math.min(reqDx - dx, reqDy - dy);
        minClearance = Math.min(minClearance, -pen);
      } else {
        const gap = Math.max(dx - reqDx, dy - reqDy);
        minClearance = Math.min(minClearance, gap);
      }
    }
    if (minClearance >= 0) {
      return candidate;
    }
    if (minClearance > bestScore) {
      bestScore = minClearance;
      bestCandidate = candidate;
    }
  }

  let maxRightEdge = bestCandidate.x;
  for (const other of existingEnemies) {
    const reqDx = (bestCandidate.width + other.width) * 0.5 + 30;
    const reqDy = (bestCandidate.height + other.height) * 0.5 + 20;
    if (
      Math.abs(bestCandidate.x - other.x) < reqDx &&
      Math.abs(bestCandidate.y - other.y) < reqDy
    ) {
      maxRightEdge = Math.max(maxRightEdge, other.x + reqDx);
    }
  }
  const shiftedY = Math.max(
    safePadTop,
    Math.min(safePadTop + usableH, bestCandidate.baseY)
  );
  return {
    ...bestCandidate,
    x: maxRightEdge,
    y: shiftedY,
    baseY: shiftedY,
  };
}

/**
 * Resolves pairwise overlap between active enemies so faster birds/gas clouds steer around or stay behind slower obstacles.
 */
export function resolveEnemyOverlaps(
  enemies: EnemyEntity[],
  arenaHeight: number
): EnemyEntity[] {
  if (enemies.length < 2) return enemies;
  const minY = 52;
  const maxY = Math.max(120, arenaHeight - 52);
  const copy = enemies.map((e) => ({ ...e }));

  for (let pass = 0; pass < 3; pass++) {
    for (let i = 0; i < copy.length; i++) {
      for (let j = i + 1; j < copy.length; j++) {
        const a = copy[i];
        const b = copy[j];
        const minDx = (a.width + b.width) * 0.5 + 16;
        const minDy = (a.height + b.height) * 0.5 + 16;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const absDx = Math.abs(dx);
        const absDy = Math.abs(dy);

        if (absDx >= minDx || absDy >= minDy) continue;

        const overlapX = minDx - absDx;
        const overlapY = minDy - absDy;

        const aLockedY = a.kind === 'virus';
        const bLockedY = b.kind === 'virus';
        const involvesFlatBar = a.kind === 'flatBar' || b.kind === 'flatBar';

        if (!involvesFlatBar && overlapY <= overlapX && (!aLockedY || !bLockedY)) {
          const dirY = dy >= 0 ? 1 : -1;
          if (aLockedY && !bLockedY) {
            const targetY = Math.max(minY, Math.min(maxY, b.y + dirY * (overlapY + 1)));
            const delta = targetY - b.y;
            b.y = targetY;
            b.baseY = Math.max(minY, Math.min(maxY, b.baseY + delta));
          } else if (bLockedY && !aLockedY) {
            const targetY = Math.max(minY, Math.min(maxY, a.y - dirY * (overlapY + 1)));
            const delta = targetY - a.y;
            a.y = targetY;
            a.baseY = Math.max(minY, Math.min(maxY, a.baseY + delta));
          } else {
            const half = (overlapY + 1) * 0.5;
            const nextAY = Math.max(minY, Math.min(maxY, a.y - dirY * half));
            const nextBY = Math.max(minY, Math.min(maxY, b.y + dirY * half));
            a.baseY = Math.max(minY, Math.min(maxY, a.baseY + (nextAY - a.y)));
            b.baseY = Math.max(minY, Math.min(maxY, b.baseY + (nextBY - b.y)));
            a.y = nextAY;
            b.y = nextBY;
          }
          if (Math.abs(b.y - a.y) < minDy - 1) {
            const remX = minDx - Math.abs(b.x - a.x);
            if (remX > 0) {
              const dirX = b.x >= a.x ? 1 : -1;
              if (b.speedMultiplier >= a.speedMultiplier) {
                b.x += dirX * (remX + 1);
              } else {
                a.x -= dirX * (remX + 1);
              }
            }
          }
        } else {
          const dirX = dx >= 0 ? 1 : -1;
          if (b.speedMultiplier > a.speedMultiplier && b.x >= a.x) {
            b.x += overlapX + 1;
          } else if (a.speedMultiplier > b.speedMultiplier && a.x >= b.x) {
            a.x += overlapX + 1;
          } else {
            const halfX = (overlapX + 1) * 0.5;
            a.x -= dirX * halfX;
            b.x += dirX * halfX;
          }
        }
      }
    }
  }
  return copy;
}

export function stepEnemies(
  enemies: EnemyEntity[],
  scrollSpeed: number,
  dt: number,
  elapsedSec: number,
  arenaHeight: number
): EnemyEntity[] {
  const minY = 52;
  const maxY = Math.max(120, arenaHeight - 52);
  const moved = enemies
    .map((enemy) => {
      const nextX = enemy.x - scrollSpeed * enemy.speedMultiplier * dt;
      let nextY = enemy.baseY;
      if (enemy.oscAmp > 0) {
        nextY =
          enemy.baseY +
          Math.sin(elapsedSec * enemy.oscFreq + enemy.oscPhase) * enemy.oscAmp;
      }
      nextY = Math.max(minY, Math.min(maxY, nextY));
      return {
        ...enemy,
        x: nextX,
        y: nextY,
      };
    })
    .filter((enemy) => enemy.x > -enemy.width - 80);

  return resolveEnemyOverlaps(moved, arenaHeight);
}

export function checkPlayerEnemyCollision(
  player: PlayerState,
  enemy: EnemyEntity
): boolean {
  if (player.invulnTimer > 0) return false;
  const dx = Math.abs(player.x - enemy.x);
  const dy = Math.abs(player.y - enemy.y);
  // Generous elliptical collision matching full sprite perimeter so contact registers immediately
  const rx = enemy.hitboxRadiusX + player.radius * 1.08;
  const ry = enemy.hitboxRadiusY + player.radius * 1.08;
  const norm = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
  return norm < 1.0;
}

export function checkPlayerOutOfBounds(
  player: PlayerState,
  arenaHeight: number
): boolean {
  return (
    player.y - player.radius * 0.85 < 6 ||
    player.y + player.radius * 0.85 > arenaHeight - 10
  );
}

export function checkGateCollision(player: PlayerState, gate: GateEntity): boolean {
  if (gate.triggered || gate.cleared) return false;
  return (
    player.x + player.radius * 0.65 >= gate.x - gate.width * 0.5 &&
    player.x - player.radius * 0.65 <= gate.x + gate.width * 0.5
  );
}

/**
 * Generates a shuffled pool of single-choice questions from the selected subunit
 * (PracticeTest singleChoice + 4-choice questions synthesized from flashcardDecks).
 */
export function buildGameQuestionPool(
  tests: TestItem[],
  selectedUnitId: string,
  rng: () => number = Math.random
): GameQuestion[] {
  const activeTests = tests.filter((t) => {
    if (!t.unit) return false;
    return selectedUnitId === 'all' || t.id === selectedUnitId;
  });

  const seenPrompts = new Set<string>();
  const pool: GameQuestion[] = [];

  for (const test of activeTests) {
    const unit = test.unit!;
    const unitLabel =
      test.id === 'anatomie-knochen-1'
        ? 'Anatomie · Knochen'
        : test.id === 'anatomie-bindegewebe-2'
        ? 'Anatomie · Bindegewebe'
        : test.title;

    for (const variant of unit.practiceTests) {
      for (const q of variant.singleChoice) {
        const key = q.prompt.trim().toLowerCase();
        if (seenPrompts.has(key) || q.options.length < 2) continue;
        seenPrompts.add(key);
        pool.push({
          id: q.id,
          unitId: test.id,
          unitLabel,
          prompt: q.prompt,
          options: q.options,
          correctIndex: q.correctIndex,
          explanation: q.explanation,
        });
      }
    }

    // Also include crisp card-based quiz questions from easy/medium flashcard decks
    const cleanText = (s: string) => s.replace(/\*\*/g, '').trim();
    const cardAnswers = unit.flashcardDecks
      .flatMap((d) => d.cards)
      .map((c) => cleanText(c.back))
      .filter((txt) => txt.length > 0 && txt.length <= 95);

    if (cardAnswers.length >= 6) {
      for (const deck of unit.flashcardDecks.slice(0, 2)) {
        for (const card of deck.cards.slice(0, 12)) {
          const prompt = cleanText(card.front);
          const answer = cleanText(card.back);
          const key = prompt.toLowerCase();
          if (seenPrompts.has(key) || answer.length > 95) continue;

          const distractors: string[] = [];
          for (let attempt = 0; attempt < 24 && distractors.length < 3; attempt++) {
            const candidate = cardAnswers[Math.floor(rng() * cardAnswers.length)];
            if (
              candidate &&
              candidate !== answer &&
              !distractors.includes(candidate)
            ) {
              distractors.push(candidate);
            }
          }
          if (distractors.length < 3) continue;

          seenPrompts.add(key);
          const combined = [answer, ...distractors];
          // Deterministic or rng-driven position for correct option
          const targetIdx = Math.floor(rng() * combined.length);
          const swapped = [...combined];
          [swapped[0], swapped[targetIdx]] = [swapped[targetIdx], swapped[0]];

          pool.push({
            id: `fcq-${card.id}`,
            unitId: test.id,
            unitLabel,
            prompt,
            options: swapped,
            correctIndex: targetIdx,
            explanation: `Richtige Antwort: ${answer}`,
          });
        }
      }
    }
  }

  // Fisher-Yates shuffle
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  return pool;
}
