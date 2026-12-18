import type {
  GameLeaderboardCategoryId,
  GameLeaderboardEntry,
  PublicProfile,
  PublicProfileModalTarget,
} from '../types';
import { safeGetLocal } from '../utils/storage';
import { GAME_HIGH_SCORE_PREFIX } from './gameTypes';

export interface GameLeaderboardTab {
  id: GameLeaderboardCategoryId;
  label: string;
  shortLabel: string;
}

export const GAME_LEADERBOARD_TABS: readonly GameLeaderboardTab[] = [
  { id: 'all', label: 'Alle Einheiten (Gemischt)', shortLabel: 'Alle Einheiten' },
  { id: 'anatomie-knochen-1', label: 'Anatomie · Knochen', shortLabel: 'Knochen' },
  { id: 'anatomie-bindegewebe-2', label: 'Anatomie · Bindegewebe', shortLabel: 'Bindegewebe' },
  { id: 'anatomie-gefaesssystem-3', label: 'Anatomie · Gefäßsystem', shortLabel: 'Gefäßsystem' },
  { id: 'anatomie-herz-4', label: 'Anatomie · Bau des Herzens', shortLabel: 'Herz' },
  { id: 'physik-schwingungen-1', label: 'Physik · Schwingungen', shortLabel: 'Schwingungen' },
  { id: 'mathe-trigonometrie-1', label: 'Mathe · Trigonometrie', shortLabel: 'Trigonometrie' },
] as const;

export const GAME_LEADERBOARD_CATEGORIES: readonly GameLeaderboardCategoryId[] =
  GAME_LEADERBOARD_TABS.map((t) => t.id);

export function isValidGameLeaderboardCategory(
  value: string
): value is GameLeaderboardCategoryId {
  return (GAME_LEADERBOARD_CATEGORIES as readonly string[]).includes(value);
}

export function normalizeGameLeaderboardCategory(
  unitId: string | undefined
): GameLeaderboardCategoryId {
  if (unitId && isValidGameLeaderboardCategory(unitId)) {
    return unitId;
  }
  return 'all';
}

export function getLeaderboardCategoryLabel(
  categoryId: GameLeaderboardCategoryId
): string {
  const match = GAME_LEADERBOARD_TABS.find((t) => t.id === categoryId);
  return match ? match.shortLabel : 'Alle Einheiten';
}

export function buildLeaderboardEntryDocId(
  uid: string,
  categoryId: GameLeaderboardCategoryId
): string {
  return `${uid}__${categoryId}`;
}

export function sortLeaderboardEntries(
  entries: GameLeaderboardEntry[]
): GameLeaderboardEntry[] {
  const byUid = new Map<string, GameLeaderboardEntry>();

  for (const raw of entries) {
    if (!raw || !raw.uid || !raw.username) continue;
    const score = Math.max(0, Math.min(1_000_000, Math.floor(Number(raw.bestScore) || 0)));
    if (score <= 0) continue;

    const normalized: GameLeaderboardEntry = {
      ...raw,
      bestScore: score,
    };

    const existing = byUid.get(normalized.uid);
    if (!existing) {
      byUid.set(normalized.uid, normalized);
    } else if (
      normalized.bestScore > existing.bestScore ||
      (normalized.bestScore === existing.bestScore &&
        (normalized.updatedAtMs || 0) < (existing.updatedAtMs || 0))
    ) {
      byUid.set(normalized.uid, normalized);
    }
  }

  return Array.from(byUid.values()).sort((a, b) => {
    if (b.bestScore !== a.bestScore) {
      return b.bestScore - a.bestScore;
    }
    const timeA = a.updatedAtMs || 0;
    const timeB = b.updatedAtMs || 0;
    if (timeA > 0 && timeB > 0 && timeA !== timeB) {
      return timeA - timeB;
    }
    return a.username.localeCompare(b.username, 'de');
  });
}

export function mergeLocalLeaderboardEntry(
  entries: GameLeaderboardEntry[],
  opts: {
    profile: PublicProfile;
    isAdmin: boolean;
    categoryId: GameLeaderboardCategoryId;
    localBestScore: number;
    isEarlyAccess?: boolean;
  }
): GameLeaderboardEntry[] {
  const { profile, isAdmin, categoryId, localBestScore } = opts;
  const safeLocalScore = Math.max(
    0,
    Math.min(1_000_000, Math.floor(Number(localBestScore) || 0))
  );

  const nextEntries = entries.map((entry) => {
    if (entry.uid !== profile.uid) return entry;
    const mergedBest = Math.max(entry.bestScore, safeLocalScore);
    return {
      ...entry,
      bestScore: mergedBest,
      username: profile.username || entry.username,
      titleText: profile.titleText ?? entry.titleText,
      titleGlow: profile.titleGlow ?? entry.titleGlow,
      isAdmin,
      avatarMode: profile.avatarMode,
      avatarOutfit: profile.avatarOutfit,
      avatarHair: profile.avatarHair,
      avatarEyes: profile.avatarEyes,
      avatarMouth: profile.avatarMouth,
      avatarPortraitId: profile.avatarPortraitId,
    };
  });

  const hasOwn = nextEntries.some((e) => e.uid === profile.uid);
  if (!hasOwn && safeLocalScore > 0) {
    nextEntries.push({
      id: buildLeaderboardEntryDocId(profile.uid, categoryId),
      uid: profile.uid,
      categoryId,
      bestScore: safeLocalScore,
      username: profile.username,
      titleText: profile.titleText,
      titleGlow: profile.titleGlow,
      isAdmin,
      avatarMode: profile.avatarMode,
      avatarOutfit: profile.avatarOutfit,
      avatarHair: profile.avatarHair,
      avatarEyes: profile.avatarEyes,
      avatarMouth: profile.avatarMouth,
      avatarPortraitId: profile.avatarPortraitId,
      updatedAtMs: Date.now(),
    });
  }

  return sortLeaderboardEntries(nextEntries);
}

export function readLocalCategoryHighScore(
  categoryId: GameLeaderboardCategoryId
): number {
  const raw = safeGetLocal(`${GAME_HIGH_SCORE_PREFIX}${categoryId}`);
  const parsed = raw ? Number(raw) : 0;
  if (!Number.isFinite(parsed) || parsed <= 0) return 0;
  return Math.min(1_000_000, Math.floor(parsed));
}

export function readAllLocalCategoryHighScores(): Record<
  GameLeaderboardCategoryId,
  number
> {
  return {
    all: readLocalCategoryHighScore('all'),
    'anatomie-knochen-1': readLocalCategoryHighScore('anatomie-knochen-1'),
    'anatomie-bindegewebe-2': readLocalCategoryHighScore('anatomie-bindegewebe-2'),
    'anatomie-gefaesssystem-3': readLocalCategoryHighScore('anatomie-gefaesssystem-3'),
    'anatomie-herz-4': readLocalCategoryHighScore('anatomie-herz-4'),
    'physik-schwingungen-1': readLocalCategoryHighScore('physik-schwingungen-1'),
    'mathe-trigonometrie-1': readLocalCategoryHighScore('mathe-trigonometrie-1'),
  };
}

export function toPublicProfileTargetFromLeaderboard(
  entry: GameLeaderboardEntry,
  localProfileFallback?: PublicProfile
): PublicProfileModalTarget {
  return {
    uid: entry.uid,
    authorName: entry.username,
    authorTitle: entry.titleText,
    authorTitleGlow: entry.titleGlow,
    authorIsAdmin: entry.isAdmin,
    avatarMode: entry.avatarMode,
    avatarOutfit: entry.avatarOutfit,
    avatarHair: entry.avatarHair,
    avatarEyes: entry.avatarEyes,
    avatarMouth: entry.avatarMouth,
    avatarPortraitId: entry.avatarPortraitId,
    localProfileFallback,
  };
}
