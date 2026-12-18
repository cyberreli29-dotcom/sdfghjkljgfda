import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LiveQuizEngine,
  calculateQuizAnswerPoints,
  normalizeQuizPassword,
} from './liveQuizEngine.ts';
import type { QuizQuestionItem } from '../src/types.ts';

const SAMPLE_QUESTIONS: QuizQuestionItem[] = [
  {
    id: 'q1',
    slideNumber: 1,
    prompt: 'Welche Schicht bildet die harte Außenrinde des Knochenschafts?',
    options: ['Kompakta', 'Spongiosa', 'Knorpel', 'Fettmark'],
    correctIndex: 0,
    explanation: 'Die Kompakta bildet den festen Schaft.',
    timeLimitSec: 20,
  },
  {
    id: 'q2',
    slideNumber: 2,
    prompt: 'Welche Zellen bauen neue Knochenmatrix auf?',
    options: ['Osteoklasten', 'Osteoblasten', 'Erythrozyten', 'Chondroklasten'],
    correctIndex: 1,
    explanation: 'Osteoblasten bauen auf.',
    timeLimitSec: 20,
  },
];

test('normalizeQuizPassword normalizes case and whitespace cleanly', () => {
  assert.equal(normalizeQuizPassword('  bio 26 '), 'BIO26');
});

test('LiveQuizEngine enforces password join, host-only controls, idempotent answers, and leaderboard sorting', () => {
  const engine = new LiveQuizEngine();
  const created = engine.createRoom({
    password: 'bio26',
    deckId: 'anatomie-knochen-1',
    deckTitle: 'Knochenlehre',
    hostName: 'Covi',
    questions: SAMPLE_QUESTIONS,
    nowMs: 1000,
  });
  assert.equal(created.ok, true);
  if (!created.ok) return;

  // Reject wrong password
  const wrongJoin = engine.joinRoomByPassword({
    password: 'WRONG',
    playerName: 'Lukas',
    nowMs: 1100,
  });
  assert.equal(wrongJoin.ok, false);

  // Valid join (case-insensitive)
  const p1 = engine.joinRoomByPassword({
    password: 'BIO26',
    playerName: 'Lukas',
    nowMs: 1200,
  });
  const p2 = engine.joinRoomByPassword({
    password: ' bio26 ',
    playerName: 'Mia',
    nowMs: 1250,
  });
  assert.equal(p1.ok, true);
  assert.equal(p2.ok, true);
  if (!p1.ok || !p2.ok) return;

  // Non-host cannot start question
  const badStart = engine.startQuestion({
    roomId: created.room.roomId,
    hostSecret: 'fake-secret',
    nowMs: 1500,
  });
  assert.equal(badStart.ok, false);

  // Host starts Q1
  const started = engine.startQuestion({
    roomId: created.room.roomId,
    hostSecret: created.hostSecret,
    nowMs: 2000,
  });
  assert.equal(started.ok, true);
  if (!started.ok) return;
  assert.equal(started.state.phase, 'question');
  assert.equal(started.state.revealedCorrectIndex, null);

  // Player 1 answers fast & correct, Player 2 answers wrong
  const ans1 = engine.submitAnswer({
    roomId: created.room.roomId,
    playerId: p1.playerId,
    choiceIndex: 0,
    nowMs: 3000,
  });
  assert.equal(ans1.ok, true);
  if (ans1.ok) {
    assert.equal(ans1.accepted, true);
    assert.equal(ans1.correct, true);
    assert.ok(ans1.pointsAwarded >= 900);
  }

  // Duplicate answer ignored idempotently
  const dup = engine.submitAnswer({
    roomId: created.room.roomId,
    playerId: p1.playerId,
    choiceIndex: 2,
    nowMs: 3500,
  });
  assert.equal(dup.ok, true);
  if (dup.ok) {
    assert.equal(dup.accepted, false);
  }

  const ans2 = engine.submitAnswer({
    roomId: created.room.roomId,
    playerId: p2.playerId,
    choiceIndex: 3,
    nowMs: 4000,
  });
  assert.equal(ans2.ok, true);
  if (ans2.ok) {
    assert.equal(ans2.correct, false);
    assert.equal(ans2.pointsAwarded, 0);
  }

  // Reveal shows correct index and sorted leaderboard (Lukas #1)
  const revealed = engine.revealQuestion({
    roomId: created.room.roomId,
    hostSecret: created.hostSecret,
    nowMs: 5000,
  });
  assert.equal(revealed.ok, true);
  if (revealed.ok) {
    assert.equal(revealed.state.phase, 'reveal');
    assert.equal(revealed.state.revealedCorrectIndex, 0);
    assert.equal(revealed.state.players[0].name, 'Lukas');
    assert.equal(revealed.state.answeredCount, 2);
  }
});

test('calculateQuizAnswerPoints rewards fast answers and streaks', () => {
  const fast = calculateQuizAnswerPoints({
    correct: true,
    elapsedMs: 1000,
    timeLimitSec: 20,
    prevStreak: 2,
  });
  const slow = calculateQuizAnswerPoints({
    correct: true,
    elapsedMs: 18000,
    timeLimitSec: 20,
    prevStreak: 0,
  });
  assert.ok(fast > slow);
  assert.equal(
    calculateQuizAnswerPoints({
      correct: false,
      elapsedMs: 500,
      timeLimitSec: 20,
      prevStreak: 3,
    }),
    0
  );
});
