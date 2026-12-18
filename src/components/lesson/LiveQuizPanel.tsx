import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Crown,
  Flame,
  KeyRound,
  LogIn,
  Play,
  RefreshCw,
  Send,
  Sparkles,
  Timer,
  Trophy,
  Users,
  XCircle,
} from 'lucide-react';
import type {
  LessonSlideQuestion,
  PracticeTestVariant,
  QuizQuestionItem,
  QuizRoomPublicState,
} from '../../types';
import { buildLiveQuizDeckFromSlides } from '../../utils/lessonSlideQuestions';
import type { ResolvedPowerPointSlide } from '../../utils/unitSlides';

const QUIZ_TILE_THEMES = [
  {
    symbol: '▲',
    label: 'Dreieck',
    bgClass: 'bg-[#0b2545] hover:bg-[#133868] border-[#0b2545] text-white',
    badgeClass: 'bg-white/15 text-white',
  },
  {
    symbol: '◆',
    label: 'Raute',
    bgClass: 'bg-[#0f766e] hover:bg-[#0d9488] border-[#0f766e] text-white',
    badgeClass: 'bg-white/18 text-white',
  },
  {
    symbol: '●',
    label: 'Kreis',
    bgClass: 'bg-[#b45309] hover:bg-[#d97706] border-[#b45309] text-white',
    badgeClass: 'bg-white/18 text-white',
  },
  {
    symbol: '■',
    label: 'Quadrat',
    bgClass: 'bg-[#4338ca] hover:bg-[#4f46e5] border-[#4338ca] text-white',
    badgeClass: 'bg-white/18 text-white',
  },
] as const;

function randomQuizPassword(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 5; i += 1) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

interface LiveQuizPanelProps {
  deckId: string;
  deckTitle: string;
  slides: readonly ResolvedPowerPointSlide[];
  activeSlideNumber: number;
  unitTitle: string;
  subjectLabel: string;
  practiceTests?: readonly PracticeTestVariant[];
  customQuestionsBySlide?: Record<number, LessonSlideQuestion[]>;
  defaultName: string;
  isTeacherOrAdmin: boolean;
}

export function LiveQuizPanel({
  deckId,
  deckTitle,
  slides,
  activeSlideNumber,
  unitTitle,
  subjectLabel,
  practiceTests,
  customQuestionsBySlide,
  defaultName,
  isTeacherOrAdmin,
}: LiveQuizPanelProps) {
  const [setupMode, setSetupMode] = useState<'host' | 'join'>(
    isTeacherOrAdmin ? 'host' : 'join'
  );
  const [hostPasswordInput, setHostPasswordInput] = useState<string>(() =>
    randomQuizPassword()
  );
  const [questionCount, setQuestionCount] = useState<number>(6);
  const [joinPasswordInput, setJoinPasswordInput] = useState<string>('');
  const [joinNameInput, setJoinNameInput] = useState<string>(defaultName || 'Schüler');

  const [wsStatus, setWsStatus] = useState<'connecting' | 'open' | 'closed'>('connecting');
  const [quizError, setQuizError] = useState<string | null>(null);
  const [roomState, setRoomState] = useState<QuizRoomPublicState | null>(null);
  const [role, setRole] = useState<'host' | 'player' | null>(null);
  const [hostSecret, setHostSecret] = useState<string | null>(null);
  const [playerId, setPlayerId] = useState<string | null>(null);

  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [answerFeedback, setAnswerFeedback] = useState<{
    correct: boolean;
    pointsAwarded: number;
  } | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const wsRef = useRef<WebSocket | null>(null);
  const pendingOutboxRef = useRef<unknown[]>([]);
  const lastQuestionIdxRef = useRef<number>(-1);
  const hostSessionRef = useRef<{ roomId: string; hostSecret: string } | null>(null);

  useEffect(() => {
    if (defaultName && !joinNameInput) {
      setJoinNameInput(defaultName);
    }
  }, [defaultName, joinNameInput]);

  // Reset per-question choice whenever server advances questionIndex
  useEffect(() => {
    if (!roomState) {
      lastQuestionIdxRef.current = -1;
      setSelectedChoice(null);
      setAnswerFeedback(null);
      return;
    }
    if (roomState.questionIndex !== lastQuestionIdxRef.current) {
      lastQuestionIdxRef.current = roomState.questionIndex;
      setSelectedChoice(null);
      setAnswerFeedback(null);
    }
  }, [roomState]);

  // Smooth countdown timer during active question
  useEffect(() => {
    if (roomState?.phase !== 'question') return;
    setNowMs(Date.now());
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 100);
    return () => window.clearInterval(id);
  }, [roomState?.phase, roomState?.questionIndex]);

  const connectSocket = useCallback(() => {
    if (
      wsRef.current &&
      (wsRef.current.readyState === WebSocket.OPEN ||
        wsRef.current.readyState === WebSocket.CONNECTING)
    ) {
      return wsRef.current;
    }
    setWsStatus('connecting');
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${proto}//${window.location.host}/ws/quiz`);
    wsRef.current = ws;

    ws.onopen = () => {
      setWsStatus('open');
      setQuizError(null);
      if (hostSessionRef.current) {
        ws.send(
          JSON.stringify({
            type: 'quiz:reconnect_host',
            roomId: hostSessionRef.current.roomId,
            hostSecret: hostSessionRef.current.hostSecret,
          })
        );
      }
      while (pendingOutboxRef.current.length > 0 && ws.readyState === WebSocket.OPEN) {
        const nextMsg = pendingOutboxRef.current.shift();
        ws.send(JSON.stringify(nextMsg));
      }
    };

    ws.onmessage = (ev) => {
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(String(ev.data)) as Record<string, unknown>;
      } catch {
        return;
      }

      const type = String(msg.type || '');
      if (type === 'quiz:error') {
        setQuizError(String(msg.error || 'Quiz-Fehler aufgetreten.'));
        return;
      }

      if (type === 'quiz:created') {
        const state = msg.state as QuizRoomPublicState;
        const secret = String(msg.hostSecret || '');
        hostSessionRef.current = { roomId: state.roomId, hostSecret: secret };
        setRole('host');
        setHostSecret(secret);
        setPlayerId(null);
        setRoomState(state);
        setQuizError(null);
        return;
      }

      if (type === 'quiz:joined') {
        const state = msg.state as QuizRoomPublicState;
        setRole('player');
        setHostSecret(null);
        setPlayerId(String(msg.playerId || ''));
        setRoomState(state);
        setQuizError(null);
        return;
      }

      if (type === 'quiz:state') {
        setRoomState(msg.state as QuizRoomPublicState);
        return;
      }

      if (type === 'quiz:answer_result') {
        setAnswerFeedback({
          correct: Boolean(msg.correct),
          pointsAwarded: Number(msg.pointsAwarded || 0),
        });
      }
    };

    ws.onclose = () => {
      if (wsRef.current === ws) {
        setWsStatus('closed');
      }
    };

    ws.onerror = () => {
      if (wsRef.current === ws) {
        setWsStatus('closed');
      }
    };

    return ws;
  }, []);

  useEffect(() => {
    const ws = connectSocket();
    const pingId = window.setInterval(() => {
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({ type: 'quiz:ping' }));
      }
    }, 22000);

    return () => {
      window.clearInterval(pingId);
      hostSessionRef.current = null;
      if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) {
        ws.close();
      }
      wsRef.current = null;
    };
  }, [connectSocket]);

  const sendWsMessage = useCallback(
    (payload: unknown) => {
      setQuizError(null);
      const ws = connectSocket();
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(payload));
      } else {
        pendingOutboxRef.current.push(payload);
      }
    },
    [connectSocket]
  );

  const generatedQuizQuestions: QuizQuestionItem[] = useMemo(
    () =>
      buildLiveQuizDeckFromSlides({
        slides,
        unitTitle,
        subjectLabel,
        practiceTests,
        customQuestionsBySlide,
        focusSlideNumber: activeSlideNumber,
        maxQuestions: questionCount,
      }),
    [
      slides,
      unitTitle,
      subjectLabel,
      practiceTests,
      customQuestionsBySlide,
      activeSlideNumber,
      questionCount,
    ]
  );

  const handleCreateRoom = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPw = hostPasswordInput.trim();
    if (cleanPw.length < 2) {
      setQuizError('Bitte ein Quiz-Passwort mit mindestens 2 Zeichen festlegen.');
      return;
    }
    if (generatedQuizQuestions.length === 0) {
      setQuizError('Für diese Präsentation sind noch keine Quiz-Fragen verfügbar.');
      return;
    }
    sendWsMessage({
      type: 'quiz:create',
      password: cleanPw,
      deckId,
      deckTitle,
      hostName: defaultName || 'Lehrkraft',
      questions: generatedQuizQuestions,
    });
  };

  const handleJoinRoom = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPw = joinPasswordInput.trim();
    const cleanName = joinNameInput.trim();
    if (!cleanPw) {
      setQuizError('Bitte gib das Quiz-Passwort ein.');
      return;
    }
    if (!cleanName) {
      setQuizError('Bitte gib deinen Namen für das Quiz ein.');
      return;
    }
    sendWsMessage({
      type: 'quiz:join',
      password: cleanPw,
      playerName: cleanName,
      playerId: playerId || undefined,
    });
  };

  const handleLeaveOrReset = () => {
    if (role === 'host' && roomState && hostSecret) {
      sendWsMessage({
        type: 'quiz:end',
        roomId: roomState.roomId,
        hostSecret,
      });
    }
    hostSessionRef.current = null;
    setRoomState(null);
    setRole(null);
    setHostSecret(null);
    setSelectedChoice(null);
    setAnswerFeedback(null);
    setQuizError(null);
  };

  const currentPlayerSummary = useMemo(
    () =>
      playerId && roomState
        ? roomState.players.find((p) => p.playerId === playerId) || null
        : null,
    [playerId, roomState]
  );

  const sortedPlayers = useMemo(() => {
    if (!roomState) return [];
    return [...roomState.players].sort((a, b) => b.score - a.score);
  }, [roomState]);

  const timeLimitSec = roomState?.currentQuestion?.timeLimitSec || 20;
  const remainingSec =
    roomState?.phase === 'question' && roomState.questionEndsAtMs
      ? Math.max(0, Math.ceil((roomState.questionEndsAtMs - nowMs) / 1000))
      : 0;
  const timerPercent =
    roomState?.phase === 'question' && roomState.questionEndsAtMs
      ? Math.max(
          0,
          Math.min(100, ((roomState.questionEndsAtMs - nowMs) / (timeLimitSec * 1000)) * 100)
        )
      : 0;

  return (
    <section
      aria-label="Live-Quiz mit Passwort"
      data-testid="live-quiz-panel"
      className="bg-white border border-[#d8e6df] rounded-2xl shadow-xs overflow-hidden flex flex-col"
    >
      {/* Header */}
      <div className="bg-[#0b2545] text-white px-4 py-3 flex items-center justify-between gap-2 flex-wrap">
        <div className="min-w-0">
          <div className="text-[11px] font-bold uppercase tracking-wider text-teal-300">
            Live-Klassenquiz · Passwort-Raum
          </div>
          <h3 className="font-display text-sm sm:text-base font-bold truncate mt-0.5">
            {roomState ? `${roomState.deckTitle}` : deckTitle}
          </h3>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {roomState && (
            <span
              data-testid="quiz-room-password-badge"
              className="px-2.5 py-1 rounded-lg bg-[#0d9488] text-white font-mono text-xs font-extrabold tracking-wider"
            >
              PIN: {roomState.password}
            </span>
          )}
          {roomState ? (
            <button
              type="button"
              onClick={handleLeaveOrReset}
              className="min-h-[34px] px-3 rounded-lg bg-white/12 hover:bg-white/22 text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
            >
              {role === 'host' ? 'Quiz beenden' : 'Verlassen'}
            </button>
          ) : (
            <span className="text-[11px] font-mono text-white/75">
              {wsStatus === 'open'
                ? 'Live bereit'
                : wsStatus === 'connecting'
                ? 'Verbindet…'
                : 'Offline'}
            </span>
          )}
        </div>
      </div>

      {quizError && (
        <div
          role="alert"
          data-testid="quiz-error-banner"
          className="mx-3.5 mt-3 px-3 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center justify-between gap-2"
        >
          <span>{quizError}</span>
          <button
            type="button"
            onClick={() => setQuizError(null)}
            className="text-rose-600 hover:text-rose-900 font-bold cursor-pointer"
          >
            OK
          </button>
        </div>
      )}

      {/* IDLE SETUP SCREEN (Join by Password OR Host Live Room) */}
      {!roomState && (
        <div className="p-4 space-y-4">
          {/* Segmented Mode Selector */}
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#f4f7f6] border border-[#d8e6df]">
            <button
              type="button"
              data-testid="quiz-mode-join-btn"
              onClick={() => {
                setSetupMode('join');
                setQuizError(null);
              }}
              className={`min-h-[40px] rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                setupMode === 'join'
                  ? 'bg-[#0b2545] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#0b2545]'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Mit Passwort beitreten</span>
            </button>
            <button
              type="button"
              data-testid="quiz-mode-host-btn"
              onClick={() => {
                setSetupMode('host');
                setQuizError(null);
              }}
              className={`min-h-[40px] rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                setupMode === 'host'
                  ? 'bg-[#0b2545] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#0b2545]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-teal-300" />
              <span>Live-Quiz hosten</span>
            </button>
          </div>

          {setupMode === 'join' ? (
            <form onSubmit={handleJoinRoom} className="space-y-3">
              <div className="p-3.5 rounded-2xl bg-[#f8fbfa] border border-[#d8e6df] space-y-3">
                <div>
                  <label
                    htmlFor="quiz-join-password-input"
                    className="block text-xs font-bold text-[#0b2545] mb-1"
                  >
                    Quiz-Passwort eingeben
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-[#0d9488] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="quiz-join-password-input"
                      data-testid="quiz-join-password"
                      type="text"
                      value={joinPasswordInput}
                      onChange={(e) => setJoinPasswordInput(e.target.value.toUpperCase())}
                      placeholder="z. B. BIO26"
                      maxLength={24}
                      className="w-full min-h-[44px] pl-9 pr-3 rounded-xl border border-[#d8e6df] bg-white focus:border-[#0d9488] focus:outline-none font-mono font-extrabold text-sm tracking-wider text-[#0b2545] uppercase"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="quiz-join-name-input"
                    className="block text-xs font-bold text-[#0b2545] mb-1"
                  >
                    Dein Name in der Bestenliste
                  </label>
                  <input
                    id="quiz-join-name-input"
                    data-testid="quiz-join-name"
                    type="text"
                    value={joinNameInput}
                    onChange={(e) => setJoinNameInput(e.target.value)}
                    placeholder="Vorname oder Spitzname"
                    maxLength={24}
                    className="w-full min-h-[42px] px-3 rounded-xl border border-[#d8e6df] bg-white focus:border-[#0d9488] focus:outline-none text-sm font-semibold text-[#0b2545]"
                  />
                </div>
              </div>

              <button
                type="submit"
                data-testid="quiz-join-btn"
                className="w-full min-h-[46px] rounded-xl bg-[#0d9488] hover:bg-[#0f766e] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-xs cursor-pointer transition-colors"
              >
                <LogIn className="w-4 h-4" />
                <span>In Live-Quiz einsteigen</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleCreateRoom} className="space-y-3">
              <div className="p-3.5 rounded-2xl bg-[#f8fbfa] border border-[#d8e6df] space-y-3">
                <div>
                  <label
                    htmlFor="quiz-host-password-input"
                    className="block text-xs font-bold text-[#0b2545] mb-1"
                  >
                    Passwort für die Klasse festlegen
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="quiz-host-password-input"
                      data-testid="quiz-host-password"
                      type="text"
                      value={hostPasswordInput}
                      onChange={(e) => setHostPasswordInput(e.target.value.toUpperCase())}
                      placeholder="z. B. BIO26"
                      maxLength={24}
                      className="flex-1 min-h-[44px] px-3 rounded-xl border border-[#d8e6df] bg-white focus:border-[#0d9488] focus:outline-none font-mono font-extrabold text-sm tracking-wider text-[#0b2545] uppercase"
                    />
                    <button
                      type="button"
                      onClick={() => setHostPasswordInput(randomQuizPassword())}
                      title="Neues Zufalls-Passwort"
                      className="min-h-[44px] px-3 rounded-xl border border-[#d8e6df] bg-white hover:border-[#0d9488] text-xs font-semibold text-[#0b2545] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-[#0d9488]" />
                      <span>Zufall</span>
                    </button>
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-bold text-[#0b2545] mb-1.5">
                    Fragenumfang aus dieser PowerPoint
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { count: 3, label: `Folie ${activeSlideNumber} (3)` },
                      { count: 6, label: 'Kompakt (6)' },
                      { count: 10, label: 'Voll (10)' },
                    ].map((opt) => (
                      <button
                        key={opt.count}
                        type="button"
                        onClick={() => setQuestionCount(opt.count)}
                        className={`min-h-[38px] px-2 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                          questionCount === opt.count
                            ? 'bg-[#0b2545] text-white border-[#0b2545]'
                            : 'bg-white border-[#d8e6df] text-[#0b2545] hover:border-[#0d9488]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button
                type="submit"
                data-testid="quiz-create-btn"
                className="w-full min-h-[46px] rounded-xl bg-[#0b2545] hover:bg-[#133868] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-xs cursor-pointer transition-colors"
              >
                <Play className="w-4 h-4 text-teal-300" />
                <span>
                  Quiz-Raum mit Passwort öffnen ({generatedQuizQuestions.length} Fragen)
                </span>
              </button>
            </form>
          )}
        </div>
      )}

      {/* LOBBY PHASE */}
      {roomState && roomState.phase === 'lobby' && (
        <div className="p-4 space-y-4">
          <div className="rounded-2xl bg-[#f8fbfa] border border-[#d8e6df] p-4 text-center space-y-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#0f766e]">
              Beitritts-Passwort für Schüler
            </span>
            <div
              data-testid="quiz-lobby-password-display"
              className="font-mono text-3xl sm:text-4xl font-extrabold tracking-widest text-[#0b2545] select-all"
            >
              {roomState.password}
            </div>
            <p className="text-xs text-slate-600">
              Leitung: <strong>{roomState.hostName}</strong> · {roomState.totalQuestions} Fragen
              bereit
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-[#0b2545]">
              <span className="inline-flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[#0d9488]" />
                <span>Teilnehmende ({roomState.players.length})</span>
              </span>
              {role === 'player' && (
                <span className="text-[#0f766e]">Warte auf Start durch Lehrkraft…</span>
              )}
            </div>

            <div
              data-testid="quiz-lobby-players"
              className="min-h-[88px] rounded-2xl border border-slate-200 bg-white p-3 flex flex-wrap gap-2 items-start"
            >
              {roomState.players.length === 0 ? (
                <p className="text-xs text-slate-500 m-auto text-center">
                  Noch keine Schüler im Raum — Passwort an die Tafel projizieren.
                </p>
              ) : (
                roomState.players.map((pl) => (
                  <span
                    key={pl.playerId}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold ${
                      pl.playerId === playerId
                        ? 'bg-[#0b2545] text-white border-[#0b2545]'
                        : 'bg-[#f8fbfa] text-[#0b2545] border-[#d8e6df]'
                    }`}
                  >
                    <span>{pl.name}</span>
                  </span>
                ))
              )}
            </div>
          </div>

          {role === 'host' && (
            <button
              type="button"
              data-testid="quiz-start-btn"
              onClick={() =>
                sendWsMessage({
                  type: 'quiz:start',
                  roomId: roomState.roomId,
                  hostSecret,
                })
              }
              className="w-full min-h-[46px] rounded-xl bg-[#0d9488] hover:bg-[#0f766e] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-xs cursor-pointer transition-colors"
            >
              <Play className="w-4 h-4" />
              <span>Erste Frage jetzt starten</span>
            </button>
          )}
        </div>
      )}

      {/* QUESTION PHASE */}
      {roomState && roomState.phase === 'question' && roomState.currentQuestion && (
        <div className="p-4 space-y-3.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-mono font-bold text-[#0b2545] tabular-nums">
              Frage {roomState.questionIndex + 1} / {roomState.totalQuestions} · Folie{' '}
              {roomState.currentQuestion.slideNumber}
            </span>
            <span className="inline-flex items-center gap-1 font-mono font-extrabold text-[#0f766e] tabular-nums">
              <Timer className="w-3.5 h-3.5" />
              <span>{remainingSec}s</span>
            </span>
          </div>

          <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-[#0d9488] transition-[width] duration-100"
              style={{ width: `${timerPercent}%` }}
            />
          </div>

          <div className="p-3.5 rounded-2xl bg-[#f8fbfa] border border-[#d8e6df]">
            <h4
              data-testid="quiz-active-prompt"
              className="font-display text-sm sm:text-base font-extrabold text-[#0b2545] leading-snug"
            >
              {roomState.currentQuestion.prompt}
            </h4>
          </div>

          {/* 4 Tactile Kahoot-Style Geometric Tiles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {roomState.currentQuestion.options.map((opt, idx) => {
              const theme = QUIZ_TILE_THEMES[idx];
              const isPicked = selectedChoice === idx;
              const locked = role === 'player' && selectedChoice !== null;
              return (
                <button
                  key={idx}
                  type="button"
                  data-testid={`quiz-choice-${idx}`}
                  disabled={role === 'host' || locked}
                  onClick={() => {
                    if (role !== 'player' || selectedChoice !== null) return;
                    setSelectedChoice(idx);
                    sendWsMessage({
                      type: 'quiz:answer',
                      roomId: roomState.roomId,
                      playerId,
                      choiceIndex: idx,
                    });
                  }}
                  className={`min-h-[60px] p-3 rounded-2xl border text-left flex items-center gap-2.5 transition-all ${
                    theme.bgClass
                  } ${
                    isPicked
                      ? 'ring-4 ring-emerald-300 scale-[0.99]'
                      : locked
                      ? 'opacity-55'
                      : role === 'player'
                      ? 'cursor-pointer active:scale-[0.98]'
                      : 'opacity-95 cursor-default'
                  }`}
                >
                  <span
                    className={`w-8 h-8 rounded-xl font-bold text-sm flex items-center justify-center shrink-0 ${theme.badgeClass}`}
                    aria-hidden="true"
                  >
                    {theme.symbol}
                  </span>
                  <span className="text-xs sm:text-sm font-bold leading-snug flex-1">
                    {opt}
                  </span>
                </button>
              );
            })}
          </div>

          {role === 'player' && selectedChoice !== null && (
            <div
              data-testid="quiz-answer-submitted-banner"
              className="px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-[#0f766e] text-xs font-bold flex items-center justify-between gap-2"
            >
              <span>Antwort eingeloggt — warte auf die Auflösung…</span>
              {answerFeedback && (
                <span className="font-mono tabular-nums">
                  {answerFeedback.correct
                    ? `+${answerFeedback.pointsAwarded} Pkt`
                    : '+0 Pkt'}
                </span>
              )}
            </div>
          )}

          {role === 'host' && (
            <div className="pt-1 flex items-center justify-between gap-3 flex-wrap">
              <span className="text-xs font-semibold text-slate-600 tabular-nums">
                Antworten: <strong>{roomState.answeredCount}</strong> /{' '}
                {roomState.players.filter((p) => p.connected).length}
              </span>
              <button
                type="button"
                data-testid="quiz-reveal-btn"
                onClick={() =>
                  sendWsMessage({
                    type: 'quiz:reveal',
                    roomId: roomState.roomId,
                    hostSecret,
                  })
                }
                className="min-h-[42px] px-4 rounded-xl bg-[#0b2545] hover:bg-[#133868] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Send className="w-3.5 h-3.5 text-teal-300" />
                <span>Auflösen &amp; Zwischenstand</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* REVEAL PHASE */}
      {roomState && roomState.phase === 'reveal' && roomState.currentQuestion && (
        <div className="p-4 space-y-3.5">
          <div className="flex items-center justify-between text-xs font-bold text-[#0b2545]">
            <span>Auflösung · Frage {roomState.questionIndex + 1}</span>
            {currentPlayerSummary && (
              <span
                data-testid="quiz-player-score-pill"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-[#0f766e] font-mono tabular-nums"
              >
                <span>{currentPlayerSummary.score} Pkt</span>
                {currentPlayerSummary.streak >= 2 && (
                  <span className="inline-flex items-center gap-0.5 text-amber-700">
                    <Flame className="w-3 h-3" />
                    {currentPlayerSummary.streak}
                  </span>
                )}
              </span>
            )}
          </div>

          {/* Distribution & Correct Highlight */}
          <div className="space-y-1.5">
            {roomState.currentQuestion.options.map((opt, idx) => {
              const isCorrect = roomState.revealedCorrectIndex === idx;
              const votes = roomState.optionCounts[idx] || 0;
              const maxVotes = Math.max(1, ...roomState.optionCounts);
              return (
                <div
                  key={idx}
                  className={`p-2.5 rounded-xl border text-xs flex items-center justify-between gap-2 ${
                    isCorrect
                      ? 'bg-emerald-50 border-[#0d9488] text-[#0b2545] font-bold'
                      : 'bg-white border-slate-200 text-slate-600'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    {isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 text-[#0d9488] shrink-0" />
                    ) : selectedChoice === idx ? (
                      <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                    ) : (
                      <span className="w-4 text-center font-mono opacity-60 shrink-0">
                        {QUIZ_TILE_THEMES[idx].symbol}
                      </span>
                    )}
                    <span className="truncate">{opt}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="w-16 h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={isCorrect ? 'h-full bg-[#0d9488]' : 'h-full bg-slate-400'}
                        style={{ width: `${Math.round((votes / maxVotes) * 100)}%` }}
                      />
                    </div>
                    <span className="font-mono font-bold w-4 text-right tabular-nums">
                      {votes}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {roomState.revealedExplanation && (
            <div className="p-3 rounded-xl bg-[#f8fbfa] border border-[#d8e6df] text-xs text-slate-700 leading-relaxed">
              {roomState.revealedExplanation}
            </div>
          )}

          {/* Top Leaderboard */}
          {sortedPlayers.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Aktuelle Bestenliste
              </div>
              <div className="space-y-1">
                {sortedPlayers.slice(0, 5).map((pl, idx) => (
                  <div
                    key={pl.playerId}
                    className="px-3 py-2 rounded-xl bg-[#f8fbfa] border border-slate-200 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2 font-bold text-[#0b2545]">
                      <span className="font-mono w-5 text-slate-500">#{idx + 1}</span>
                      <span>{pl.name}</span>
                      {pl.lastPoints > 0 && (
                        <span className="text-[11px] font-mono text-[#0d9488]">
                          +{pl.lastPoints}
                        </span>
                      )}
                    </div>
                    <span className="font-mono font-extrabold text-[#0b2545] tabular-nums">
                      {pl.score} Pkt
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {role === 'host' && (
            <button
              type="button"
              data-testid="quiz-next-btn"
              onClick={() => {
                const isLast = roomState.questionIndex + 1 >= roomState.totalQuestions;
                sendWsMessage({
                  type: isLast ? 'quiz:end' : 'quiz:next',
                  roomId: roomState.roomId,
                  hostSecret,
                });
              }}
              className="w-full min-h-[44px] rounded-xl bg-[#0b2545] hover:bg-[#133868] text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>
                {roomState.questionIndex + 1 >= roomState.totalQuestions
                  ? 'Endergebnis & Siegerehrung zeigen'
                  : 'Nächste Frage starten'}
              </span>
            </button>
          )}
        </div>
      )}

      {/* FINISHED / PODIUM PHASE */}
      {roomState && roomState.phase === 'finished' && (
        <div data-testid="quiz-podium-view" className="p-4 space-y-4">
          <div className="text-center space-y-1">
            <div className="w-11 h-11 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto">
              <Crown className="w-6 h-6" />
            </div>
            <h4 className="font-display text-lg font-extrabold text-[#0b2545]">
              Siegerehrung
            </h4>
            <p className="text-xs text-slate-600">{roomState.deckTitle}</p>
          </div>

          {sortedPlayers.length > 0 ? (
            <div className="space-y-2">
              {sortedPlayers.map((pl, idx) => (
                <div
                  key={pl.playerId}
                  className={`px-3.5 py-2.5 rounded-2xl border flex items-center justify-between text-sm ${
                    idx === 0
                      ? 'bg-amber-50/80 border-amber-300 text-[#0b2545] font-extrabold'
                      : 'bg-[#f8fbfa] border-[#d8e6df] text-[#0b2545] font-bold'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-lg bg-[#0b2545] text-white font-mono text-xs font-extrabold flex items-center justify-center">
                      {idx + 1}.
                    </span>
                    <span>{pl.name}</span>
                  </div>
                  <span className="font-mono font-extrabold tabular-nums">
                    {pl.score} Pkt
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center text-xs text-slate-500 py-4">
              Dieses Live-Quiz wurde beendet.
            </div>
          )}

          <button
            type="button"
            data-testid="quiz-finish-reset-btn"
            onClick={() => {
              hostSessionRef.current = null;
              setRoomState(null);
              setRole(null);
              setHostSecret(null);
              setSelectedChoice(null);
              setAnswerFeedback(null);
            }}
            className="w-full min-h-[44px] rounded-xl bg-[#0b2545] hover:bg-[#133868] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Trophy className="w-4 h-4 text-teal-300" />
            <span>Neues Quiz vorbereiten</span>
          </button>
        </div>
      )}
    </section>
  );
}
