import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  X,
  XCircle,
} from 'lucide-react';
import type { TestItem } from '../../types';
import { gameAudio } from '../../game/gameAudio';
import {
  applyFlapImpulse,
  buildGameQuestionPool,
  checkGateCollision,
  checkPlayerEnemyCollision,
  checkPlayerOutOfBounds,
  chooseEnemyKindForPhase,
  createInitialPlayer,
  createNonOverlappingEnemy,
  getDifficultyPhase,
  isBirdWingsDown,
  PHYSICS_CONFIG,
  stepEnemies,
  stepPlayerPhysics,
} from '../../game/gameEngine';
import {
  extractPlayableUnits,
  GAME_ART_ASSETS,
  GAME_HIGH_SCORE_PREFIX,
  type DifficultyPhase,
  type EnemyEntity,
  type GameQuestion,
  type GameScreenState,
  type GateEntity,
  type PlayerState,
} from '../../game/gameTypes';
import { preloadAllGameSprites, type LoadedSprites } from '../../game/spriteLoader';
import { notifyProgressUpdated } from '../../utils/progressSync';

interface BioFlyGameModalProps {
  open: boolean;
  tests: TestItem[];
  initialUnitId?: string;
  onClose: () => void;
}

interface PooledParticle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

interface CloudProp {
  x: number;
  yFrac: number;
  scale: number;
  speed: number;
  phase: number;
  bobAmp: number;
}

interface BioMote {
  x: number;
  yFrac: number;
  radius: number;
  speed: number;
  phase: number;
  isHelix: boolean;
}

const PARTICLE_POOL_SIZE = 72;

function readHighScore(unitId: string): number {
  try {
    const raw = localStorage.getItem(`${GAME_HIGH_SCORE_PREFIX}${unitId}`);
    const parsed = raw ? Number(raw) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 0;
  } catch {
    return 0;
  }
}

function writeHighScore(unitId: string, score: number): void {
  try {
    localStorage.setItem(`${GAME_HIGH_SCORE_PREFIX}${unitId}`, String(Math.floor(score)));
  } catch {
    // ignore storage quota errors
  }
}

function getEnemyLabelDe(kind: EnemyEntity['kind']): string {
  switch (kind) {
    case 'bird':
      return 'Bio-Vogel';
    case 'virus':
      return 'Riesen-Virus';
    case 'flatBar':
      return 'Zell-Schleuse';
    case 'gas':
      return 'Gaswolke';
  }
}

export function BioFlyGameModal({
  open,
  tests,
  initialUnitId,
  onClose,
}: BioFlyGameModalProps) {
  const playableUnits = useMemo(() => extractPlayableUnits(tests), [tests]);
  const [selectedUnitId, setSelectedUnitId] = useState<string>(
    initialUnitId || playableUnits[0]?.id || 'all'
  );

  useEffect(() => {
    if (open) {
      setSelectedUnitId(initialUnitId || playableUnits[0]?.id || 'all');
    }
  }, [open, initialUnitId, playableUnits]);

  const [screenState, setScreenState] = useState<GameScreenState | 'PAUSED'>('LOADING');
  const [loadProgress, setLoadProgress] = useState(0);
  const [score, setScore] = useState(0);
  const [gatesCleared, setGatesCleared] = useState(0);
  const [highScore, setHighScore] = useState(() => readHighScore(selectedUnitId));
  const [phaseInfo, setPhaseInfo] = useState<DifficultyPhase>(() => getDifficultyPhase(0));
  const [defeatReason, setDefeatReason] = useState<string>('');
  const [activeQuestion, setActiveQuestion] = useState<GameQuestion | null>(null);
  const [selectedAnswerIdx, setSelectedAnswerIdx] = useState<number | null>(null);
  const [muted, setMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const spritesRef = useRef<LoadedSprites | null>(null);

  // Sync game state to body attribute for verification & accessibility
  useEffect(() => {
    if (!open) {
      delete document.body.dataset.state;
      return;
    }
    const mapped =
      screenState === 'READY'
        ? 'title'
        : screenState === 'PLAYING'
        ? 'playing'
        : screenState === 'DYING'
        ? 'dying'
        : screenState === 'PAUSED'
        ? 'paused'
        : screenState === 'QUIZ_GATE'
        ? 'paused'
        : screenState === 'GAME_OVER'
        ? 'gameover'
        : 'loading';
    document.body.dataset.state = mapped;
    return () => {
      delete document.body.dataset.state;
    };
  }, [open, screenState]);

  // Mutable simulation state kept out of React 60fps reconciliation
  const simRef = useRef({
    state: 'LOADING' as GameScreenState | 'PAUSED',
    width: 960,
    height: 640,
    elapsedSec: 0,
    worldOffset: 0,
    score: 0,
    gatesCleared: 0,
    dodgedSinceGate: 0,
    spawnTimer: 0.65,
    nextEntityId: 1,
    shakeTimer: 0,
    hitFlashTimer: 0,
    deathTimer: 0,
    deathReason: '',
    deathImpactX: 0,
    deathImpactY: 0,
    deathSpin: 0,
    player: createInitialPlayer(640, 960) as PlayerState,
    enemies: [] as EnemyEntity[],
    gate: null as GateEntity | null,
    questionPool: [] as GameQuestion[],
    questionCursor: 0,
    particles: Array.from({ length: PARTICLE_POOL_SIZE }, (): PooledParticle => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 1,
      size: 4,
      color: '#ffffff',
    })),
    particleCursor: 0,
    clouds: Array.from({ length: 8 }, (_, i): CloudProp => ({
      x: i * 210,
      yFrac: 0.09 + (i % 4) * 0.14,
      scale: 0.88 + (i % 3) * 0.34,
      speed: 20 + (i % 3) * 10,
      phase: i * 1.15,
      bobAmp: 6 + (i % 3) * 3,
    })),
    bioMotes: Array.from({ length: 18 }, (_, i): BioMote => ({
      x: i * 95,
      yFrac: 0.12 + ((i * 19) % 72) / 100,
      radius: 5 + (i % 4) * 3,
      speed: 14 + (i % 5) * 6,
      phase: i * 0.85,
      isHelix: i % 4 === 0,
    })),
  });

  // Keep high score & question pool synchronized with selected unit
  useEffect(() => {
    setHighScore(readHighScore(selectedUnitId));
    simRef.current.questionPool = buildGameQuestionPool(tests, selectedUnitId);
    simRef.current.questionCursor = 0;
  }, [selectedUnitId, tests]);

  // Preload sprites & show loading screen cleanly
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setScreenState('LOADING');
    simRef.current.state = 'LOADING';
    setLoadProgress(12);

    const minDelayMs = 1050;
    const startedAt = performance.now();

    void preloadAllGameSprites((pct) => {
      if (!cancelled) {
        setLoadProgress(Math.max(15, pct));
      }
    }).then((loaded) => {
      if (cancelled) return;
      spritesRef.current = loaded;
      const elapsed = performance.now() - startedAt;
      const remaining = Math.max(0, minDelayMs - elapsed);
      window.setTimeout(() => {
        if (cancelled) return;
        setLoadProgress(100);
        const params = new URLSearchParams(window.location.search);
        if (params.get('autostart') === '1') {
          startRunRef.current();
        } else {
          setScreenState('READY');
          simRef.current.state = 'READY';
        }
      }, remaining);
    });

    return () => {
      cancelled = true;
    };
  }, [open]);

  // Listen to browser fullscreen changes
  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    const target = rootRef.current;
    if (!target) return;
    try {
      if (!document.fullscreenElement) {
        if (target.requestFullscreen) {
          await target.requestFullscreen();
        }
      } else if (document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch {
      // Graceful fallback on iOS Safari where Fullscreen API on divs is restricted
    }
  }, []);

  const emitParticleBurst = useCallback(
    (x: number, y: number, count: number, palette: string[], speedBase = 110) => {
      const sim = simRef.current;
      for (let i = 0; i < count; i++) {
        const p = sim.particles[sim.particleCursor];
        sim.particleCursor = (sim.particleCursor + 1) % PARTICLE_POOL_SIZE;
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
        const spd = speedBase * (0.55 + Math.random() * 0.85);
        p.active = true;
        p.x = x;
        p.y = y;
        p.vx = Math.cos(angle) * spd - 40;
        p.vy = Math.sin(angle) * spd;
        p.maxLife = 0.38 + Math.random() * 0.34;
        p.life = p.maxLife;
        p.size = 2.5 + Math.random() * 3.5;
        p.color = palette[i % palette.length];
      }
    },
    []
  );

  const finishRunAsGameOver = useCallback(
    (reason: string) => {
      const sim = simRef.current;
      sim.state = 'GAME_OVER';
      sim.deathTimer = 0;

      const prevBest = readHighScore(selectedUnitId);
      const nextBest = Math.max(prevBest, sim.score);
      if (nextBest > prevBest) {
        writeHighScore(selectedUnitId, nextBest);
      }
      if (nextBest > 0) {
        notifyProgressUpdated();
      }
      setHighScore(nextBest);
      setDefeatReason(reason);
      setActiveQuestion(null);
      setSelectedAnswerIdx(null);
      setScreenState('GAME_OVER');
    },
    [selectedUnitId]
  );

  const triggerDeathSequence = useCallback(
    (reason: string) => {
      const sim = simRef.current;
      if (sim.state === 'DYING' || sim.state === 'GAME_OVER') return;
      sim.state = 'DYING';
      sim.deathTimer = 0.85;
      sim.hitFlashTimer = 0.22;
      sim.shakeTimer = 0.42;
      sim.deathReason = reason;
      sim.deathImpactX = sim.player.x;
      sim.deathImpactY = sim.player.y;
      sim.deathSpin = 0;
      sim.player = {
        ...sim.player,
        vy: -265,
      };
      emitParticleBurst(
        sim.player.x,
        sim.player.y,
        34,
        ['#fb7185', '#fde047', '#ffffff', '#38bdf8', '#fb923c'],
        215
      );
      gameAudio.playGameOver();
      setDefeatReason(reason);
      setScreenState('DYING');
    },
    [emitParticleBurst]
  );

  const startRun = useCallback(() => {
    const sim = simRef.current;
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    sim.questionPool = buildGameQuestionPool(tests, selectedUnitId);
    sim.questionCursor = 0;
    sim.player = createInitialPlayer(sim.height, sim.width);
    sim.enemies = [];
    sim.gate = null;
    sim.score = 0;
    sim.gatesCleared = 0;
    sim.dodgedSinceGate = 0;
    sim.spawnTimer = 0.65;
    sim.shakeTimer = 0;
    sim.hitFlashTimer = 0;
    sim.deathTimer = 0;
    sim.deathReason = '';
    sim.deathSpin = 0;
    for (const p of sim.particles) p.active = false;

    setScore(0);
    setGatesCleared(0);
    setPhaseInfo(getDifficultyPhase(0));
    setDefeatReason('');
    setActiveQuestion(null);
    setSelectedAnswerIdx(null);
    sim.state = 'PLAYING';
    setScreenState('PLAYING');
    canvasRef.current?.focus();
    gameAudio.playFlap();
  }, [selectedUnitId, tests]);

  const startRunRef = useRef(startRun);
  startRunRef.current = startRun;

  const triggerFlap = useCallback(() => {
    const sim = simRef.current;
    if (sim.state !== 'PLAYING') return;
    sim.player = applyFlapImpulse(sim.player);
    gameAudio.playFlap();
    emitParticleBurst(
      sim.player.x - sim.player.radius * 0.55,
      sim.player.y + sim.player.radius * 0.2,
      6,
      ['#ffffff', '#a7f3d0', '#bae6fd'],
      85
    );
  }, [emitParticleBurst]);

  const openQuizGate = useCallback(() => {
    const sim = simRef.current;
    if (sim.questionPool.length === 0) {
      sim.questionPool = buildGameQuestionPool(tests, selectedUnitId);
    }
    const pool = sim.questionPool;
    const question =
      pool.length > 0
        ? pool[sim.questionCursor % pool.length]
        : {
            id: 'fallback-bio',
            unitId: selectedUnitId,
            unitLabel: '3BT1 Anatomie',
            prompt: 'Welches Gewebe stützt den Körper und verbindet Organe?',
            options: ['Binde- und Stützgewebe', 'Epithelgewebe', 'Nervengewebe', 'Muskelgewebe'],
            correctIndex: 0,
            explanation: 'Binde- und Stützgewebe sorgt für Halt, Schutz und Struktur im Körper.',
          };
    sim.questionCursor += 1;
    sim.state = 'QUIZ_GATE';
    setActiveQuestion(question);
    setSelectedAnswerIdx(null);
    setScreenState('QUIZ_GATE');
    gameAudio.playScore();
  }, [selectedUnitId, tests]);

  const handleSelectQuizAnswer = useCallback(
    (optionIdx: number) => {
      if (!activeQuestion || selectedAnswerIdx !== null) return;
      setSelectedAnswerIdx(optionIdx);
      if (optionIdx === activeQuestion.correctIndex) {
        gameAudio.playGateCorrect();
      } else {
        gameAudio.playGameOver();
      }
    },
    [activeQuestion, selectedAnswerIdx]
  );

  const handleContinueAfterCorrectGate = useCallback(() => {
    const sim = simRef.current;
    if (sim.gate) {
      sim.gate = { ...sim.gate, cleared: true };
    }
    sim.dodgedSinceGate = 0;
    sim.gatesCleared += 1;
    sim.score += 2;
    sim.player = {
      ...sim.player,
      vy: -135,
      invulnTimer: 1.45,
    };
    sim.spawnTimer = 1.15;

    const newScore = sim.score;
    const prevBest = readHighScore(selectedUnitId);
    if (newScore > prevBest) {
      writeHighScore(selectedUnitId, newScore);
      setHighScore(newScore);
      notifyProgressUpdated();
    }
    setScore(newScore);
    setGatesCleared(sim.gatesCleared);
    setPhaseInfo(getDifficultyPhase(newScore));
    setActiveQuestion(null);
    setSelectedAnswerIdx(null);
    emitParticleBurst(
      sim.player.x,
      sim.player.y,
      16,
      ['#34d399', '#fde047', '#ffffff', '#38bdf8'],
      140
    );

    sim.state = 'PLAYING';
    setScreenState('PLAYING');
    canvasRef.current?.focus();
  }, [emitParticleBurst, selectedUnitId]);

  const handleTogglePause = useCallback(() => {
    const sim = simRef.current;
    if (sim.state === 'PLAYING') {
      sim.state = 'PAUSED';
      setScreenState('PAUSED');
    } else if (sim.state === 'PAUSED') {
      sim.state = 'PLAYING';
      setScreenState('PLAYING');
      canvasRef.current?.focus();
    }
  }, []);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      gameAudio.muted = next;
      return next;
    });
  }, []);

  // Keyboard bindings
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        if (simRef.current.state === 'PLAYING') {
          e.preventDefault();
          if (!e.repeat) triggerFlap();
          return;
        }
        if (simRef.current.state === 'READY' || simRef.current.state === 'GAME_OVER') {
          if (document.activeElement?.tagName !== 'BUTTON') {
            e.preventDefault();
            startRun();
          }
          return;
        }
      }
      if (e.code === 'Enter') {
        if (simRef.current.state === 'READY' || simRef.current.state === 'GAME_OVER') {
          if (document.activeElement?.tagName !== 'BUTTON') {
            e.preventDefault();
            startRun();
          }
        }
        return;
      }
      if (e.code === 'KeyP') {
        if (simRef.current.state === 'PLAYING' || simRef.current.state === 'PAUSED') {
          e.preventDefault();
          handleTogglePause();
        }
        return;
      }
      if (e.code === 'KeyM') {
        e.preventDefault();
        handleToggleMute();
        return;
      }
      if (e.code === 'KeyF') {
        e.preventDefault();
        void toggleFullscreen();
        return;
      }
      if (e.code === 'KeyR') {
        if (simRef.current.state === 'PAUSED' || simRef.current.state === 'GAME_OVER') {
          e.preventDefault();
          startRun();
        }
        return;
      }
      if (e.code === 'Escape') {
        e.preventDefault();
        if (simRef.current.state === 'PLAYING') {
          handleTogglePause();
        } else if (simRef.current.state !== 'QUIZ_GATE') {
          onClose();
        }
        return;
      }
      // Number keys 1-4 during DNA Gate quiz
      if (simRef.current.state === 'QUIZ_GATE' && activeQuestion) {
        if (selectedAnswerIdx === null) {
          const idx = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(e.code);
          if (idx !== -1 && idx < activeQuestion.options.length) {
            e.preventDefault();
            handleSelectQuizAnswer(idx);
          }
        } else if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          if (selectedAnswerIdx === activeQuestion.correctIndex) {
            handleContinueAfterCorrectGate();
          } else {
            finishRunAsGameOver('Falsche Antwort am DNA-Wissensstrang.');
          }
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    open,
    activeQuestion,
    selectedAnswerIdx,
    triggerFlap,
    startRun,
    handleTogglePause,
    handleToggleMute,
    toggleFullscreen,
    onClose,
    handleSelectQuizAnswer,
    handleContinueAfterCorrectGate,
    finishRunAsGameOver,
  ]);

  // ResizeObserver keeps HiDPI canvas matched 1:1 to live container CSS pixels
  useEffect(() => {
    if (!open) return;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;

    const applySize = () => {
      const rect = stage.getBoundingClientRect();
      const w = Math.max(320, Math.round(rect.width));
      const h = Math.max(320, Math.round(rect.height));
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;

      const prevH = simRef.current.height;
      simRef.current.width = w;
      simRef.current.height = h;
      if (simRef.current.state === 'READY' || simRef.current.state === 'LOADING') {
        simRef.current.player = createInitialPlayer(h, w);
      } else if (prevH > 0 && prevH !== h) {
        simRef.current.player.y = Math.max(
          48,
          Math.min(h - 48, (simRef.current.player.y / prevH) * h)
        );
      }
    };

    applySize();
    const ro = new ResizeObserver(applySize);
    ro.observe(stage);
    return () => ro.disconnect();
  }, [open]);

  // Main 60 FPS Simulation & Scenic Render Loop
  useEffect(() => {
    if (!open) return;
    let rafId = 0;
    let lastTime = performance.now();

    let skyCache: HTMLCanvasElement | null = null;
    let skyCacheW = 0;
    let skyCacheH = 0;
    let skyCachePhase: DifficultyPhase['level'] | 0 = 0;
    let staticFrameRendered = false;
    let lastRenderedState: GameScreenState | 'PAUSED' = 'LOADING';

    const ensureSkyCache = (
      w: number,
      h: number,
      phaseLevel: DifficultyPhase['level']
    ): HTMLCanvasElement => {
      if (
        skyCache &&
        skyCacheW === w &&
        skyCacheH === h &&
        skyCachePhase === phaseLevel
      ) {
        return skyCache;
      }
      if (!skyCache) {
        skyCache = document.createElement('canvas');
      }
      skyCache.width = w;
      skyCache.height = h;
      skyCacheW = w;
      skyCacheH = h;
      skyCachePhase = phaseLevel;

      const sCtx = skyCache.getContext('2d');
      if (sCtx) {
        const skyGrad = sCtx.createLinearGradient(0, 0, 0, h);
        if (phaseLevel === 1) {
          skyGrad.addColorStop(0, '#009fe3');
          skyGrad.addColorStop(0.45, '#1ac9d4');
          skyGrad.addColorStop(0.85, '#72e6cb');
          skyGrad.addColorStop(1, '#c7f9cc');
        } else if (phaseLevel === 2) {
          skyGrad.addColorStop(0, '#0284c7');
          skyGrad.addColorStop(0.5, '#0ea5a4');
          skyGrad.addColorStop(1, '#a7f3d0');
        } else if (phaseLevel === 3) {
          skyGrad.addColorStop(0, '#0b4f6c');
          skyGrad.addColorStop(0.52, '#0d9488');
          skyGrad.addColorStop(1, '#fde68a');
        } else {
          skyGrad.addColorStop(0, '#08203e');
          skyGrad.addColorStop(0.52, '#0f766e');
          skyGrad.addColorStop(1, '#6ee7b7');
        }
        sCtx.fillStyle = skyGrad;
        sCtx.fillRect(0, 0, w, h);

        // Diagonal volumetric sunbeams matching cartoon artwork atmosphere
        const sunX = w * 0.83;
        const sunY = h * 0.15;
        sCtx.save();
        for (let b = 0; b < 4; b++) {
          const spread = (b - 1.5) * 0.24;
          const beamGrad = sCtx.createLinearGradient(sunX, sunY, sunX - h * 0.8, h);
          beamGrad.addColorStop(0, 'rgba(255, 255, 240, 0.22)');
          beamGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
          sCtx.fillStyle = beamGrad;
          sCtx.beginPath();
          sCtx.moveTo(sunX, sunY);
          sCtx.lineTo(sunX - h * (0.45 + b * 0.22), h);
          sCtx.lineTo(sunX - h * (0.28 + b * 0.22) + spread * 180, h);
          sCtx.closePath();
          sCtx.fill();
        }
        sCtx.restore();

        const sunRadius = Math.min(w, h) * 0.36;
        const sunGlow = sCtx.createRadialGradient(sunX, sunY, 10, sunX, sunY, sunRadius);
        sunGlow.addColorStop(0, 'rgba(255, 252, 224, 0.92)');
        sunGlow.addColorStop(0.28, 'rgba(186, 230, 253, 0.32)');
        sunGlow.addColorStop(1, 'rgba(255, 255, 255, 0)');
        sCtx.fillStyle = sunGlow;
        sCtx.beginPath();
        sCtx.arc(sunX, sunY, sunRadius, 0, Math.PI * 2);
        sCtx.fill();
      }
      return skyCache;
    };

    const drawScenery = (
      ctx: CanvasRenderingContext2D,
      w: number,
      h: number,
      phaseLevel: DifficultyPhase['level'],
      worldOffset: number,
      elapsed: number
    ) => {
      // 1. Cached rich turquoise-emerald sky + volumetric light beams
      ctx.drawImage(ensureSkyCache(w, h, phaseLevel), 0, 0, w, h);

      // 2. Floating cartoon bio-bubbles & glowing DNA double-helices
      for (const mote of simRef.current.bioMotes) {
        const mx =
          ((mote.x - worldOffset * (mote.speed / 110)) % (w + 200) + (w + 200)) %
            (w + 200) -
          100;
        const my = mote.yFrac * h + Math.sin(elapsed * 1.45 + mote.phase) * 11;
        ctx.save();
        ctx.translate(mx, my);
        if (mote.isHelix) {
          ctx.rotate(0.42 + Math.sin(elapsed * 0.45 + mote.phase) * 0.14);
          ctx.lineWidth = 2.4;
          ctx.strokeStyle = 'rgba(236, 253, 245, 0.34)';
          for (let t = -18; t <= 18; t += 9) {
            const x1 = Math.sin(t * 0.22) * 8;
            const x2 = -x1;
            ctx.beginPath();
            ctx.moveTo(x1, t);
            ctx.lineTo(x2, t);
            ctx.stroke();
          }
          ctx.strokeStyle = 'rgba(167, 243, 208, 0.46)';
          ctx.beginPath();
          for (let t = -22; t <= 22; t += 5) {
            const xOff = Math.sin(t * 0.22) * 8;
            if (t === -22) ctx.moveTo(xOff, t);
            else ctx.lineTo(xOff, t);
          }
          ctx.stroke();
          ctx.strokeStyle = 'rgba(186, 230, 253, 0.46)';
          ctx.beginPath();
          for (let t = -22; t <= 22; t += 5) {
            const xOff = -Math.sin(t * 0.22) * 8;
            if (t === -22) ctx.moveTo(xOff, t);
            else ctx.lineTo(xOff, t);
          }
          ctx.stroke();
        } else {
          // Cartoon translucent bubble with specular shine dot
          ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
          ctx.strokeStyle = 'rgba(236, 253, 245, 0.42)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(0, 0, mote.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
          ctx.beginPath();
          ctx.arc(-mote.radius * 0.34, -mote.radius * 0.34, mote.radius * 0.26, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 3. Mascot-style hovering cartoon clouds (drift horizontally + gentle vertical float!)
      for (const c of simRef.current.clouds) {
        const cx =
          ((c.x - worldOffset * (c.speed / 145)) % (w + 300) + (w + 300)) %
            (w + 300) -
          150;
        const floatY = Math.sin(elapsed * 2.15 + c.phase) * c.bobAmp;
        const cy = c.yFrac * h + floatY;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(c.scale, c.scale);

        // Soft cyan-teal underside shadow
        ctx.fillStyle =
          phaseLevel === 4 ? 'rgba(94, 234, 212, 0.24)' : 'rgba(153, 246, 228, 0.55)';
        ctx.beginPath();
        ctx.arc(2, 5, 25, 0, Math.PI * 2);
        ctx.arc(27, -1, 31, 0, Math.PI * 2);
        ctx.arc(56, 4, 23, 0, Math.PI * 2);
        ctx.arc(28, 12, 26, 0, Math.PI * 2);
        ctx.fill();

        // Crisp puffy cartoon cloud body
        ctx.fillStyle =
          phaseLevel === 4 ? 'rgba(236, 253, 245, 0.34)' : 'rgba(255, 255, 255, 0.88)';
        ctx.strokeStyle =
          phaseLevel === 4 ? 'rgba(167, 243, 208, 0.28)' : 'rgba(13, 148, 136, 0.22)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 25, 0, Math.PI * 2);
        ctx.arc(25, -7, 31, 0, Math.PI * 2);
        ctx.arc(54, 0, 23, 0, Math.PI * 2);
        ctx.arc(27, 8, 25, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 4. Distant sunlit bio-mountains with soft top rim highlight (Parallax Layer 1)
      const hillPeriod = 380;
      const farShift = (worldOffset * 0.16) % hillPeriod;
      ctx.fillStyle =
        phaseLevel === 4 ? 'rgba(13, 148, 136, 0.34)' : 'rgba(14, 165, 164, 0.28)';
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = -hillPeriod; x <= w + hillPeriod; x += 32) {
        const wx = x + farShift;
        const hillY =
          h -
          96 -
          Math.sin(wx * 0.0085) * 32 -
          Math.cos(wx * 0.0045) * 20;
        ctx.lineTo(x, hillY);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      // 5. Midground rolling emerald bio-dunes with crisp highlight crest (Parallax Layer 2)
      const midShift = (worldOffset * 0.36) % 280;
      ctx.fillStyle =
        phaseLevel === 4 ? 'rgba(6, 78, 59, 0.62)' : 'rgba(16, 185, 129, 0.44)';
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = -280; x <= w + 280; x += 24) {
        const wx = x + midShift;
        const wave =
          h -
          48 -
          Math.sin(wx * 0.014) * 16 -
          Math.cos(wx * 0.024) * 9;
        ctx.lineTo(x, wave);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      // Luminous crest line along midground dunes
      ctx.strokeStyle =
        phaseLevel === 4 ? 'rgba(110, 231, 183, 0.32)' : 'rgba(209, 250, 229, 0.55)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let x = -280; x <= w + 280; x += 24) {
        const wx = x + midShift;
        const wave =
          h -
          48 -
          Math.sin(wx * 0.014) * 16 -
          Math.cos(wx * 0.024) * 9;
        if (x === -280) ctx.moveTo(x, wave);
        else ctx.lineTo(x, wave);
      }
      ctx.stroke();

      // 6. Foreground cartoon botanical leaf/grass silhouette with crisp dark-teal outline
      const fgShift = (worldOffset * 0.72) % 140;
      ctx.fillStyle = phaseLevel === 4 ? '#042f2e' : '#0f766e';
      ctx.strokeStyle = phaseLevel === 4 ? '#14b8a6' : '#083344';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-140, h);
      for (let x = -140; x <= w + 140; x += 18) {
        const blade =
          h -
          16 -
          Math.abs(Math.sin((x + fgShift) * 0.055)) * 14 -
          Math.cos((x + fgShift) * 0.11) * 4;
        ctx.lineTo(x, blade);
      }
      ctx.lineTo(w + 140, h);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    };

    const drawDnaGate = (
      ctx: CanvasRenderingContext2D,
      gate: GateEntity,
      h: number,
      elapsed: number
    ) => {
      const gx = gate.x;
      // Full-height top-to-bottom luminous corridor
      const beamGrad = ctx.createLinearGradient(gx - 28, 0, gx + 28, 0);
      beamGrad.addColorStop(0, 'rgba(16, 185, 129, 0)');
      beamGrad.addColorStop(0.5, gate.cleared ? 'rgba(16, 185, 129, 0.16)' : 'rgba(16, 185, 129, 0.36)');
      beamGrad.addColorStop(1, 'rgba(16, 185, 129, 0)');
      ctx.fillStyle = beamGrad;
      ctx.fillRect(gx - 28, 0, 56, h);

      // Base-pair rungs from top to bottom
      const rungSpacing = 22;
      const amp = 14;
      for (let y = 12; y < h - 12; y += rungSpacing) {
        const wave = Math.sin(y * 0.045 - elapsed * 4.2);
        const xLeft = gx - wave * amp;
        const xRight = gx + wave * amp;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(xLeft, y);
        ctx.lineTo(xRight, y);
        ctx.stroke();

        ctx.fillStyle = '#34d399';
        ctx.beginPath();
        ctx.arc(xLeft, y, 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(xRight, y, 4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Twin helical backbones
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = '#6ee7b7';
      ctx.beginPath();
      for (let y = 0; y <= h; y += 8) {
        const xPos = gx - Math.sin(y * 0.045 - elapsed * 4.2) * amp;
        if (y === 0) ctx.moveTo(xPos, y);
        else ctx.lineTo(xPos, y);
      }
      ctx.stroke();

      ctx.strokeStyle = '#7dd3fc';
      ctx.beginPath();
      for (let y = 0; y <= h; y += 8) {
        const xPos = gx + Math.sin(y * 0.045 - elapsed * 4.2) * amp;
        if (y === 0) ctx.moveTo(xPos, y);
        else ctx.lineTo(xPos, y);
      }
      ctx.stroke();

      // Clear top badge so player knows to fly through for a knowledge question
      if (!gate.cleared) {
        ctx.save();
        ctx.fillStyle = 'rgba(11, 37, 69, 0.9)';
        ctx.beginPath();
        ctx.roundRect(gx - 58, 18, 116, 26, 13);
        ctx.fill();
        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = '#ecfdf5';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('WISSENS-STRANG', gx, 31);
        ctx.restore();
      }
    };

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(rawDt, 0.05);

      const sim = simRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (!canvas || !ctx) return;

      if (sim.state !== lastRenderedState) {
        staticFrameRendered = false;
        lastRenderedState = sim.state;
      }

      // Skip canvas work while hidden behind loading screen
      if (sim.state === 'LOADING') return;

      const dpr = canvas.width / Math.max(1, sim.width);
      sim.elapsedSec += dt;

      if (sim.shakeTimer > 0) {
        sim.shakeTimer = Math.max(0, sim.shakeTimer - dt);
      }
      if (sim.hitFlashTimer > 0) {
        sim.hitFlashTimer = Math.max(0, sim.hitFlashTimer - dt);
      }

      let hasActiveParticles = false;
      for (const p of sim.particles) {
        if (!p.active) continue;
        hasActiveParticles = true;
        p.life -= dt;
        if (p.life <= 0) {
          p.active = false;
        } else {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy += 120 * dt;
        }
      }

      // Freeze static modal states after rendering once (once shake & burst finish)
      const isStaticModal =
        sim.state === 'PAUSED' ||
        sim.state === 'QUIZ_GATE' ||
        sim.state === 'GAME_OVER';
      if (isStaticModal && staticFrameRendered && sim.shakeTimer === 0 && !hasActiveParticles) {
        return;
      }
      if (isStaticModal) {
        staticFrameRendered = true;
      }

      const activePhase = getDifficultyPhase(sim.score);

      if (sim.state === 'READY') {
        // Gentle idle wind pan & float like Google Cloud Doodle title
        sim.worldOffset += 55 * dt;
        sim.player.y =
          sim.height * 0.42 +
          Math.sin(sim.elapsedSec * PHYSICS_CONFIG.floatFreqRad) * 9;
        sim.player.tiltRad = Math.sin(sim.elapsedSec * 2.1) * 0.06;
      } else if (sim.state === 'PLAYING') {
        sim.worldOffset += activePhase.scrollSpeed * dt;
        sim.player = stepPlayerPhysics(sim.player, dt, sim.elapsedSec);

        // Move DNA Gate if present
        if (sim.gate) {
          sim.gate = {
            ...sim.gate,
            x: sim.gate.x - activePhase.scrollSpeed * dt,
          };
          if (checkGateCollision(sim.player, sim.gate)) {
            sim.gate = { ...sim.gate, triggered: true };
            openQuizGate();
          } else if (sim.gate.x < -80) {
            sim.gate = null;
          }
        }

        // Spawn obstacles when no active un-cleared gate is right ahead
        if (!sim.gate || sim.gate.cleared) {
          sim.spawnTimer -= dt;
          if (sim.spawnTimer <= 0) {
            const shouldSpawnGate =
              sim.dodgedSinceGate >= PHYSICS_CONFIG.gateIntervalObstacles && !sim.gate;

            if (shouldSpawnGate) {
              sim.gate = {
                id: sim.nextEntityId++,
                x: sim.width + 90,
                width: 34,
                triggered: false,
                cleared: false,
              };
              sim.spawnTimer = 2.1;
            } else {
              const kind = chooseEnemyKindForPhase(activePhase);
              const enemy = createNonOverlappingEnemy(
                sim.nextEntityId++,
                kind,
                sim.width,
                sim.height,
                sim.enemies
              );
              sim.enemies.push(enemy);
              sim.spawnTimer = activePhase.spawnIntervalSec;
            }
          }
        }

        // Step enemies and check scoring & collisions
        sim.enemies = stepEnemies(
          sim.enemies,
          activePhase.scrollSpeed,
          dt,
          sim.elapsedSec,
          sim.height
        );

        let scoredThisFrame = false;
        let hitEnemy: EnemyEntity | null = null;
        for (const enemy of sim.enemies) {
          if (!enemy.scored && enemy.x + enemy.width * 0.35 < sim.player.x) {
            enemy.scored = true;
            sim.score += 1;
            sim.dodgedSinceGate += 1;
            scoredThisFrame = true;
          }
          if (checkPlayerEnemyCollision(sim.player, enemy)) {
            hitEnemy = enemy;
            break;
          }
        }

        if (scoredThisFrame) {
          gameAudio.playScore();
          const newScore = sim.score;
          setScore(newScore);
          const nextPhase = getDifficultyPhase(newScore);
          setPhaseInfo((prev) =>
            prev.level !== nextPhase.level ? nextPhase : prev
          );
          const prevBest = readHighScore(selectedUnitId);
          if (newScore > prevBest) {
            writeHighScore(selectedUnitId, newScore);
            setHighScore(newScore);
          }
        }

        if (hitEnemy) {
          triggerDeathSequence(`Kollision mit: ${getEnemyLabelDe(hitEnemy.kind)}`);
        } else if (checkPlayerOutOfBounds(sim.player, sim.height)) {
          triggerDeathSequence('Zu hoch oder zu tief aus dem Windkorridor gedriftet.');
        }
      } else if (sim.state === 'DYING') {
        sim.deathTimer = Math.max(0, sim.deathTimer - dt);
        sim.worldOffset += activePhase.scrollSpeed * 0.22 * dt;
        sim.enemies = stepEnemies(
          sim.enemies,
          activePhase.scrollSpeed * 0.25,
          dt,
          sim.elapsedSec,
          sim.height
        );
        const nextVy = Math.min(720, sim.player.vy + 980 * dt);
        sim.player = {
          ...sim.player,
          x: Math.max(36, sim.player.x - 52 * dt),
          y: Math.min(sim.height + sim.player.radius * 1.5, sim.player.y + nextVy * dt),
          vy: nextVy,
        };
        sim.deathSpin += 8.5 * dt;

        if (Math.random() < dt * 28) {
          emitParticleBurst(
            sim.player.x,
            sim.player.y,
            2,
            ['#ffffff', '#fde047', '#fda4af'],
            65
          );
        }

        if (sim.deathTimer <= 0) {
          finishRunAsGameOver(sim.deathReason || 'Hindernis berührt');
        }
      }

      // Render world
      ctx.save();
      ctx.scale(dpr, dpr);

      if (sim.shakeTimer > 0) {
        const mag = (sim.shakeTimer / 0.42) * 14;
        ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
      }

      drawScenery(
        ctx,
        sim.width,
        sim.height,
        activePhase.level,
        sim.worldOffset,
        sim.elapsedSec
      );

      // Draw DNA Knowledge Gate behind sprites
      if (sim.gate) {
        drawDnaGate(ctx, sim.gate, sim.height, sim.elapsedSec);
      }

      // Draw enemies with rhythmic floating & expressive cartoon animations
      const sprites = spritesRef.current;
      for (const enemy of sim.enemies) {
        ctx.save();
        ctx.translate(enemy.x, enemy.y);

        if (enemy.kind === 'virus') {
          const pulse = 1 + Math.sin(sim.elapsedSec * 3.0 + enemy.id) * 0.045;
          ctx.strokeStyle = 'rgba(134, 239, 172, 0.48)';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.arc(0, 0, enemy.width * 0.49 * pulse, 0, Math.PI * 2);
          ctx.stroke();
          ctx.rotate(Math.sin(sim.elapsedSec * 1.5 + enemy.id) * 0.08);
          ctx.scale(pulse, pulse);
        } else if (enemy.kind === 'flatBar') {
          // Subtle vertical travel track hints above/below moving capsule
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
          ctx.setLineDash([5, 6]);
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(0, -enemy.height * 0.95);
          ctx.lineTo(0, enemy.height * 0.95);
          ctx.stroke();
          ctx.setLineDash([]);
          const vTilt = Math.cos(sim.elapsedSec * enemy.oscFreq + enemy.oscPhase) * 0.055;
          ctx.rotate(vTilt);
        } else if (enemy.kind === 'bird') {
          // Sync calm rhythmic pitch & slight wingstroke squash/bob
          const beatPhase = ((sim.elapsedSec + enemy.wingPhaseOffset) % 1.24) / 1.24;
          const strokeAngle = Math.sin(beatPhase * Math.PI * 2) * 0.09;
          const strokeScaleY = 1 - Math.sin(beatPhase * Math.PI * 2) * 0.035;
          ctx.rotate(strokeAngle);
          ctx.scale(1, strokeScaleY);
        } else if (enemy.kind === 'gas') {
          const puff = 1 + Math.sin(sim.elapsedSec * 4.2 + enemy.id) * 0.05;
          ctx.scale(puff, 2 - puff);
          ctx.rotate(Math.sin(sim.elapsedSec * 2.2 + enemy.id) * 0.08);
        }

        let sprite = sprites?.birdWingsUp;
        if (enemy.kind === 'bird') {
          const down = isBirdWingsDown(sim.elapsedSec, enemy.wingPhaseOffset);
          sprite = down ? sprites?.birdWingsDown : sprites?.birdWingsUp;
        } else if (enemy.kind === 'virus') {
          sprite = sprites?.virusCloud;
        } else if (enemy.kind === 'flatBar') {
          sprite = sprites?.flatMover;
        } else if (enemy.kind === 'gas') {
          sprite = sprites?.gasCreature;
        }

        if (sprite) {
          ctx.drawImage(
            sprite.canvas,
            -enemy.width / 2,
            -enemy.height / 2,
            enemy.width,
            enemy.height
          );
        } else {
          ctx.fillStyle = '#0d9488';
          ctx.beginPath();
          ctx.ellipse(0, 0, enemy.hitboxRadiusX, enemy.hitboxRadiusY, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Draw particles
      for (const p of sim.particles) {
        if (!p.active) continue;
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Impact shockwave & comic starburst at crash point during DYING
      if (sim.state === 'DYING') {
        const deathProgress = 1 - sim.deathTimer / 0.85;
        ctx.save();
        ctx.translate(sim.deathImpactX, sim.deathImpactY);

        // Outer coral shockwave ring
        ctx.strokeStyle = `rgba(251, 113, 133, ${Math.max(0, 1 - deathProgress * 1.15)})`;
        ctx.lineWidth = Math.max(1.5, 6 * (1 - deathProgress));
        ctx.beginPath();
        ctx.arc(0, 0, sim.player.radius * (1.1 + deathProgress * 3.2), 0, Math.PI * 2);
        ctx.stroke();

        // Inner golden ring
        if (deathProgress < 0.72) {
          const innerP = deathProgress / 0.72;
          ctx.strokeStyle = `rgba(253, 224, 71, ${1 - innerP})`;
          ctx.lineWidth = 3.5 * (1 - innerP);
          ctx.beginPath();
          ctx.arc(0, 0, sim.player.radius * (0.8 + innerP * 2.1), 0, Math.PI * 2);
          ctx.stroke();
        }

        // Crisp 8-point starburst flash at initial hit
        if (deathProgress < 0.45) {
          const burstAlpha = 1 - deathProgress / 0.45;
          const rOuter = sim.player.radius * (1.5 + deathProgress * 1.6);
          const rInner = rOuter * 0.44;
          ctx.fillStyle = `rgba(254, 240, 138, ${burstAlpha * 0.9})`;
          ctx.beginPath();
          for (let i = 0; i < 16; i++) {
            const ang = (i * Math.PI) / 8 + deathProgress * 0.6;
            const r = i % 2 === 0 ? rOuter : rInner;
            if (i === 0) ctx.moveTo(Math.cos(ang) * r, Math.sin(ang) * r);
            else ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
          }
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // Draw player mascot with leaf umbrella (bold larger scale, smooth mascot float & crash tumble)
      const p = sim.player;
      const drawDim = Math.round(p.radius * 4.2);
      const bobY =
        sim.state === 'PLAYING'
          ? Math.sin(sim.elapsedSec * PHYSICS_CONFIG.floatFreqRad) *
            (PHYSICS_CONFIG.floatAmpPx + 1.5)
          : 0;

      ctx.save();
      ctx.translate(p.x, p.y + bobY);

      if (sim.state === 'DYING') {
        ctx.rotate(p.tiltRad - sim.deathSpin);
        const crashScale = 1 + Math.sin((0.85 - sim.deathTimer) * 18) * 0.08;
        ctx.scale(crashScale, 2 - crashScale);
      } else if (sim.state === 'GAME_OVER') {
        ctx.rotate(p.tiltRad - sim.deathSpin);
      } else {
        ctx.rotate(p.tiltRad);
      }

      const boost = p.flapBoostTimer > 0 ? p.flapBoostTimer / 0.24 : 0;
      const sx = 1 - boost * 0.08;
      const sy = 1 + boost * 0.1;
      ctx.scale(sx, sy);

      if (p.invulnTimer > 0 && sim.state === 'PLAYING') {
        ctx.strokeStyle = 'rgba(110, 231, 183, 0.85)';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(0, 0, p.radius * 1.48, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (sprites?.playerMascot) {
        const aspect = sprites.playerMascot.width / Math.max(1, sprites.playerMascot.height);
        const wDraw = drawDim * Math.min(1.22, Math.max(0.85, aspect));
        const hDraw = wDraw / aspect;
        ctx.drawImage(
          sprites.playerMascot.canvas,
          -wDraw / 2,
          -hDraw / 2,
          wDraw,
          hDraw
        );
      } else {
        ctx.fillStyle = '#10b981';
        ctx.beginPath();
        ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Warm coral hit-flash overlay at moment of collision
      if (sim.hitFlashTimer > 0) {
        ctx.fillStyle = `rgba(251, 113, 133, ${(sim.hitFlashTimer / 0.22) * 0.34})`;
        ctx.fillRect(0, 0, sim.width, sim.height);
      }

      ctx.restore();
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [open, selectedUnitId, openQuizGate, finishRunAsGameOver, triggerDeathSequence, emitParticleBurst]);

  useEffect(() => {
    if (!open) {
      notifyProgressUpdated();
    }
  }, [open]);

  if (!open) return null;

  const activeUnitLabel =
    selectedUnitId === 'all'
      ? 'Alle Einheiten'
      : playableUnits.find((u) => u.id === selectedUnitId)?.shortLabel || 'Anatomie';

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-[70] bg-[#041b2d] select-none overflow-hidden flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label="3BT1 Bio-Flug Lernspiel"
    >
      {/* Loading Interface: Landscape Laptop (user artwork) + Mobile Portrait companion */}
      {screenState === 'LOADING' && (
        <div
          className="absolute inset-0 z-30 flex items-center justify-center bg-gradient-to-b from-[#008db8] via-[#0099a8] to-[#007a8c]"
          data-testid="game-loading-screen"
        >
          {/* Desktop / Landscape Loading Screen using the user's custom 4:3 Loading Artwork */}
          <div className="hidden md:flex items-center justify-center w-full h-full p-4">
            <div className="relative aspect-[4/3] w-full max-w-[min(92vw,calc(92vh*1.333))] rounded-2xl overflow-hidden shadow-2xl border-2 border-cyan-200/30">
              <img
                src={GAME_ART_ASSETS.loadingLandscape}
                alt="Bio-Flug Spiel lädt"
                className="w-full h-full object-cover"
              />
              {/* Animated Green Bar aligned directly inside the artwork's bottom capsule frame */}
              <div
                aria-label={`Ladefortschritt ${loadProgress}%`}
                className="absolute rounded-full overflow-hidden"
                style={{
                  left: '28.5%',
                  width: '43.1%',
                  bottom: '6.3%',
                  height: '6.2%',
                }}
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#16a34a] via-[#4ade80] to-[#34d399] transition-[width] duration-200 shadow-[0_0_16px_rgba(74,222,128,0.85)]"
                  style={{ width: `${Math.max(8, loadProgress)}%` }}
                />
              </div>
              <div className="absolute right-4 bottom-3 text-xs font-mono font-bold text-white/90 bg-[#0b2545]/75 px-2.5 py-1 rounded-lg tabular-nums">
                {loadProgress}%
              </div>
            </div>
          </div>

          {/* Mobile Portrait Loading Screen using the custom vertical Loading Artwork */}
          <div className="flex md:hidden items-center justify-center w-full h-full p-4 bg-gradient-to-b from-[#0099c4] via-[#009aa6] to-[#007a8c]">
            <div className="relative aspect-[9/16] h-full max-h-[92vh] max-w-[92vw] rounded-3xl overflow-hidden shadow-2xl border-2 border-cyan-200/35">
              <img
                src={GAME_ART_ASSETS.loadingPortrait}
                alt="Bio-Flug Spiel lädt"
                className="w-full h-full object-cover"
              />
              <div
                aria-label={`Ladefortschritt ${loadProgress}%`}
                className="absolute rounded-full overflow-hidden"
                style={{
                  left: '8.8%',
                  width: '82.4%',
                  bottom: '8.1%',
                  height: '4.4%',
                }}
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#16a34a] via-[#4ade80] to-[#34d399] transition-[width] duration-100 shadow-[0_0_16px_rgba(74,222,128,0.85)]"
                  style={{ width: `${Math.max(8, loadProgress)}%` }}
                />
              </div>
              <div className="absolute right-3 bottom-2 text-[11px] font-mono font-bold text-white/95 bg-[#0b2545]/75 px-2 py-0.5 rounded-lg tabular-nums">
                {loadProgress}%
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Full-Bleed Canvas Stage */}
      <div
        ref={stageRef}
        className="relative flex-1 w-full h-full touch-none"
        onPointerDown={(e) => {
          if (simRef.current.state === 'PLAYING') {
            e.preventDefault();
            triggerFlap();
          }
        }}
      >
        <canvas
          ref={canvasRef}
          tabIndex={0}
          data-testid="biofly-canvas"
          aria-label="Bio-Flug Spielfeld — tippen oder Leertaste drücken zum Aufsteigen"
          className="block w-full h-full outline-none cursor-pointer touch-none"
        />

        {/* World-Matched Compact Corner HUD (pointer-events-none wrapper, no backdrop-blur) */}
        {screenState !== 'LOADING' && (
          <div className="pointer-events-none absolute inset-x-0 top-0 z-10 p-3 sm:p-4 flex items-start justify-between gap-2">
            {/* Top-Left Score & Phase Readout */}
            <div className="pointer-events-auto flex items-center gap-2 sm:gap-3">
              <div
                className="rounded-2xl px-3.5 py-2 text-white border border-emerald-300/35 shadow-lg"
                style={{ backgroundColor: 'rgba(11, 37, 69, 0.88)' }}
              >
                <div className="flex items-baseline gap-3">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                      Punkte
                    </div>
                    <div
                      data-testid="hud-score"
                      className="font-display text-xl sm:text-2xl font-extrabold tabular-nums leading-none"
                    >
                      {score}
                    </div>
                  </div>
                  <div className="border-l border-white/15 pl-3">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                      Tore
                    </div>
                    <div
                      data-testid="hud-gates"
                      className="font-display text-lg sm:text-xl font-bold tabular-nums leading-none"
                    >
                      {gatesCleared}
                    </div>
                  </div>
                  <div className="hidden sm:block border-l border-white/15 pl-3">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                      Rekord
                    </div>
                    <div
                      data-testid="hud-highscore"
                      className="font-display text-lg sm:text-xl font-bold tabular-nums leading-none"
                    >
                      {highScore}
                    </div>
                  </div>
                </div>
              </div>

              <div
                className="hidden md:flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-emerald-100 border border-emerald-400/30 shadow-md"
                style={{ backgroundColor: 'rgba(13, 148, 136, 0.88)' }}
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-200 shrink-0" />
                <span className="whitespace-nowrap">{phaseInfo.title}</span>
              </div>
            </div>

            {/* Top-Right Compact Utility Controls */}
            <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
              <span
                className="hidden sm:inline-flex items-center px-3 py-2 rounded-xl text-xs font-bold text-white border border-white/20 shadow-md whitespace-nowrap"
                style={{ backgroundColor: 'rgba(11, 37, 69, 0.86)' }}
              >
                {activeUnitLabel}
              </span>

              {(screenState === 'PLAYING' || screenState === 'PAUSED') && (
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    handleTogglePause();
                  }}
                  aria-label={screenState === 'PAUSED' ? 'Fortsetzen' : 'Pausieren'}
                  title="Pause (P)"
                  className="w-11 h-11 rounded-xl border border-white/25 text-white flex items-center justify-center cursor-pointer shadow-md transition-colors hover:bg-white/15"
                  style={{ backgroundColor: 'rgba(11, 37, 69, 0.88)' }}
                >
                  {screenState === 'PAUSED' ? (
                    <Play className="w-4 h-4" />
                  ) : (
                    <Pause className="w-4 h-4" />
                  )}
                </button>
              )}

              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  handleToggleMute();
                }}
                aria-label={muted ? 'Ton einschalten' : 'Ton ausschalten'}
                title="Ton (M)"
                className="w-11 h-11 rounded-xl border border-white/25 text-white flex items-center justify-center cursor-pointer shadow-md transition-colors hover:bg-white/15"
                style={{ backgroundColor: 'rgba(11, 37, 69, 0.88)' }}
              >
                {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>

              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  void toggleFullscreen();
                }}
                aria-label={isFullscreen ? 'Vollbild verlassen' : 'Vollbild aktivieren'}
                title="Vollbild (F)"
                className="w-11 h-11 rounded-xl border border-white/25 text-white flex items-center justify-center cursor-pointer shadow-md transition-colors hover:bg-white/15"
                style={{ backgroundColor: 'rgba(11, 37, 69, 0.88)' }}
              >
                {isFullscreen ? (
                  <Minimize2 className="w-4 h-4" />
                ) : (
                  <Maximize2 className="w-4 h-4" />
                )}
              </button>

              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  if (document.fullscreenElement) {
                    void document.exitFullscreen().catch(() => {});
                  }
                  onClose();
                }}
                aria-label="Spiel schließen"
                title="Schließen (Esc)"
                className="w-11 h-11 rounded-xl border border-rose-300/40 text-white flex items-center justify-center cursor-pointer shadow-md transition-colors hover:bg-rose-600/90"
                style={{ backgroundColor: 'rgba(11, 37, 69, 0.88)' }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* READY / Title Screen Modal */}
        {screenState === 'READY' && (
          <div className="absolute inset-0 z-20 flex items-center justify-center p-4 pointer-events-none">
            <div
              className="pointer-events-auto w-full max-w-lg rounded-3xl p-5 sm:p-7 shadow-2xl border-2 border-[#0d9488]/35 text-[#0b2545]"
              style={{ backgroundColor: 'rgba(255, 255, 255, 0.96)' }}
            >
              <div className="flex items-center gap-3.5 mb-4">
                <img
                  src={GAME_ART_ASSETS.iconSquare}
                  alt="3BT1 Bio-Flug Logo"
                  className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl object-cover border-2 border-[#0d9488]/30 shrink-0 shadow-sm"
                />
                <div className="min-w-0">
                  <h2 className="font-display text-2xl sm:text-3xl font-extrabold leading-tight">
                    3BT1 Bio-Flug
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                    Weiche Vögeln, Viren &amp; Gaswolken aus und meistere jeden Wissens-Strang!
                  </p>
                </div>
              </div>

              {/* Subunit Question Selector */}
              <div className="mb-5">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Thema für Wissens-Stränge wählen
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {playableUnits.map((unit) => {
                    const active = selectedUnitId === unit.id;
                    return (
                      <button
                        key={unit.id}
                        type="button"
                        onClick={() => setSelectedUnitId(unit.id)}
                        className={`px-3 py-2.5 min-h-[44px] rounded-xl border text-xs font-bold text-left transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#0b2545] text-white border-[#0b2545]'
                            : 'bg-slate-50 text-[#0b2545] border-slate-200 hover:border-[#0d9488]'
                        }`}
                      >
                        <div className="truncate">{unit.shortLabel}</div>
                        <div className={`text-[11px] font-normal ${active ? 'text-emerald-200' : 'text-slate-500'}`}>
                          {unit.questionCount}+ Fragen
                        </div>
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => setSelectedUnitId('all')}
                    className={`px-3 py-2.5 min-h-[44px] rounded-xl border text-xs font-bold text-left transition-colors cursor-pointer ${
                      selectedUnitId === 'all'
                        ? 'bg-[#0b2545] text-white border-[#0b2545]'
                        : 'bg-slate-50 text-[#0b2545] border-slate-200 hover:border-[#0d9488]'
                    }`}
                  >
                    <div className="truncate">Alle Einheiten</div>
                    <div className={`text-[11px] font-normal ${selectedUnitId === 'all' ? 'text-emerald-200' : 'text-slate-500'}`}>
                      Gemischter Pool
                    </div>
                  </button>
                </div>
              </div>

              <button
                type="button"
                data-start="true"
                onClick={startRun}
                className="w-full min-h-[52px] rounded-2xl bg-[#0d9488] hover:bg-[#0f766e] text-white font-display text-base sm:text-lg font-extrabold flex items-center justify-center gap-2 cursor-pointer shadow-lg transition-colors"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>Flug starten</span>
              </button>

              <p className="mt-3.5 text-center text-[11px] sm:text-xs font-medium text-slate-500">
                Klick / Tippen / Leertaste = Steigen · P = Pause · F = Vollbild
              </p>
            </div>
          </div>
        )}

        {/* PAUSED Modal */}
        {screenState === 'PAUSED' && (
          <div
            className="absolute inset-0 z-20 flex items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(4, 27, 45, 0.55)' }}
          >
            <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl border border-slate-200 text-[#0b2545] text-center space-y-4">
              <h3 className="font-display text-2xl font-extrabold">Pause</h3>
              <p className="text-sm text-slate-600 tabular-nums">
                Aktueller Stand: <span className="font-bold text-[#0b2545]">{score} Punkte</span> ·{' '}
                <span className="font-bold text-[#0d9488]">{gatesCleared} Tore</span>
              </p>
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={handleTogglePause}
                  className="w-full min-h-[48px] rounded-xl bg-[#0d9488] hover:bg-[#0f766e] text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Weiter fliegen</span>
                </button>
                <button
                  type="button"
                  onClick={startRun}
                  className="w-full min-h-[48px] rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[#0b2545] font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Neu starten</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* DNA WISSENS-STRANG QUIZ GATE Modal (Frosted Crystal Glass — live game stays visible behind) */}
        {screenState === 'QUIZ_GATE' && activeQuestion && (
          <div
            className="absolute inset-0 z-20 flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
            style={{ backgroundColor: 'rgba(4, 27, 45, 0.20)' }}
          >
            <div
              key={activeQuestion.id}
              data-testid="quiz-gate-modal"
              className="animate-quiz-glass relative w-full max-w-xl rounded-3xl p-5 sm:p-7 text-[#071d38] my-auto backdrop-blur-xl overflow-hidden"
              style={{
                background:
                  'linear-gradient(155deg, rgba(255, 255, 255, 0.72) 0%, rgba(236, 253, 245, 0.56) 100%)',
                border: '1.5px solid rgba(255, 255, 255, 0.78)',
                boxShadow:
                  '0 22px 54px rgba(4, 27, 45, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.85)',
              }}
            >
              {/* Soft specular top edge highlight */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-white/45 to-transparent"
              />

              <div className="relative flex items-center justify-between gap-2 mb-3 pb-2.5 border-b border-white/45">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0f5c4d]">
                  <Sparkles className="w-3.5 h-3.5 text-[#0d9488]" />
                  Wissens-Strang · {activeQuestion.unitLabel}
                </span>
                <span className="text-xs font-mono font-bold text-[#0b2545]/75 tabular-nums">
                  Tor #{gatesCleared + 1}
                </span>
              </div>

              <h3 className="relative font-display text-lg sm:text-xl font-extrabold text-[#071d38] leading-snug mb-4 drop-shadow-[0_1px_0_rgba(255,255,255,0.65)]">
                {activeQuestion.prompt}
              </h3>

              <div className="relative space-y-2.5">
                {activeQuestion.options.map((opt, idx) => {
                  const isChosen = selectedAnswerIdx === idx;
                  const isRight = idx === activeQuestion.correctIndex;
                  const revealed = selectedAnswerIdx !== null;

                  let styleClass =
                    'bg-white/55 hover:bg-white/80 border-white/75 text-[#071d38] hover:border-emerald-400/80 shadow-sm hover:-translate-y-0.5';
                  let feedbackAnim = '';
                  if (revealed) {
                    if (isRight) {
                      styleClass =
                        'bg-emerald-400/32 border-emerald-600/80 text-emerald-950 font-bold shadow-[0_4px_18px_rgba(16,185,129,0.28)]';
                      feedbackAnim = 'animate-quiz-correct';
                    } else if (isChosen) {
                      styleClass =
                        'bg-rose-400/32 border-rose-500/85 text-rose-950 font-semibold';
                      feedbackAnim = 'animate-quiz-wrong';
                    } else {
                      styleClass =
                        'bg-white/30 border-white/45 text-[#0b2545]/55';
                    }
                  }

                  return (
                    <button
                      key={`${activeQuestion.id}-opt-${idx}`}
                      type="button"
                      disabled={revealed}
                      onClick={() => handleSelectQuizAnswer(idx)}
                      style={{
                        animationDelay: revealed ? '0ms' : `${65 + idx * 55}ms`,
                      }}
                      className={`animate-quiz-option relative overflow-hidden w-full min-h-[48px] px-4 py-3 rounded-xl border text-left text-xs sm:text-sm flex items-center justify-between gap-3 backdrop-blur-md transition-[background-color,border-color,transform,box-shadow] duration-200 ${
                        revealed ? 'cursor-default' : 'cursor-pointer'
                      } ${styleClass} ${feedbackAnim}`}
                    >
                      {revealed && isRight && (
                        <span
                          aria-hidden="true"
                          className="animate-card-shimmer pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/55 to-transparent"
                        />
                      )}
                      <span className="relative flex items-center gap-2.5 min-w-0">
                        <span className="w-6 h-6 rounded-lg bg-white/80 border border-white/90 flex items-center justify-center font-mono text-xs font-bold shrink-0 shadow-xs">
                          {idx + 1}
                        </span>
                        <span className="leading-snug">{opt}</span>
                      </span>
                      {revealed && isRight && (
                        <CheckCircle2 className="relative w-5 h-5 text-emerald-700 shrink-0" />
                      )}
                      {revealed && isChosen && !isRight && (
                        <XCircle className="relative w-5 h-5 text-rose-700 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedAnswerIdx !== null && (
                <div className="animate-quiz-reveal relative mt-4 space-y-3">
                  <div
                    className={`rounded-xl p-3 text-xs sm:text-sm leading-relaxed border backdrop-blur-md ${
                      selectedAnswerIdx === activeQuestion.correctIndex
                        ? 'bg-emerald-50/78 border-emerald-400/70 text-emerald-950'
                        : 'bg-rose-50/82 border-rose-400/70 text-rose-950'
                    }`}
                  >
                    <span className="font-bold block mb-0.5">
                      {selectedAnswerIdx === activeQuestion.correctIndex
                        ? 'Richtig gelöst! +2 Punkte & Schutzschild'
                        : 'Leider falsch — der Strang blockiert deinen Weiterflug!'}
                    </span>
                    {activeQuestion.explanation}
                  </div>

                  {selectedAnswerIdx === activeQuestion.correctIndex ? (
                    <button
                      type="button"
                      onClick={handleContinueAfterCorrectGate}
                      className="w-full min-h-[48px] rounded-xl bg-[#0d9488] hover:bg-[#0f766e] text-white font-display font-bold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer shadow-lg transition-transform active:scale-[0.98]"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      <span>Weiter fliegen</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        finishRunAsGameOver('Falsche Antwort am DNA-Wissensstrang.')
                      }
                      className="w-full min-h-[48px] rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-display font-bold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer shadow-lg transition-transform active:scale-[0.98]"
                    >
                      <span>Zur Auswertung</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* GAME OVER Modal */}
        {screenState === 'GAME_OVER' && (
          <div
            className="absolute inset-0 z-20 flex items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(4, 27, 45, 0.42)' }}
          >
            <div
              data-testid="game-over-modal"
              className="animate-quiz-glass w-full max-w-md rounded-3xl bg-white/88 backdrop-blur-xl p-6 sm:p-7 shadow-2xl border border-white/75 text-[#0b2545]"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 shrink-0">
                  <Trophy className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-display text-2xl font-extrabold leading-tight">
                    Flug beendet!
                  </h3>
                  <p className="text-xs sm:text-sm text-rose-600 font-semibold mt-0.5">
                    {defeatReason || 'Hindernis berührt'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5 my-5">
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3 text-center">
                  <div className="text-[11px] font-bold uppercase text-slate-500">Punkte</div>
                  <div className="font-display text-2xl font-extrabold tabular-nums text-[#0b2545]">
                    {score}
                  </div>
                </div>
                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3 text-center">
                  <div className="text-[11px] font-bold uppercase text-emerald-700">Tore</div>
                  <div className="font-display text-2xl font-extrabold tabular-nums text-[#0f766e]">
                    {gatesCleared}
                  </div>
                </div>
                <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3 text-center">
                  <div className="text-[11px] font-bold uppercase text-amber-700">Rekord</div>
                  <div className="font-display text-2xl font-extrabold tabular-nums text-amber-700">
                    {highScore}
                  </div>
                </div>
              </div>

              <div className="mb-4">
                <label
                  htmlFor="gameover-unit-select"
                  className="block text-xs font-bold text-slate-500 mb-1.5"
                >
                  Lerneinheit für den nächsten Flug
                </label>
                <select
                  id="gameover-unit-select"
                  value={selectedUnitId}
                  onChange={(e) => setSelectedUnitId(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm font-semibold text-[#0b2545]"
                >
                  {playableUnits.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.label}
                    </option>
                  ))}
                  <option value="all">Alle Einheiten (Gemischt)</option>
                </select>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  data-start="true"
                  onClick={startRun}
                  className="flex-1 min-h-[50px] rounded-xl bg-[#0d9488] hover:bg-[#0f766e] text-white font-display font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer shadow-md"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Nochmal fliegen</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[50px] px-5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-sm cursor-pointer"
                >
                  Zurück
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
