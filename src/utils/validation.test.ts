import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BLUEPRINT_LIMITS,
  deriveDefaultUsername,
  evaluateUserSanction,
  filterDonationsBySubject,
  filterTestsBySubject,
  formatDurationGerman,
  formatRelativeActivity,
  formatTimeoutRemaining,
  generateChronoChatId,
  isUnauthorizedDomainError,
  isValidDocId,
  mapFirebaseAuthError,
  sanitizeCompletedItems,
  validateChatMessageInput,
  validateDonationInput,
  validateEmailInput,
  validatePasswordInput,
  validateTestInput,
  validateUsernameInput,
} from './validation';
import { mergeProgressSnapshots } from './progressSync';
import type { DonationItem, TestItem } from '../types';

test('validateEmailInput accepts valid email and rejects invalid ones', () => {
  assert.equal(validateEmailInput('schueler@3bt1.de'), null);
  assert.notEqual(validateEmailInput(''), null);
  assert.notEqual(validateEmailInput('keine-email'), null);
  assert.notEqual(validateEmailInput('a'.repeat(250) + '@x.de'), null);
});

test('validatePasswordInput enforces 6 chars on registration', () => {
  assert.equal(validatePasswordInput('123456', true), null);
  assert.notEqual(validatePasswordInput('12345', true), null);
  assert.equal(validatePasswordInput('123', false), null);
  assert.notEqual(validatePasswordInput('', false), null);
});

test('validateUsernameInput enforces non-empty and max length', () => {
  assert.equal(validateUsernameInput('BioGenie99'), null);
  assert.notEqual(validateUsernameInput('   '), null);
  assert.notEqual(validateUsernameInput('a'.repeat(BLUEPRINT_LIMITS.USERNAME_MAX + 1)), null);
});

test('deriveDefaultUsername extracts email local part safely', () => {
  assert.equal(deriveDefaultUsername('max.muster@schule.de'), 'max.muster');
  assert.equal(deriveDefaultUsername(''), 'Schüler');
  assert.equal(deriveDefaultUsername('very_long_username_that_exceeds_limit@schule.de').length, 24);
});

test('isValidDocId matches Firestore rule pattern', () => {
  assert.equal(isValidDocId('abc_123-XYZ'), true);
  assert.equal(isValidDocId(''), false);
  assert.equal(isValidDocId('bad$id'), false);
  assert.equal(isValidDocId('a'.repeat(129)), false);
});

test('validateTestInput checks required fields and lengths', () => {
  assert.equal(
    validateTestInput({
      title: 'Zellbiologie Test',
      subject: 'biologie',
      date: '20.12.2026',
      desc: 'Mitose und Meiose',
      summary: 'Zusammenfassung',
      tasks: 'Aufgabe 1',
      mindmap: 'Zelle -> Kern',
    }),
    null
  );
  assert.notEqual(
    validateTestInput({
      title: '',
      subject: 'biologie',
      date: '20.12.2026',
      desc: 'Desc',
      summary: '',
      tasks: '',
      mindmap: '',
    }),
    null
  );
  assert.notEqual(
    validateTestInput({
      title: 'Test',
      subject: 'ungueltig',
      date: '20.12.2026',
      desc: 'Desc',
      summary: '',
      tasks: '',
      mindmap: '',
    }),
    null
  );
});

test('validateDonationInput enforces 1..4 images and size bound', () => {
  assert.equal(
    validateDonationInput({
      subject: 'anatomie',
      note: 'Hefteintrag Skelett',
      images: ['data:image/jpeg;base64,abc'],
    }),
    null
  );
  assert.notEqual(
    validateDonationInput({ subject: 'anatomie', note: 'Test', images: [] }),
    null
  );
  assert.notEqual(
    validateDonationInput({
      subject: 'anatomie',
      note: 'Test',
      images: ['1', '2', '3', '4', '5'],
    }),
    null
  );
  assert.notEqual(
    validateDonationInput({
      subject: 'anatomie',
      note: 'Test',
      images: ['x'.repeat(BLUEPRINT_LIMITS.DONATION_IMAGE_MAX_CHARS + 1)],
    }),
    null
  );
});

test('filterTestsBySubject and filterDonationsBySubject filter cleanly', () => {
  const tests: TestItem[] = [
    {
      id: '1',
      title: 'T1',
      subject: 'anatomie',
      date: '10.01',
      desc: 'D1',
      summary: '',
      tasks: '',
      mindmap: '',
      visibility: 'class',
      authorUid: 'u1',
    },
    {
      id: '2',
      title: 'T2',
      subject: 'physik',
      date: '12.01',
      desc: 'D2',
      summary: '',
      tasks: '',
      mindmap: '',
      visibility: 'class',
      authorUid: 'u1',
    },
  ];
  assert.equal(filterTestsBySubject(tests, 'all').length, 2);
  assert.equal(filterTestsBySubject(tests, 'anatomie').length, 1);

  const donations: DonationItem[] = [
    {
      id: 'd1',
      subject: 'biologie',
      note: 'N1',
      senderUid: 'u2',
      senderName: 'Anna',
      status: 'open',
      images: ['img'],
    },
  ];
  assert.equal(filterDonationsBySubject(donations, 'physik').length, 0);
  assert.equal(filterDonationsBySubject(donations, 'biologie').length, 1);
});

test('mapFirebaseAuthError returns German actionable messages', () => {
  assert.match(mapFirebaseAuthError({ code: 'auth/operation-not-allowed' }), /Firebase Console/);
  assert.match(mapFirebaseAuthError({ code: 'auth/wrong-password' }), /falsch/);
  assert.match(
    mapFirebaseAuthError({ code: 'auth/unauthorized-domain' }),
    /Authorized domains/
  );
  assert.equal(isUnauthorizedDomainError({ code: 'auth/unauthorized-domain' }), true);
  assert.equal(isUnauthorizedDomainError({ code: 'auth/wrong-password' }), false);
});

test('formatDurationGerman and formatRelativeActivity format user stats properly', () => {
  assert.equal(formatDurationGerman(42), '42 Sek.');
  assert.equal(formatDurationGerman(180), '3 Min.');
  assert.equal(formatDurationGerman(3600), '1 Std.');
  assert.equal(formatDurationGerman(5400), '1 Std. 30 Min.');
  assert.equal(formatDurationGerman(-5), '0 Sek.');

  const now = 1_700_000_000_000;
  assert.deepEqual(formatRelativeActivity(null, now), {
    label: 'Noch keine Aktivität',
    isOnline: false,
  });
  assert.deepEqual(formatRelativeActivity(now - 60_000, now), {
    label: 'Gerade online',
    isOnline: true,
  });
  assert.deepEqual(formatRelativeActivity(now - 600_000, now), {
    label: 'Vor 10 Min. aktiv',
    isOnline: false,
  });
  assert.deepEqual(formatRelativeActivity(now - 7_200_000, now), {
    label: 'Vor 2 Std. aktiv',
    isOnline: false,
  });
});

test('evaluateUserSanction handles active, expired timeout, active timeout, and banned', () => {
  const now = 1_700_000_000_000;
  assert.deepEqual(evaluateUserSanction(undefined, null, '', now), {
    status: 'active',
    timeoutUntilMs: null,
    reason: '',
  });
  assert.deepEqual(
    evaluateUserSanction('timeout', now - 1000, 'Spam', now),
    {
      status: 'active',
      timeoutUntilMs: null,
      reason: '',
    }
  );
  assert.deepEqual(
    evaluateUserSanction('timeout', now + 3_600_000, 'Bitte sachlich bleiben', now),
    {
      status: 'timeout',
      timeoutUntilMs: now + 3_600_000,
      reason: 'Bitte sachlich bleiben',
    }
  );
  assert.deepEqual(
    evaluateUserSanction('banned', null, 'Verstoß', now),
    {
      status: 'banned',
      timeoutUntilMs: null,
      reason: 'Verstoß',
    }
  );

  assert.equal(formatTimeoutRemaining(now + 90 * 60_000, now), '1 Std. 30 Min.');
  assert.equal(formatTimeoutRemaining(now + 2 * 86_400_000, now), '2 T. 0 Std.');
  assert.equal(formatTimeoutRemaining(now - 500, now), 'Abgelaufen');
});

test('validateChatMessageInput enforces non-empty and max length', () => {
  assert.equal(validateChatMessageInput('Hallo Klasse!'), null);
  assert.notEqual(validateChatMessageInput('   '), null);
  assert.notEqual(
    validateChatMessageInput('x'.repeat(BLUEPRINT_LIMITS.CHAT_TEXT_MAX + 1)),
    null
  );
});

test('generateChronoChatId generates valid, lexicographically chronological IDs', () => {
  const earlier = generateChronoChatId(1_700_000_000_000);
  const later = generateChronoChatId(1_700_000_001_000);
  assert.equal(isValidDocId(earlier), true);
  assert.equal(isValidDocId(later), true);
  assert.equal(earlier < later, true);
});

test('sanitizeCompletedItems deduplicates, trims, truncates and caps at 20 items', () => {
  const raw = [
    '  Probetest: Knochen (90%)  ',
    '',
    'Probetest: Knochen (90%)',
    'x'.repeat(120),
    ...Array.from({ length: 25 }, (_, i) => `Einheit ${i}`),
  ];
  const clean = sanitizeCompletedItems(raw);
  assert.equal(clean.length, BLUEPRINT_LIMITS.COMPLETED_ITEMS_MAX);
  assert.equal(clean[0], 'Probetest: Knochen (90%)');
  assert.equal(clean[1].length, BLUEPRINT_LIMITS.COMPLETED_ITEM_TEXT_MAX);
});

test('mergeProgressSnapshots keeps highest score and merges unique completed items', () => {
  const merged = mergeProgressSnapshots(
    42,
    ['Probetest: Zellbiologie (85%)', 'Bio-Flug (Alle Themen): 42 Pkt.'],
    {
      gameBestScore: 55,
      completedItems: ['Probetest: Zellbiologie (85%)', 'Karteikarten: Knochen · Leicht (100%)'],
    }
  );
  assert.equal(merged.gameBestScore, 55);
  assert.equal(merged.completedItems.length, 3);
  assert.equal(merged.completedItems.includes('Karteikarten: Knochen · Leicht (100%)'), true);
});


