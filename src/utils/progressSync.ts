import { CURATED_TESTS } from '../constants/tests';
import { GAME_HIGH_SCORE_PREFIX } from '../game/gameTypes';
import type { PracticeAttemptRecord } from '../types';
import { sanitizeCompletedItems } from './validation';

const PRACTICE_ATTEMPTS_KEY = '3bt1_practice_attempts_v1';
const FLASHCARD_ROUNDS_KEY = '3bt1_flashcard_rounds_v1';

const LEVEL_LABELS: Record<string, string> = {
  easy: 'Leicht',
  medium: 'Mittel',
  hard: 'Schwer',
};

function getUnitShortLabel(unitId: string): string {
  if (!unitId || unitId === 'all') return 'Alle Themen';
  const match = CURATED_TESTS.find((t) => t.id === unitId);
  if (match) {
    return match.title.replace(/^Anatomie\s*[-–—]?\s*/i, '').slice(0, 36);
  }
  return unitId.slice(0, 32);
}

export interface ProgressSnapshot {
  gameBestScore: number;
  completedItems: string[];
}

export function readLocalProgressSnapshot(): ProgressSnapshot {
  if (typeof window === 'undefined' || !window.localStorage) {
    return { gameBestScore: 0, completedItems: [] };
  }

  let bestScore = 0;
  const completed: string[] = [];

  try {
    const unitBestScores = new Map<string, number>();
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (!key || !key.startsWith(GAME_HIGH_SCORE_PREFIX)) continue;
      const val = Number(window.localStorage.getItem(key) || '0');
      if (Number.isFinite(val) && val > 0) {
        const clamped = Math.min(Math.floor(val), 1_000_000);
        if (clamped > bestScore) bestScore = clamped;
        const unitId = key.slice(GAME_HIGH_SCORE_PREFIX.length);
        unitBestScores.set(unitId, clamped);
      }
    }
    for (const [unitId, unitScore] of unitBestScores.entries()) {
      if (unitScore > 0) {
        completed.push(`Bio-Flug (${getUnitShortLabel(unitId)}): ${unitScore} Pkt.`);
      }
    }
  } catch {
    // ignore localStorage read errors
  }

  try {
    const rawAttempts = window.localStorage.getItem(PRACTICE_ATTEMPTS_KEY);
    if (rawAttempts) {
      const parsed = JSON.parse(rawAttempts) as PracticeAttemptRecord[];
      if (Array.isArray(parsed)) {
        const bestByUnit = new Map<string, number>();
        for (const attempt of parsed) {
          if (!attempt || typeof attempt !== 'object') continue;
          const uid = attempt.unitId || 'anatomie-knochen-1';
          const pct = Math.max(0, Math.min(100, Math.round(Number(attempt.percent) || 0)));
          const prev = bestByUnit.get(uid) ?? -1;
          if (pct > prev) bestByUnit.set(uid, pct);
        }
        for (const [uid, pct] of bestByUnit.entries()) {
          completed.push(`Probetest: ${getUnitShortLabel(uid)} (${pct}%)`);
        }
      }
    }
  } catch {
    // ignore malformed JSON
  }

  try {
    const rawCards = window.localStorage.getItem(FLASHCARD_ROUNDS_KEY);
    if (rawCards) {
      const parsed = JSON.parse(rawCards) as Record<
        string,
        { deckMasteredPercent?: number; roundPercent?: number }[]
      >;
      if (parsed && typeof parsed === 'object') {
        for (const [scope, entries] of Object.entries(parsed)) {
          if (!Array.isArray(entries) || entries.length === 0) continue;
          const [maybeUnit, maybeLevel] = scope.includes(':')
            ? scope.split(':', 2)
            : ['anatomie-knochen-1', scope];
          const levelLabel = LEVEL_LABELS[maybeLevel] || maybeLevel;
          const maxMastered = entries.reduce(
            (mx, e) =>
              Math.max(
                mx,
                Number(e?.deckMasteredPercent) || Number(e?.roundPercent) || 0
              ),
            0
          );
          completed.push(
            `Karteikarten: ${getUnitShortLabel(maybeUnit)} · ${levelLabel} (${Math.round(maxMastered)}%)`
          );
        }
      }
    }
  } catch {
    // ignore malformed JSON
  }

  return {
    gameBestScore: bestScore,
    completedItems: sanitizeCompletedItems(completed),
  };
}

export function mergeProgressSnapshots(
  remoteScore: number | undefined,
  remoteItems: string[] | undefined,
  local: ProgressSnapshot
): ProgressSnapshot {
  const safeRemoteScore = Math.max(
    0,
    Math.min(1_000_000, Math.floor(Number(remoteScore) || 0))
  );
  const gameBestScore = Math.max(safeRemoteScore, local.gameBestScore);

  const combined = [...local.completedItems, ...(Array.isArray(remoteItems) ? remoteItems : [])];
  const completedItems = sanitizeCompletedItems(combined);

  return { gameBestScore, completedItems };
}

export function notifyProgressUpdated(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('3bt1-progress-updated'));
  }
}
