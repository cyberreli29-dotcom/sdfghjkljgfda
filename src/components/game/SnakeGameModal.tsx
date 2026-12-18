import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  FlaskConical,
  Pause,
  Play,
  RotateCcw,
  Trophy,
  Volume2,
  VolumeX,
  X,
  XCircle,
} from 'lucide-react';
import type { TestItem } from '../../types';
import { gameAudio } from '../../game/gameAudio';
import type { GameQuestion, GameScreenState } from '../../game/gameTypes';
import {
  buildSnakeQuizPool,
  createInitialSnakeState,
  DIR_VECTORS,
  directionToRotationRad,
  enqueueSnakeDirection,
  getSnakeTickIntervalMs,
  resolveSegmentPose,
  shouldOpenMouthTowardFood,
  SNAKE_DEFAULT_CONFIG,
  stepSnakeTick,
  type GridPoint,
  type SnakeDirection,
  type SnakeState,
} from '../../game/snakeEngine';
import {
  preloadSnakeSprites,
  SNAKE_ART_ASSETS,
  type LoadedSnakeSprites,
  type SnakeSpriteAsset,
} from '../../game/snakeSprites';

interface SnakeGameModalProps {
  open: boolean;
  tests: TestItem[];
  autoStart?: boolean;
  onClose: () => void;
}

interface PooledBubbleParticle {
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

const SNAKE_HIGHSCORE_KEY = '3bt1_snake_highscore_v1';
const BUBBLE_POOL_SIZE = 48;

function readSnakeHighScore(): number {
  try {
    const raw = localStorage.getItem(SNAKE_HIGHSCORE_KEY);
    const val = raw ? Number(raw) : 0;
    return Number.isFinite(val) && val > 0 ? Math.floor(val) : 0;
  } catch {
    return 0;
  }
}

function writeSnakeHighScore(score: number): void {
  try {
    localStorage.setItem(SNAKE_HIGHSCORE_KEY, String(Math.floor(score)));
  } catch {
    // ignore storage errors
  }
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpAngle(a: number, b: number, t: number): number {
  let diff = b - a;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}

function createBubblePool(): PooledBubbleParticle[] {
  return Array.from({ length: BUBBLE_POOL_SIZE }, () => ({
    active: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    life: 0,
    maxLife: 0.5,
    size: 4,
    color: '#c084fc',
  }));
}

export function SnakeGameModal({
  open,
  tests,
  autoStart = false,
  onClose,
}: SnakeGameModalProps) {
  const [screenState, setScreenState] = useState<
    Exclude<GameScreenState, 'DYING'> | 'PAUSED'
  >('LOADING');
  const [flasksEaten, setFlasksEaten] = useState(0);
  const [snakeLength, setSnakeLength] = useState(3);
  const [highScore, setHighScore] = useState(() => readSnakeHighScore());
  const [mouthOpen, setMouthOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const [deathReason, setDeathReason] = useState<'wall' | 'self' | null>(null);
  const [quizCorrectCount, setQuizCorrectCount] = useState(0);
  const [activeQuestion, setActiveQuestion] = useState<GameQuestion | null>(null);
  const [selectedAnswerIdx, setSelectedAnswerIdx] = useState<number | null>(null);
  const [resumeGraceSec, setResumeGraceSec] = useState(0);
  const [cleanPreviewUrls, setCleanPreviewUrls] = useState<{ head: string; flask: string } | null>(null);
  const [hudGridMeta, setHudGridMeta] = useState<{
    head: string;
    food: string;
    dir: SnakeDirection;
    segments: string;
  }>(() => {
    const init = createInitialSnakeState(SNAKE_DEFAULT_CONFIG);
    return {
      head: `${init.segments[0].x},${init.segments[0].y}`,
      food: `${init.food.x},${init.food.y}`,
      dir: init.dir,
      segments: init.segments.map((s) => `${s.x},${s.y}`).join(';'),
    };
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const spritesRef = useRef<LoadedSnakeSprites | null>(null);
  const simRef = useRef<SnakeState>(createInitialSnakeState(SNAKE_DEFAULT_CONFIG));
  const screenRef = useRef<Exclude<GameScreenState, 'DYING'> | 'PAUSED'>('LOADING');
  const tickAccumMsRef = useRef(0);
  const mouthAnimRef = useRef(0);
  const prevMouthFlagRef = useRef(false);
  const graceTimerRef = useRef(0);
  const particlesRef = useRef<PooledBubbleParticle[]>(createBubblePool());
  const particleCursorRef = useRef(0);
  const quizCursorRef = useRef(0);
  const questionPoolRef = useRef<GameQuestion[]>([]);
  const highScoreRef = useRef(highScore);

  useEffect(() => {
    highScoreRef.current = highScore;
  }, [highScore]);

  useEffect(() => {
    screenRef.current = screenState;
  }, [screenState]);

  const quizPool = useMemo(() => buildSnakeQuizPool(tests), [tests]);
  useEffect(() => {
    questionPoolRef.current = quizPool;
    quizCursorRef.current = 0;
  }, [quizPool]);

  // Sync body state attribute for accessibility & verification
  useEffect(() => {
    if (!open) {
      delete document.body.dataset.state;
      return;
    }
    if (screenState === 'READY') {
      document.body.dataset.state = 'title';
    } else if (screenState === 'PLAYING') {
      document.body.dataset.state = 'playing';
    } else if (screenState === 'PAUSED' || screenState === 'QUIZ_GATE') {
      document.body.dataset.state = 'paused';
    } else if (screenState === 'GAME_OVER') {
      document.body.dataset.state = 'gameover';
    } else {
      document.body.dataset.state = 'loading';
    }
    return () => {
      delete document.body.dataset.state;
    };
  }, [open, screenState]);

  const spawnFlaskBurst = useCallback((cell: GridPoint, cellPx: number) => {
    const cx = (cell.x + 0.5) * cellPx;
    const cy = (cell.y + 0.5) * cellPx;
    const colors = ['#c084fc', '#a855f7', '#e879f9', '#6ee7b7', '#fde047'];
    const pool = particlesRef.current;

    for (let i = 0; i < 16; i++) {
      const p = pool[particleCursorRef.current % pool.length];
      particleCursorRef.current += 1;
      const angle = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.35;
      const speed = cellPx * (1.2 + Math.random() * 2.1);
      p.active = true;
      p.x = cx;
      p.y = cy;
      p.vx = Math.cos(angle) * speed;
      p.vy = Math.sin(angle) * speed - cellPx * 0.4;
      p.life = 0;
      p.maxLife = 0.36 + Math.random() * 0.24;
      p.size = Math.max(3, cellPx * (0.07 + Math.random() * 0.08));
      p.color = colors[i % colors.length];
    }
  }, []);

  const resetAndStartGame = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    const fresh = createInitialSnakeState(SNAKE_DEFAULT_CONFIG);
    simRef.current = fresh;
    tickAccumMsRef.current = 0;
    mouthAnimRef.current = 0;
    prevMouthFlagRef.current = false;
    graceTimerRef.current = 0;
    for (const p of particlesRef.current) p.active = false;
    setFlasksEaten(0);
    setSnakeLength(fresh.segments.length);
    setMouthOpen(false);
    setDeathReason(null);
    setQuizCorrectCount(0);
    setActiveQuestion(null);
    setSelectedAnswerIdx(null);
    setResumeGraceSec(0);
    setHudGridMeta({
      head: `${fresh.segments[0].x},${fresh.segments[0].y}`,
      food: `${fresh.food.x},${fresh.food.y}`,
      dir: fresh.dir,
      segments: fresh.segments.map((s) => `${s.x},${s.y}`).join(';'),
    });
    setScreenState('PLAYING');
    screenRef.current = 'PLAYING';
  }, []);

  // Load sprites on open
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setScreenState('LOADING');
    void preloadSnakeSprites().then((loaded) => {
      if (cancelled) return;
      spritesRef.current = loaded;
      try {
        setCleanPreviewUrls({
          head: loaded.headClosed.canvas.toDataURL('image/png'),
          flask: loaded.flask.canvas.toDataURL('image/png'),
        });
      } catch {
        // ignore dataURL security edge cases
      }
      if (autoStart) {
        resetAndStartGame();
      } else {
        const fresh = createInitialSnakeState(SNAKE_DEFAULT_CONFIG);
        simRef.current = fresh;
        setFlasksEaten(0);
        setSnakeLength(fresh.segments.length);
        setMouthOpen(false);
        setHudGridMeta({
          head: `${fresh.segments[0].x},${fresh.segments[0].y}`,
          food: `${fresh.food.x},${fresh.food.y}`,
          dir: fresh.dir,
          segments: fresh.segments.map((s) => `${s.x},${s.y}`).join(';'),
        });
        setScreenState('READY');
      }
    });
    return () => {
      cancelled = true;
    };
  }, [open, autoStart, resetAndStartGame]);

  // Trigger quiz modal after 5 eaten flasks
  const openNextQuizQuestion = useCallback(() => {
    const pool = questionPoolRef.current;
    if (pool.length === 0) {
      // If no questions exist for some reason, keep playing gracefully
      return;
    }
    const q = pool[quizCursorRef.current % pool.length];
    quizCursorRef.current += 1;
    setActiveQuestion(q);
    setSelectedAnswerIdx(null);
    setScreenState('QUIZ_GATE');
    screenRef.current = 'QUIZ_GATE';
    gameAudio.playScore();
  }, []);

  const handleSelectQuizAnswer = useCallback(
    (idx: number) => {
      if (!activeQuestion || selectedAnswerIdx !== null) return;
      setSelectedAnswerIdx(idx);
      const isRight = idx === activeQuestion.correctIndex;
      if (isRight) {
        setQuizCorrectCount((c) => c + 1);
        gameAudio.playGateCorrect();
      } else {
        gameAudio.playGameOver();
      }
    },
    [activeQuestion, selectedAnswerIdx]
  );

  const handleContinueAfterQuiz = useCallback(() => {
    if (selectedAnswerIdx === null) return;
    setActiveQuestion(null);
    setSelectedAnswerIdx(null);
    // Give 0.65s lead-in grace before next movement tick so player can refocus on PC
    graceTimerRef.current = 0.65;
    tickAccumMsRef.current = 0;
    setResumeGraceSec(1);
    setScreenState('PLAYING');
    screenRef.current = 'PLAYING';
  }, [selectedAnswerIdx]);

  const toggleMute = useCallback((e?: React.MouseEvent<HTMLButtonElement>) => {
    e?.currentTarget.blur();
    setMuted((prev) => {
      const next = !prev;
      gameAudio.muted = next;
      return next;
    });
  }, []);

  const togglePause = useCallback((e?: React.MouseEvent<HTMLButtonElement>) => {
    e?.currentTarget.blur();
    if (screenRef.current === 'PLAYING') {
      setScreenState('PAUSED');
      screenRef.current = 'PAUSED';
    } else if (screenRef.current === 'PAUSED') {
      setScreenState('PLAYING');
      screenRef.current = 'PLAYING';
    }
  }, []);

  // Desktop keyboard controls: W / A / S / D + Arrow keys + Enter/Space/P/R/M/Esc
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();

      if (key === 'm') {
        e.preventDefault();
        toggleMute();
        return;
      }

      if (screenRef.current === 'READY' || screenRef.current === 'GAME_OVER') {
        if (key === 'enter' || key === ' ' || key === 'r') {
          e.preventDefault();
          resetAndStartGame();
          return;
        }
        if (key === 'escape') {
          e.preventDefault();
          onClose();
        }
        return;
      }

      if (screenRef.current === 'QUIZ_GATE') {
        if (['1', '2', '3', '4'].includes(key) && selectedAnswerIdx === null) {
          e.preventDefault();
          handleSelectQuizAnswer(Number(key) - 1);
          return;
        }
        if ((key === 'enter' || key === ' ') && selectedAnswerIdx !== null) {
          e.preventDefault();
          handleContinueAfterQuiz();
        }
        return;
      }

      if (key === 'p' || key === 'escape') {
        e.preventDefault();
        togglePause();
        return;
      }

      if (key === 'r') {
        e.preventDefault();
        resetAndStartGame();
        return;
      }

      if (screenRef.current !== 'PLAYING') return;

      let mappedDir: SnakeDirection | null = null;
      if (key === 'w' || key === 'arrowup') mappedDir = 'UP';
      else if (key === 'a' || key === 'arrowleft') mappedDir = 'LEFT';
      else if (key === 's' || key === 'arrowdown') mappedDir = 'DOWN';
      else if (key === 'd' || key === 'arrowright') mappedDir = 'RIGHT';

      if (mappedDir) {
        e.preventDefault();
        if (e.repeat) return;
        simRef.current = enqueueSnakeDirection(simRef.current, mappedDir);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    open,
    onClose,
    resetAndStartGame,
    toggleMute,
    togglePause,
    selectedAnswerIdx,
    handleSelectQuizAnswer,
    handleContinueAfterQuiz,
  ]);

  // Helper to draw a rotated/clipped sprite smoothly aligned inside grid coordinates
  const drawBoardFrame = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      boardPxW: number,
      boardPxH: number,
      cellPx: number,
      state: SnakeState,
      tickProgress: number,
      timeSec: number,
      mouthWeight: number
    ) => {
      const sprites = spritesRef.current;
      if (!sprites) return;

      // 1. Subtle lab slate-botanical grid backdrop (clean checkerboard without clutter)
      ctx.clearRect(0, 0, boardPxW, boardPxH);
      for (let row = 0; row < state.rows; row++) {
        for (let col = 0; col < state.cols; col++) {
          const isEven = (row + col) % 2 === 0;
          ctx.fillStyle = isEven ? '#f0fdf7' : '#e6f7ef';
          ctx.fillRect(col * cellPx, row * cellPx, cellPx + 0.4, cellPx + 0.4);
        }
      }

      // Soft outer lab border inside canvas
      ctx.strokeStyle = 'rgba(13, 148, 136, 0.22)';
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, boardPxW - 2, boardPxH - 2);

      // 2. Erlenmeyer Flask Food with gentle bob + aura when snake mouth opens toward it
      const fx = (state.food.x + 0.5) * cellPx;
      const fy = (state.food.y + 0.5) * cellPx;
      const bob = Math.sin(timeSec * 3.8) * cellPx * 0.04;
      const flaskScale = 0.98 + mouthWeight * 0.09 + Math.sin(timeSec * 5.2) * 0.025;

      ctx.save();
      ctx.translate(fx, fy + bob);
      // Soft purple glow underneath Erlenmeyer flask
      const auraGrad = ctx.createRadialGradient(0, 0, cellPx * 0.1, 0, 0, cellPx * 0.52);
      auraGrad.addColorStop(
        0,
        mouthWeight > 0.1 ? 'rgba(192, 132, 252, 0.48)' : 'rgba(168, 85, 247, 0.24)'
      );
      auraGrad.addColorStop(1, 'rgba(168, 85, 247, 0)');
      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.arc(0, 0, cellPx * 0.52, 0, Math.PI * 2);
      ctx.fill();

      const fSize = cellPx * flaskScale;
      ctx.drawImage(sprites.flask.canvas, -fSize / 2, -fSize / 2, fSize, fSize);
      ctx.restore();

      // 3. Draw Snake smoothly from Tail -> Neck -> Head with sub-grid interpolation & seamless joint overlap
      const segs = state.segments;
      const prevSegs = state.prevSegments;
      const t = screenRef.current === 'PLAYING' ? tickProgress : 1;

      const drawTileSprite = (
        asset: SnakeSpriteAsset,
        gridX: number,
        gridY: number,
        rotRad: number,
        overlapScale = 1.022,
        crossScale = 1.0
      ) => {
        ctx.save();
        ctx.translate((gridX + 0.5) * cellPx, (gridY + 0.5) * cellPx);
        ctx.rotate(rotRad);
        const w = cellPx * overlapScale * crossScale;
        const h = cellPx * overlapScale;
        ctx.drawImage(asset.canvas, -w / 2, -h / 2, w, h);
        ctx.restore();
      };

      // Helper for swallow bulge when growing after eating an Erlenmeyer flask
      const getSwallowScale = (segIdx: number): number => {
        let boost = 0;
        for (const pulseIdx of state.swallowPulses) {
          const smoothPulsePos = pulseIdx + t;
          const dist = Math.abs(segIdx - smoothPulsePos);
          if (dist < 1.35) {
            boost = Math.max(boost, Math.cos((dist / 1.35) * (Math.PI / 2)) * 0.14);
          }
        }
        return 1 + boost;
      };

      // 3a. Tail segment + textured body tile bridging the cell the tail is advancing through
      if (segs.length >= 2) {
        const tailIdx = segs.length - 1;
        const tailCurr = segs[tailIdx];
        const prevTail = prevSegs[prevSegs.length - 1] ?? tailCurr;
        const tailPose = resolveSegmentPose(segs, tailIdx, state.dir);

        if (state.justGrew) {
          // Growth step: tail holds smoothly with a gentle plump settle
          const growthPlump = 1 + Math.sin(t * Math.PI) * 0.06;
          drawTileSprite(
            sprites.tail,
            tailCurr.x,
            tailCurr.y,
            tailPose.rotationRad,
            1.024,
            growthPlump
          );
        } else {
          // Draw the body segment at `tailCurr` (the cell `tail` is moving INTO, connecting toward `segs[tailIdx - 1]`),
          // clipped from the gliding tail joint forward so there is NEVER a blank gap between tail and segs[tailIdx - 1]!
          if (screenRef.current === 'PLAYING' && t < 0.999 && prevSegs.length >= 2) {
            const bridgePose = resolveSegmentPose(prevSegs, prevSegs.length - 2, state.dir);
            const bridgeAsset = bridgePose.kind === 'corner' ? sprites.corner : sprites.straight;
            const dx = tailCurr.x - prevTail.x;
            const dy = tailCurr.y - prevTail.y;

            ctx.save();
            ctx.beginPath();
            const pad = cellPx * 0.14;
            const overlap = cellPx * 0.05;
            if (dx > 0) {
              const joinX = (tailCurr.x + t) * cellPx - overlap;
              ctx.rect(joinX, tailCurr.y * cellPx - pad, (tailCurr.x + 1) * cellPx + pad - joinX, cellPx + pad * 2);
            } else if (dx < 0) {
              const joinX = (tailCurr.x + 1 - t) * cellPx + overlap;
              ctx.rect(tailCurr.x * cellPx - pad, tailCurr.y * cellPx - pad, joinX - (tailCurr.x * cellPx - pad), cellPx + pad * 2);
            } else if (dy > 0) {
              const joinY = (tailCurr.y + t) * cellPx - overlap;
              ctx.rect(tailCurr.x * cellPx - pad, joinY, cellPx + pad * 2, (tailCurr.y + 1) * cellPx + pad - joinY);
            } else if (dy < 0) {
              const joinY = (tailCurr.y + 1 - t) * cellPx + overlap;
              ctx.rect(tailCurr.x * cellPx - pad, tailCurr.y * cellPx - pad, cellPx + pad * 2, joinY - (tailCurr.y * cellPx - pad));
            } else {
              ctx.rect(tailCurr.x * cellPx - pad, tailCurr.y * cellPx - pad, cellPx + pad * 2, cellPx + pad * 2);
            }
            ctx.clip();
            drawTileSprite(bridgeAsset, tailCurr.x, tailCurr.y, bridgePose.rotationRad, 1.024, getSwallowScale(tailIdx));
            ctx.restore();
          }

          // Interpolate tail along grid step
          const tx = lerp(prevTail.x, tailCurr.x, t);
          const ty = lerp(prevTail.y, tailCurr.y, t);
          const prevTailPose = resolveSegmentPose(prevSegs, prevSegs.length - 1, state.dir);
          const rot = lerpAngle(prevTailPose.rotationRad, tailPose.rotationRad, t);
          drawTileSprite(sprites.tail, tx, ty, rot, 1.024, getSwallowScale(tailIdx));
        }
      }

      // 3b. Body & Corner segments (from tail-1 up to neck index 1)
      for (let i = segs.length - 2; i >= 1; i--) {
        const seg = segs[i];
        const pose = resolveSegmentPose(segs, i, state.dir);
        const asset = pose.kind === 'corner' ? sprites.corner : sprites.straight;
        const bulge = getSwallowScale(i);

        // If i === 1 is a straight neck right behind moving head, clip forward edge cleanly so it never pokes ahead of snout;
        // if i === 1 is a corner turn, draw the full corner beneath the head so the incoming arm is never sliced!
        if (i === 1 && pose.kind === 'straight' && screenRef.current === 'PLAYING' && t < 0.999) {
          const prevHead = prevSegs[0] ?? seg;
          const headCurr = segs[0];
          const dx = headCurr.x - prevHead.x;
          const dy = headCurr.y - prevHead.y;

          ctx.save();
          ctx.beginPath();
          const pad = cellPx * 0.14;
          const overlap = cellPx * 0.05;
          if (dx > 0) {
            const joinX = (seg.x + t) * cellPx + overlap;
            ctx.rect(seg.x * cellPx - pad, seg.y * cellPx - pad, joinX - (seg.x * cellPx - pad), cellPx + pad * 2);
          } else if (dx < 0) {
            const joinX = (seg.x + 1 - t) * cellPx - overlap;
            ctx.rect(joinX, seg.y * cellPx - pad, (seg.x + 1) * cellPx + pad - joinX, cellPx + pad * 2);
          } else if (dy > 0) {
            const joinY = (seg.y + t) * cellPx + overlap;
            ctx.rect(seg.x * cellPx - pad, seg.y * cellPx - pad, cellPx + pad * 2, joinY - (seg.y * cellPx - pad));
          } else if (dy < 0) {
            const joinY = (seg.y + 1 - t) * cellPx - overlap;
            ctx.rect(seg.x * cellPx - pad, joinY, cellPx + pad * 2, (seg.y + 1) * cellPx + pad - joinY);
          } else {
            ctx.rect(seg.x * cellPx - pad, seg.y * cellPx - pad, cellPx + pad * 2, cellPx + pad * 2);
          }
          ctx.clip();
          drawTileSprite(asset, seg.x, seg.y, pose.rotationRad, 1.024, bulge);
          ctx.restore();
        } else {
          drawTileSprite(asset, seg.x, seg.y, pose.rotationRad, 1.024, bulge);
        }
      }

      // 3c. Snake Head (glides smoothly from prevHead -> head; smooth mouth open crossfade when <= 3 cells straight ahead!)
      const headCurr = segs[0];
      const prevHead = prevSegs[0] ?? headCurr;
      const hx = lerp(prevHead.x, headCurr.x, t);
      const hy = lerp(prevHead.y, headCurr.y, t);
      const headRot = directionToRotationRad(state.dir);

      const drawHeadAsset = (asset: SnakeSpriteAsset, popScale: number) => {
        ctx.save();
        ctx.translate((hx + 0.5) * cellPx, (hy + 0.5) * cellPx);
        ctx.rotate(headRot);

        // Head tile has forward snout overhang (cellHeightRatio < 1)
        const baseScale = 1.025 + popScale;
        const w = cellPx * baseScale;
        const cellPartH = cellPx * baseScale;
        const totalH = cellPartH / asset.cellHeightRatio;
        // Anchor bottom of head canvas to bottom edge of the grid cell so neck aligns 1:1!
        ctx.drawImage(asset.canvas, -w / 2, cellPartH / 2 - totalH, w, totalH);
        ctx.restore();
      };

      // Swap cleanly without double-exposing closed forked tongue over the open snout
      if (mouthWeight < 0.2) {
        drawHeadAsset(sprites.headClosed, mouthWeight * 0.04);
      } else {
        const lungePop = Math.sin(mouthWeight * Math.PI) * 0.045 + mouthWeight * 0.035;
        drawHeadAsset(sprites.headOpen, lungePop);
      }

      // 4. Pooled purple Erlenmeyer bubble particles
      for (const p of particlesRef.current) {
        if (!p.active) continue;
        const alpha = Math.max(0, 1 - p.life / p.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.6 + alpha * 0.5), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    },
    []
  );

  // Main 60 FPS animation loop
  useEffect(() => {
    if (!open) return;

    let rafId = 0;
    let lastTs = performance.now();
    let elapsedSec = 0;

    const loop = (now: number) => {
      const rawDt = (now - lastTs) / 1000;
      lastTs = now;
      const dt = Math.min(Math.max(0, rawDt), 0.05);
      elapsedSec += dt;

      const canvas = canvasRef.current;
      const stage = stageRef.current;
      if (canvas && stage && spritesRef.current) {
        const rect = stage.getBoundingClientRect();
        const cols = SNAKE_DEFAULT_CONFIG.cols;
        const rows = SNAKE_DEFAULT_CONFIG.rows;

        // Compute crisp square cell size fitting nicely inside stage container
        const maxW = Math.max(320, rect.width - 8);
        const maxH = Math.max(240, rect.height - 8);
        const cellPx = Math.max(22, Math.floor(Math.min(maxW / cols, maxH / rows)));
        const boardW = cellPx * cols;
        const boardH = cellPx * rows;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const targetBufW = Math.round(boardW * dpr);
        const targetBufH = Math.round(boardH * dpr);
        if (canvas.width !== targetBufW || canvas.height !== targetBufH) {
          canvas.width = targetBufW;
          canvas.height = targetBufH;
        }
        if (canvas.style.width !== `${boardW}px` || canvas.style.height !== `${boardH}px`) {
          canvas.style.width = `${boardW}px`;
          canvas.style.height = `${boardH}px`;
        }

        const tickMs = getSnakeTickIntervalMs(simRef.current.flasksEaten);

        if (screenRef.current === 'PLAYING') {
          if (graceTimerRef.current > 0) {
            graceTimerRef.current = Math.max(0, graceTimerRef.current - dt);
            if (graceTimerRef.current === 0) {
              setResumeGraceSec(0);
            }
          } else {
            tickAccumMsRef.current += dt * 1000;
            while (tickAccumMsRef.current >= tickMs && screenRef.current === 'PLAYING') {
              tickAccumMsRef.current -= tickMs;
              const prevScore = simRef.current.flasksEaten;
              const stepRes = stepSnakeTick(simRef.current, SNAKE_DEFAULT_CONFIG);
              simRef.current = stepRes.state;

              if (stepRes.died) {
                gameAudio.playGameOver();
                setDeathReason(stepRes.state.deathReason);
                setScreenState('GAME_OVER');
                screenRef.current = 'GAME_OVER';
                break;
              }

              if (stepRes.ateFood) {
                gameAudio.playScore();
                if (stepRes.state.lastEatenPoint) {
                  spawnFlaskBurst(stepRes.state.lastEatenPoint, cellPx);
                }
                const nextCount = stepRes.state.flasksEaten;
                setFlasksEaten(nextCount);
                setSnakeLength(stepRes.state.segments.length);
                if (nextCount > highScoreRef.current) {
                  highScoreRef.current = nextCount;
                  setHighScore(nextCount);
                  writeSnakeHighScore(nextCount);
                }
              } else if (prevScore !== stepRes.state.flasksEaten) {
                setFlasksEaten(stepRes.state.flasksEaten);
              }

              if (stepRes.triggeredQuiz) {
                setHudGridMeta({
                  head: `${stepRes.state.segments[0].x},${stepRes.state.segments[0].y}`,
                  food: `${stepRes.state.food.x},${stepRes.state.food.y}`,
                  dir: stepRes.state.dir,
                  segments: stepRes.state.segments.map((s) => `${s.x},${s.y}`).join(';'),
                });
                openNextQuizQuestion();
                break;
              }
            }
            if (screenRef.current === 'PLAYING') {
              const cur = simRef.current;
              const nextHead = `${cur.segments[0].x},${cur.segments[0].y}`;
              const nextFood = `${cur.food.x},${cur.food.y}`;
              const nextDir = cur.dir;
              const nextSegs = cur.segments.map((s) => `${s.x},${s.y}`).join(';');
              setHudGridMeta((prev) =>
                prev.head === nextHead &&
                prev.food === nextFood &&
                prev.dir === nextDir &&
                prev.segments === nextSegs
                  ? prev
                  : { head: nextHead, food: nextFood, dir: nextDir, segments: nextSegs }
              );
            }
          }
        }

        // Advance pooled particles
        for (const p of particlesRef.current) {
          if (!p.active) continue;
          p.life += dt;
          if (p.life >= p.maxLife) {
            p.active = false;
          } else {
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.vy += cellPx * 1.4 * dt;
          }
        }

        // Exact straight-line <= 3 cells mouth opening animation
        const isMouthOpenNow =
          simRef.current.alive &&
          shouldOpenMouthTowardFood(
            simRef.current.segments[0],
            simRef.current.dir,
            simRef.current.food,
            SNAKE_DEFAULT_CONFIG.openMouthDistanceCells
          );

        if (isMouthOpenNow !== prevMouthFlagRef.current) {
          prevMouthFlagRef.current = isMouthOpenNow;
          setMouthOpen(isMouthOpenNow);
        }
        const targetMouth = isMouthOpenNow ? 1 : 0;
        const speed = isMouthOpenNow ? 12 : 9;
        mouthAnimRef.current += (targetMouth - mouthAnimRef.current) * Math.min(1, dt * speed);

        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          const progress =
            screenRef.current === 'PLAYING' && graceTimerRef.current <= 0
              ? Math.min(1, tickAccumMsRef.current / Math.max(1, tickMs))
              : 1;
          drawBoardFrame(
            ctx,
            boardW,
            boardH,
            cellPx,
            simRef.current,
            progress,
            elapsedSec,
            mouthAnimRef.current
          );
        }
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [open, drawBoardFrame, spawnFlaskBurst, openNextQuizQuestion]);

  if (!open) return null;

  const progressTowardQuiz = flasksEaten % SNAKE_DEFAULT_CONFIG.quizEveryFlasks;

  return (
    <div
      id="snake-game-shell"
      data-testid="snake-game-shell"
      data-mouth-open={mouthOpen ? 'true' : 'false'}
      data-flasks-eaten={flasksEaten}
      data-head={hudGridMeta.head}
      data-food={hudGridMeta.food}
      data-dir={hudGridMeta.dir}
      data-segments={hudGridMeta.segments}
      className="fixed inset-0 z-50 bg-[#0b2545] flex flex-col overflow-hidden select-none"
      role="dialog"
      aria-modal="true"
      aria-label="3BT1 Lab-Snake Lernspiel"
    >
      {/* Unified Perimeter Top HUD Strip (above board, never covering playing cells) */}
      <header className="shrink-0 px-4 sm:px-6 py-2.5 bg-[#081b33] border-b border-emerald-400/20 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-400/35 flex items-center justify-center overflow-hidden shrink-0">
            <img
              src={SNAKE_ART_ASSETS.flask}
              alt="Erlenmeyer-Kolben"
              className="w-7 h-7 object-contain"
            />
          </div>
          <div className="leading-tight">
            <h2 className="font-display text-sm sm:text-base font-extrabold text-white tracking-tight">
              3BT1 · Lab-Snake
            </h2>
            <p className="text-[11px] text-emerald-200/80 font-medium">
              Steuerung: W / A / S / D oder Pfeiltasten
            </p>
          </div>
        </div>

        {/* Central Tabular Telemetry Strip */}
        <div className="flex items-center gap-5 sm:gap-7">
          <div className="flex items-center gap-2.5">
            <img
              src={SNAKE_ART_ASSETS.flask}
              alt=""
              aria-hidden="true"
              className="w-7 h-7 rounded-lg bg-white/95 p-0.5 object-contain shadow-xs"
            />
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-purple-200">
                Erlenmeyer-Kolben
              </div>
              <div
                id="snake-flask-counter"
                data-testid="snake-flask-counter"
                className="font-display text-xl sm:text-2xl font-extrabold text-white tabular-nums leading-none"
              >
                {flasksEaten}
              </div>
            </div>
          </div>

          <div className="hidden sm:block h-7 w-px bg-white/15" />

          <div className="hidden sm:block">
            <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-200/85">
              Nächste Frage
            </div>
            <div className="font-display text-base sm:text-lg font-extrabold text-emerald-300 tabular-nums leading-tight">
              {progressTowardQuiz} / {SNAKE_DEFAULT_CONFIG.quizEveryFlasks}
            </div>
          </div>

          <div className="hidden md:block">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
              Länge
            </div>
            <div className="font-display text-base sm:text-lg font-extrabold text-white tabular-nums leading-tight">
              {snakeLength}
            </div>
          </div>

          <div className="hidden sm:block">
            <div className="text-[10px] font-bold uppercase tracking-wider text-amber-200/90">
              Bestwert
            </div>
            <div className="font-display text-base sm:text-lg font-extrabold text-amber-300 tabular-nums leading-tight">
              {highScore}
            </div>
          </div>
        </div>

        {/* Right Square Utility Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            tabIndex={-1}
            onClick={toggleMute}
            aria-label={muted ? 'Ton einschalten' : 'Ton stummschalten'}
            title="Ton [M]"
            className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer transition-colors"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {screenState === 'PLAYING' || screenState === 'PAUSED' ? (
            <button
              type="button"
              tabIndex={-1}
              onClick={togglePause}
              aria-label={screenState === 'PAUSED' ? 'Fortsetzen' : 'Pausieren'}
              title="Pause [P]"
              className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer transition-colors"
            >
              {screenState === 'PAUSED' ? (
                <Play className="w-4 h-4" />
              ) : (
                <Pause className="w-4 h-4" />
              )}
            </button>
          ) : null}

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              resetAndStartGame();
            }}
            aria-label="Neu starten"
            title="Neustart [R]"
            className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            type="button"
            tabIndex={-1}
            onClick={onClose}
            aria-label="Spiel schließen"
            title="Schließen [Esc]"
            className="w-10 h-10 rounded-xl bg-white/10 hover:bg-red-500/80 text-white flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Center Playfield Stage */}
      <div
        ref={stageRef}
        className="relative flex-1 flex items-center justify-center p-3 sm:p-5 overflow-hidden bg-gradient-to-b from-[#0b2545] via-[#0d2d4a] to-[#081b33]"
      >
        <div className="relative rounded-2xl p-1.5 bg-[#07182d] border-2 border-emerald-400/35 shadow-2xl">
          <canvas
            ref={canvasRef}
            data-testid="snake-canvas"
            className="block rounded-xl"
          />

          {/* Subtle Resume Countdown after answering Quiz */}
          {screenState === 'PLAYING' && resumeGraceSec > 0 && (
            <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-lg bg-[#0b2545]/90 border border-emerald-400/50 text-emerald-200 text-xs font-bold">
              Weiter geht&apos;s!
            </div>
          )}
        </div>

        {/* Loading Overlay */}
        {screenState === 'LOADING' && (
          <div className="absolute inset-0 bg-[#0b2545]/95 flex flex-col items-center justify-center gap-3 text-white">
            <div className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center animate-pulse">
              <FlaskConical className="w-8 h-8 text-purple-300" />
            </div>
            <p className="text-sm font-bold text-emerald-200">
              Schlangen-Bauteile &amp; Kolben werden geglättet...
            </p>
          </div>
        )}

        {/* Title Screen Overlay */}
        {screenState === 'READY' && (
          <div className="absolute inset-0 bg-[#081b33]/92 flex items-center justify-center p-5">
            <div className="w-full max-w-lg rounded-3xl bg-white border border-[#d8e6df] p-6 sm:p-8 shadow-2xl text-center space-y-5">
              {/* Custom inline SVG emblem + box-free cleaned preview */}
              <div className="flex items-center justify-center gap-4">
                <img
                  src={cleanPreviewUrls?.head || SNAKE_ART_ASSETS.head}
                  alt="Schlangenkopf"
                  className="w-16 h-16 rounded-2xl object-contain p-1 border border-[#d8e6df] bg-emerald-50"
                />
                <svg
                  viewBox="0 0 180 48"
                  className="w-36 h-10"
                  aria-hidden="true"
                >
                  <path
                    d="M8 24 H140"
                    stroke="#0d9488"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray="10 10"
                  />
                  <path
                    d="M134 14 L152 24 L134 34 Z"
                    fill="#10b981"
                  />
                </svg>
                <img
                  src={cleanPreviewUrls?.flask || SNAKE_ART_ASSETS.flask}
                  alt="Erlenmeyer-Kolben"
                  className="w-16 h-16 rounded-2xl object-contain border border-purple-200 bg-purple-50 p-1"
                />
              </div>

              <div>
                <h1 className="font-display text-3xl font-extrabold text-[#0b2545] tracking-tight">
                  3BT1 Lab-Snake
                </h1>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  Friss so viele leuchtende Erlenmeyer-Kolben wie möglich. Alle{' '}
                  <strong className="text-[#0b2545]">5 Kolben</strong> wartet eine
                  Zufallsfrage aus deinen Unterrichtsfächern!
                </p>
              </div>

              <button
                type="button"
                data-start="true"
                onClick={resetAndStartGame}
                className="w-full min-h-[48px] px-6 rounded-2xl bg-[#0d9488] hover:bg-[#0f766e] text-white font-display font-bold text-base shadow-md cursor-pointer transition-colors"
              >
                Spiel starten
              </button>

              <p className="text-xs font-medium text-slate-500">
                W / A / S / D Steuern · P Pause · R Neustart · Enter / Leertaste Start
              </p>
            </div>
          </div>
        )}

        {/* Pause Modal */}
        {screenState === 'PAUSED' && (
          <div className="absolute inset-0 bg-[#081b33]/80 flex items-center justify-center p-5">
            <div className="w-full max-w-sm rounded-3xl bg-white border border-[#d8e6df] p-6 shadow-2xl text-center space-y-4">
              <h2 className="font-display text-2xl font-extrabold text-[#0b2545]">
                Spiel pausiert
              </h2>
              <div className="grid grid-cols-2 gap-3 text-left">
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                  <div className="text-[11px] font-semibold text-slate-500">Kolben</div>
                  <div className="font-display text-xl font-extrabold text-[#0b2545] tabular-nums">
                    {flasksEaten}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                  <div className="text-[11px] font-semibold text-slate-500">Länge</div>
                  <div className="font-display text-xl font-extrabold text-[#0b2545] tabular-nums">
                    {snakeLength}
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={togglePause}
                  className="w-full min-h-[44px] rounded-xl bg-[#0d9488] hover:bg-[#0f766e] text-white font-bold text-sm cursor-pointer transition-colors"
                >
                  Weiter spielen
                </button>
                <button
                  type="button"
                  onClick={resetAndStartGame}
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 hover:bg-slate-50 text-[#0b2545] font-bold text-sm cursor-pointer transition-colors"
                >
                  Neu starten
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 5-Erlenmeyer Quiz Checkpoint Modal */}
        {screenState === 'QUIZ_GATE' && activeQuestion && (
          <div className="absolute inset-0 bg-[#081b33]/88 flex items-center justify-center p-4 sm:p-6">
            <div
              id="snake-quiz-modal"
              className="w-full max-w-xl rounded-3xl bg-white border border-emerald-300 p-5 sm:p-7 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#0f766e]">
                <span>Wissens-Check nach {flasksEaten} Kolben</span>
                <span className="text-slate-500">{activeQuestion.unitLabel}</span>
              </div>

              <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#0b2545] leading-snug">
                {activeQuestion.prompt}
              </h3>

              <div className="space-y-2.5">
                {activeQuestion.options.map((opt, idx) => {
                  const answered = selectedAnswerIdx !== null;
                  const isCorrect = idx === activeQuestion.correctIndex;
                  const isPicked = idx === selectedAnswerIdx;

                  let style =
                    'border-slate-200 bg-slate-50 hover:bg-emerald-50 hover:border-[#0d9488] text-[#0b2545]';
                  if (answered) {
                    if (isCorrect) {
                      style = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-bold';
                    } else if (isPicked) {
                      style = 'border-red-400 bg-red-50 text-red-900';
                    } else {
                      style = 'border-slate-200 bg-slate-50/70 text-slate-400';
                    }
                  }

                  return (
                    <button
                      key={`sq-${idx}`}
                      type="button"
                      disabled={answered}
                      onClick={() => handleSelectQuizAnswer(idx)}
                      className={`w-full min-h-[46px] px-4 py-2.5 rounded-xl border text-left text-sm flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default transition-colors ${style}`}
                    >
                      <span>
                        <strong className="mr-2 tabular-nums">{idx + 1}.</strong>
                        {opt}
                      </span>
                      {answered && isCorrect && (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      )}
                      {answered && isPicked && !isCorrect && (
                        <XCircle className="w-5 h-5 text-red-500 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedAnswerIdx !== null && (
                <div className="space-y-3 pt-1">
                  <div
                    className={`rounded-xl px-4 py-3 text-xs sm:text-sm ${
                      selectedAnswerIdx === activeQuestion.correctIndex
                        ? 'bg-emerald-50 border border-emerald-200 text-emerald-950'
                        : 'bg-amber-50 border border-amber-200 text-amber-950'
                    }`}
                  >
                    <strong>
                      {selectedAnswerIdx === activeQuestion.correctIndex
                        ? 'Richtig gelöst!'
                        : 'Knapp daneben:'}
                    </strong>{' '}
                    {activeQuestion.explanation}
                  </div>
                  <button
                    type="button"
                    onClick={handleContinueAfterQuiz}
                    className="w-full min-h-[46px] rounded-xl bg-[#0d9488] hover:bg-[#0f766e] text-white font-bold text-sm cursor-pointer transition-colors"
                  >
                    Weiter spielen (Enter)
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Game Over Modal */}
        {screenState === 'GAME_OVER' && (
          <div className="absolute inset-0 bg-[#081b33]/88 flex items-center justify-center p-5">
            <div className="w-full max-w-md rounded-3xl bg-white border border-[#d8e6df] p-6 sm:p-7 shadow-2xl text-center space-y-5">
              <div>
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 mb-2">
                  <Trophy className="w-6 h-6" />
                </div>
                <h2 className="font-display text-2xl font-extrabold text-[#0b2545]">
                  Runde beendet
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">
                  {deathReason === 'wall'
                    ? 'Die Schlange hat den Rand des Laborfelds berührt.'
                    : 'Die Schlange ist mit ihrem eigenen Körper zusammengestoßen.'}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="rounded-xl bg-purple-50 border border-purple-200 p-3">
                  <div className="text-[11px] font-semibold text-purple-700">Kolben</div>
                  <div className="font-display text-xl font-extrabold text-[#0b2545] tabular-nums">
                    {flasksEaten}
                  </div>
                </div>
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3">
                  <div className="text-[11px] font-semibold text-emerald-700">Bestwert</div>
                  <div className="font-display text-xl font-extrabold text-[#0b2545] tabular-nums">
                    {highScore}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                  <div className="text-[11px] font-semibold text-slate-600">Fragen</div>
                  <div className="font-display text-xl font-extrabold text-[#0b2545] tabular-nums">
                    {quizCorrectCount}
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  data-start="true"
                  onClick={resetAndStartGame}
                  className="flex-1 min-h-[46px] rounded-xl bg-[#0d9488] hover:bg-[#0f766e] text-white font-bold text-sm cursor-pointer transition-colors"
                >
                  Erneut spielen
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[46px] px-5 rounded-xl border border-slate-300 hover:bg-slate-50 text-[#0b2545] font-bold text-sm cursor-pointer transition-colors"
                >
                  Schließen
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
