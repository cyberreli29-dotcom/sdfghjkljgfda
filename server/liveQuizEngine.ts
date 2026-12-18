import crypto from 'node:crypto';
import type { QuizQuestionItem, QuizRoomPublicState } from '../src/types.ts';

export interface QuizRoomPlayer {
  playerId: string;
  name: string;
  score: number;
  streak: number;
  lastPoints: number;
  answeredQuestionIdx: number | null;
  lastChoiceIndex: number | null;
  connected: boolean;
}

export interface QuizRoomInternal {
  roomId: string;
  password: string;
  normalizedPassword: string;
  deckId: string;
  deckTitle: string;
  hostName: string;
  hostSecret: string;
  phase: 'lobby' | 'question' | 'reveal' | 'finished';
  questions: QuizQuestionItem[];
  questionIndex: number;
  questionStartedAtMs: number | null;
  questionEndsAtMs: number | null;
  optionCounts: [number, number, number, number];
  players: Map<string, QuizRoomPlayer>;
  createdAtMs: number;
  updatedAtMs: number;
}

export function normalizeQuizPassword(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, '');
}

export function validateQuizQuestions(rawQuestions: QuizQuestionItem[]): QuizQuestionItem[] {
  return rawQuestions
    .slice(0, 20)
    .filter(
      (q) =>
        q &&
        typeof q.prompt === 'string' &&
        q.prompt.trim().length > 0 &&
        Array.isArray(q.options) &&
        q.options.length === 4 &&
        q.options.every((opt: unknown) => typeof opt === 'string' && opt.trim().length > 0)
    )
    .map((q, idx) => ({
      id: (q.id || `q-${idx + 1}`).slice(0, 64),
      slideNumber: Math.max(1, Math.round(Number(q.slideNumber) || 1)),
      prompt: q.prompt.trim().slice(0, 240),
      options: [
        q.options[0].trim().slice(0, 120),
        q.options[1].trim().slice(0, 120),
        q.options[2].trim().slice(0, 120),
        q.options[3].trim().slice(0, 120),
      ],
      correctIndex: Math.min(3, Math.max(0, Math.round(Number(q.correctIndex) || 0))),
      explanation: (q.explanation || '').trim().slice(0, 320),
      timeLimitSec: Math.min(45, Math.max(10, Math.round(Number(q.timeLimitSec) || 20))),
    }));
}

export function calculateQuizAnswerPoints(input: {
  correct: boolean;
  elapsedMs: number;
  timeLimitSec: number;
  prevStreak: number;
}): number {
  if (!input.correct) return 0;
  const totalMs = Math.max(5000, input.timeLimitSec * 1000);
  const clamped = Math.max(0, Math.min(totalMs, input.elapsedMs));
  const speedRatio = 1 - clamped / totalMs;
  const base = Math.round(500 + speedRatio * 500);
  const streakBonus = Math.min(200, Math.max(0, input.prevStreak) * 50);
  return base + streakBonus;
}

export class LiveQuizEngine {
  private roomsById = new Map<string, QuizRoomInternal>();
  private roomIdByPassword = new Map<string, string>();
  private readonly maxRoomAgeMs = 4 * 60 * 60 * 1000;

  pruneExpiredRooms(nowMs = Date.now()): void {
    for (const [roomId, room] of this.roomsById.entries()) {
      if (nowMs - room.updatedAtMs > this.maxRoomAgeMs) {
        this.roomsById.delete(roomId);
        if (this.roomIdByPassword.get(room.normalizedPassword) === roomId) {
          this.roomIdByPassword.delete(room.normalizedPassword);
        }
      }
    }
  }

  createRoom(input: {
    password: string;
    deckId: string;
    deckTitle: string;
    hostName: string;
    questions: QuizQuestionItem[];
    nowMs?: number;
  }):
    | { ok: true; room: QuizRoomInternal; hostSecret: string; state: QuizRoomPublicState }
    | { ok: false; error: string } {
    const nowMs = input.nowMs ?? Date.now();
    this.pruneExpiredRooms(nowMs);

    const displayPassword = input.password.trim().toUpperCase().slice(0, 18);
    const normPass = normalizeQuizPassword(displayPassword);
    if (normPass.length < 3) {
      return {
        ok: false,
        error: 'Quiz-Passwort muss mindestens 3 Zeichen lang sein.',
      };
    }

    const cleanQuestions = validateQuizQuestions(input.questions);
    if (cleanQuestions.length === 0) {
      return {
        ok: false,
        error: 'Mindestens eine gültige Quiz-Frage wird benötigt.',
      };
    }

    const existingId = this.roomIdByPassword.get(normPass);
    if (existingId) {
      this.roomsById.delete(existingId);
      this.roomIdByPassword.delete(normPass);
    }

    const roomId = `quiz_${nowMs.toString(36)}_${crypto.randomBytes(3).toString('hex')}`;
    const hostSecret = crypto.randomBytes(16).toString('hex');

    const room: QuizRoomInternal = {
      roomId,
      password: displayPassword,
      normalizedPassword: normPass,
      deckId: (input.deckId || 'lesson').slice(0, 120),
      deckTitle: (input.deckTitle || 'Unterrichts-Quiz').trim().slice(0, 120),
      hostName: (input.hostName || 'Lehrkraft').trim().slice(0, 40),
      hostSecret,
      phase: 'lobby',
      questions: cleanQuestions,
      questionIndex: 0,
      questionStartedAtMs: null,
      questionEndsAtMs: null,
      optionCounts: [0, 0, 0, 0],
      players: new Map(),
      createdAtMs: nowMs,
      updatedAtMs: nowMs,
    };

    this.roomsById.set(roomId, room);
    this.roomIdByPassword.set(normPass, roomId);
    return { ok: true, room, hostSecret, state: this.toPublicState(room) };
  }

  getRoomById(roomId: string): QuizRoomInternal | null {
    return this.roomsById.get(roomId) || null;
  }

  joinRoomByPassword(input: {
    password: string;
    playerName: string;
    playerId?: string;
    nowMs?: number;
  }):
    | { ok: true; room: QuizRoomInternal; playerId: string; state: QuizRoomPublicState }
    | { ok: false; error: string } {
    const nowMs = input.nowMs ?? Date.now();
    this.pruneExpiredRooms(nowMs);
    const normPass = normalizeQuizPassword(input.password);
    const roomId = this.roomIdByPassword.get(normPass);
    const room = roomId ? this.roomsById.get(roomId) : null;
    if (!room) {
      return {
        ok: false,
        error: 'Kein aktives Live-Quiz mit diesem Passwort gefunden.',
      };
    }

    const cleanName = (input.playerName || '').trim().slice(0, 28);
    if (cleanName.length < 2) {
      return {
        ok: false,
        error: 'Bitte gib deinen Namen (mind. 2 Zeichen) ein.',
      };
    }

    const requestedId =
      typeof input.playerId === 'string' && input.playerId.trim()
        ? input.playerId.trim().slice(0, 48)
        : '';

    if (requestedId && room.players.has(requestedId)) {
      const existing = room.players.get(requestedId)!;
      existing.name = cleanName;
      existing.connected = true;
      room.updatedAtMs = nowMs;
      return { ok: true, room, playerId: requestedId, state: this.toPublicState(room) };
    }

    // Idempotent reconnect by matching playerName if disconnected
    for (const p of room.players.values()) {
      if (p.name.toLowerCase() === cleanName.toLowerCase() && !p.connected) {
        p.connected = true;
        room.updatedAtMs = nowMs;
        return { ok: true, room, playerId: p.playerId, state: this.toPublicState(room) };
      }
    }

    if (room.players.size >= 80) {
      return { ok: false, error: 'Dieser Quiz-Raum ist bereits voll.' };
    }

    const playerId =
      requestedId || `pl_${crypto.randomBytes(4).toString('hex')}`;
    room.players.set(playerId, {
      playerId,
      name: cleanName,
      score: 0,
      streak: 0,
      lastPoints: 0,
      answeredQuestionIdx: null,
      lastChoiceIndex: null,
      connected: true,
    });
    room.updatedAtMs = nowMs;
    return { ok: true, room, playerId, state: this.toPublicState(room) };
  }

  markPlayerDisconnected(roomId: string, playerId: string): QuizRoomPublicState | null {
    const room = this.roomsById.get(roomId);
    if (!room) return null;
    const p = room.players.get(playerId);
    if (p) {
      p.connected = false;
      room.updatedAtMs = Date.now();
    }
    return this.toPublicState(room);
  }

  startQuestion(input: {
    roomId: string;
    hostSecret: string;
    questionIndex?: number;
    nowMs?: number;
  }):
    | { ok: true; state: QuizRoomPublicState }
    | { ok: false; error: string } {
    const nowMs = input.nowMs ?? Date.now();
    const room = this.roomsById.get(input.roomId);
    if (!room) return { ok: false, error: 'Quiz-Raum nicht gefunden.' };
    if (room.hostSecret !== input.hostSecret) {
      return { ok: false, error: 'Nur die Lehrkraft kann das Quiz steuern.' };
    }

    const targetIdx =
      typeof input.questionIndex === 'number'
        ? input.questionIndex
        : room.phase === 'lobby'
        ? 0
        : room.questionIndex + 1;

    if (targetIdx >= room.questions.length) {
      room.phase = 'finished';
      room.questionStartedAtMs = null;
      room.questionEndsAtMs = null;
      room.updatedAtMs = nowMs;
      return { ok: true, state: this.toPublicState(room) };
    }

    const q = room.questions[targetIdx];
    const limitSec = q.timeLimitSec || 20;
    room.phase = 'question';
    room.questionIndex = targetIdx;
    room.questionStartedAtMs = nowMs;
    room.questionEndsAtMs = nowMs + limitSec * 1000;
    room.optionCounts = [0, 0, 0, 0];
    for (const p of room.players.values()) {
      p.answeredQuestionIdx = null;
      p.lastChoiceIndex = null;
      p.lastPoints = 0;
    }
    room.updatedAtMs = nowMs;
    return { ok: true, state: this.toPublicState(room) };
  }

  submitAnswer(input: {
    roomId: string;
    playerId: string;
    choiceIndex: number;
    nowMs?: number;
  }):
    | {
        ok: true;
        accepted: boolean;
        correct: boolean;
        pointsAwarded: number;
        state: QuizRoomPublicState;
      }
    | { ok: false; error: string } {
    const nowMs = input.nowMs ?? Date.now();
    const room = this.roomsById.get(input.roomId);
    if (!room) return { ok: false, error: 'Quiz-Raum nicht gefunden.' };
    if (room.phase !== 'question') {
      return { ok: false, error: 'Aktuell läuft keine offene Quiz-Frage.' };
    }

    const player = room.players.get(input.playerId);
    if (!player) return { ok: false, error: 'Teilnehmer nicht im Raum registriert.' };

    // Idempotent guard: only first submission for current question counts
    if (player.answeredQuestionIdx === room.questionIndex) {
      return {
        ok: true,
        accepted: false,
        correct: false,
        pointsAwarded: 0,
        state: this.toPublicState(room),
      };
    }

    const choice = Math.min(3, Math.max(0, Math.round(input.choiceIndex)));
    const q = room.questions[room.questionIndex];
    const correct = choice === q.correctIndex;
    const elapsedMs = Math.max(0, nowMs - (room.questionStartedAtMs || nowMs));
    const pointsAwarded = calculateQuizAnswerPoints({
      correct,
      elapsedMs,
      timeLimitSec: q.timeLimitSec || 20,
      prevStreak: player.streak,
    });

    player.answeredQuestionIdx = room.questionIndex;
    player.lastChoiceIndex = choice;
    player.lastPoints = pointsAwarded;
    player.score += pointsAwarded;
    player.streak = correct ? player.streak + 1 : 0;

    room.optionCounts[choice] += 1;
    room.updatedAtMs = nowMs;

    return {
      ok: true,
      accepted: true,
      correct,
      pointsAwarded,
      state: this.toPublicState(room),
    };
  }

  revealQuestion(input: {
    roomId: string;
    hostSecret: string;
    nowMs?: number;
  }):
    | { ok: true; state: QuizRoomPublicState }
    | { ok: false; error: string } {
    const nowMs = input.nowMs ?? Date.now();
    const room = this.roomsById.get(input.roomId);
    if (!room) return { ok: false, error: 'Quiz-Raum nicht gefunden.' };
    if (room.hostSecret !== input.hostSecret) {
      return { ok: false, error: 'Nur die Lehrkraft kann auflösen.' };
    }
    room.phase = 'reveal';
    room.questionEndsAtMs = nowMs;
    room.updatedAtMs = nowMs;
    return { ok: true, state: this.toPublicState(room) };
  }

  endQuiz(input: {
    roomId: string;
    hostSecret: string;
    nowMs?: number;
  }):
    | { ok: true; state: QuizRoomPublicState }
    | { ok: false; error: string } {
    const nowMs = input.nowMs ?? Date.now();
    const room = this.roomsById.get(input.roomId);
    if (!room) return { ok: false, error: 'Quiz-Raum nicht gefunden.' };
    if (room.hostSecret !== input.hostSecret) {
      return { ok: false, error: 'Nur die Lehrkraft kann das Quiz beenden.' };
    }
    room.phase = 'finished';
    room.updatedAtMs = nowMs;
    return { ok: true, state: this.toPublicState(room) };
  }

  toPublicState(room: QuizRoomInternal): QuizRoomPublicState {
    const q = room.questions[room.questionIndex] || null;
    const isRevealed = room.phase === 'reveal' || room.phase === 'finished';
    const players = Array.from(room.players.values())
      .map((p) => ({
        playerId: p.playerId,
        name: p.name,
        score: p.score,
        streak: p.streak,
        lastPoints: p.lastPoints,
        answeredCurrent: p.answeredQuestionIdx === room.questionIndex,
        connected: p.connected,
      }))
      .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));

    const answeredCount = players.filter((p) => p.answeredCurrent).length;

    return {
      roomId: room.roomId,
      password: room.password,
      deckId: room.deckId,
      deckTitle: room.deckTitle,
      hostName: room.hostName,
      phase: room.phase,
      questionIndex: room.questionIndex,
      totalQuestions: room.questions.length,
      questionStartedAtMs: room.questionStartedAtMs,
      questionEndsAtMs: room.questionEndsAtMs,
      currentQuestion:
        q && room.phase !== 'lobby' && room.phase !== 'finished'
          ? {
              id: q.id,
              slideNumber: q.slideNumber,
              prompt: q.prompt,
              options: q.options,
              timeLimitSec: q.timeLimitSec || 20,
            }
          : null,
      revealedCorrectIndex: isRevealed && q ? q.correctIndex : null,
      revealedExplanation: isRevealed && q ? q.explanation : null,
      optionCounts: room.optionCounts,
      answeredCount,
      players,
    };
  }
}
