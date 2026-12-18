import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildLeaderboardEntryDocId,
  GAME_LEADERBOARD_CATEGORIES,
  getLeaderboardCategoryLabel,
  isValidGameLeaderboardCategory,
  mergeLocalLeaderboardEntry,
  normalizeGameLeaderboardCategory,
  sortLeaderboardEntries,
  toPublicProfileTargetFromLeaderboard,
} from './gameLeaderboard';
import type { GameLeaderboardEntry, PublicProfile } from '../types';

const BASE_PROFILE: PublicProfile = {
  uid: 'user_1',
  username: 'Luca',
  titleText: 'Medizin-Ass',
  titleGlow: 'glow-gold',
  avatarMode: 'custom',
  avatarOutfit: 'outfit_teal',
  avatarHair: 'hair_short',
  avatarEyes: 'eyes_happy',
  avatarMouth: 'mouth_smile',
  avatarPortraitId: 'portrait_smile',
  gameBestScore: 24,
  completedItems: ['Bio-Flug (Knochen): 24 Pkt.'],
};

function makeEntry(
  overrides: Partial<GameLeaderboardEntry> = {}
): GameLeaderboardEntry {
  return {
    id: 'user_1__anatomie-knochen-1',
    uid: 'user_1',
    categoryId: 'anatomie-knochen-1',
    bestScore: 10,
    username: 'Luca',
    titleText: '',
    titleGlow: '',
    isAdmin: false,
    avatarMode: 'custom',
    avatarOutfit: 'outfit_teal',
    avatarHair: 'hair_short',
    avatarEyes: 'eyes_happy',
    avatarMouth: 'mouth_smile',
    avatarPortraitId: 'portrait_smile',
    updatedAtMs: 1_000,
    ...overrides,
  };
}

test('leaderboard categories cover all, Anatomie units, Physik Schwingungen, and Mathe Trigonometrie', () => {
  assert.deepEqual(GAME_LEADERBOARD_CATEGORIES, [
    'all',
    'anatomie-knochen-1',
    'anatomie-bindegewebe-2',
    'anatomie-gefaesssystem-3',
    'anatomie-herz-4',
    'physik-schwingungen-1',
    'mathe-trigonometrie-1',
  ]);
  assert.equal(isValidGameLeaderboardCategory('anatomie-knochen-1'), true);
  assert.equal(isValidGameLeaderboardCategory('anatomie-herz-4'), true);
  assert.equal(isValidGameLeaderboardCategory('physik-schwingungen-1'), true);
  assert.equal(isValidGameLeaderboardCategory('mathe-trigonometrie-1'), true);
  assert.equal(isValidGameLeaderboardCategory('invalid'), false);
  assert.equal(normalizeGameLeaderboardCategory('anatomie-bindegewebe-2'), 'anatomie-bindegewebe-2');
  assert.equal(normalizeGameLeaderboardCategory('anatomie-herz-4'), 'anatomie-herz-4');
  assert.equal(normalizeGameLeaderboardCategory('physik-schwingungen-1'), 'physik-schwingungen-1');
  assert.equal(normalizeGameLeaderboardCategory('mathe-trigonometrie-1'), 'mathe-trigonometrie-1');
  assert.equal(normalizeGameLeaderboardCategory('unknown'), 'all');
  assert.equal(getLeaderboardCategoryLabel('anatomie-gefaesssystem-3'), 'Gefäßsystem');
  assert.equal(getLeaderboardCategoryLabel('anatomie-herz-4'), 'Herz');
  assert.equal(getLeaderboardCategoryLabel('physik-schwingungen-1'), 'Schwingungen');
  assert.equal(getLeaderboardCategoryLabel('mathe-trigonometrie-1'), 'Trigonometrie');
  assert.equal(buildLeaderboardEntryDocId('u42', 'all'), 'u42__all');
});

test('sortLeaderboardEntries ranks strictly by highest bestScore, breaks ties cleanly, and drops 0-point rows', () => {
  const sorted = sortLeaderboardEntries([
    makeEntry({ uid: 'u_zero', username: 'Zero', bestScore: 0 }),
    makeEntry({ uid: 'u_low', username: 'Anna', bestScore: 8, updatedAtMs: 500 }),
    makeEntry({ uid: 'u_tie_later', username: 'Berta', bestScore: 15, updatedAtMs: 2000 }),
    makeEntry({ uid: 'u_tie_earlier', username: 'Max', bestScore: 15, updatedAtMs: 1200 }),
    makeEntry({ uid: 'u_top', username: 'Elena', bestScore: 32, updatedAtMs: 3000 }),
    makeEntry({ uid: 'u_low', username: 'Anna', bestScore: 12, updatedAtMs: 1500 }),
  ]);

  assert.deepEqual(
    sorted.map((e) => [e.uid, e.bestScore]),
    [
      ['u_top', 32],
      ['u_tie_earlier', 15],
      ['u_tie_later', 15],
      ['u_low', 12],
    ]
  );
});

test('mergeLocalLeaderboardEntry updates own record monotonically and adapts cleanly to PublicProfileModalTarget', () => {
  const merged = mergeLocalLeaderboardEntry(
    [
      makeEntry({ uid: 'other', username: 'Mia', bestScore: 20 }),
      makeEntry({ uid: 'user_1', username: 'OldName', bestScore: 14 }),
    ],
    {
      profile: BASE_PROFILE,
      isAdmin: true,
      categoryId: 'anatomie-knochen-1',
      localBestScore: 28,
    }
  );

  assert.equal(merged[0].uid, 'user_1');
  assert.equal(merged[0].bestScore, 28);
  assert.equal(merged[0].username, 'Luca');
  assert.equal(merged[0].isAdmin, true);

  const modalTarget = toPublicProfileTargetFromLeaderboard(merged[0]);
  assert.equal(modalTarget.uid, 'user_1');
  assert.equal(modalTarget.authorName, 'Luca');
  assert.equal(modalTarget.authorTitle, 'Medizin-Ass');
  assert.equal(modalTarget.authorTitleGlow, 'glow-gold');
  assert.equal(modalTarget.authorIsAdmin, true);
});
