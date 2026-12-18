import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  HelpCircle,
  Pause,
  Play,
  RotateCcw,
  Sliders,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  DEFAULT_HARMONIC_PARAMS,
  DEFAULT_SPRING_PARAMS,
  DEFAULT_THREAD_PARAMS,
  GRAVITY_PRESETS,
  computeDampedDisplacement,
  computeHarmonicState,
  computeNonHarmonicSawtooth,
  computeSpringPendulum,
  computeThreadPendulum,
  computeWaveDisplacement,
  formatPhysicsNumber,
} from '../../utils/physicsOscillation';

/* -------------------------------------------------------------------------- */
/* 1. Pendel-Illustration (Kapitel 01: Ruhelage, Auslenkung, Umkehrpunkte)    */
/* -------------------------------------------------------------------------- */

export function PendulumIntroLab() {
  const [playing, setPlaying] = useState(true);
  const [phase, setPhase] = useState(Math.PI / 2); // starts near right turning point

  useEffect(() => {
    if (!playing) return;
    let rafId = 0;
    let lastTs = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;
      setPhase((p) => (p + dt * 2.1) % (Math.PI * 2));
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [playing]);

  const maxAngleDeg = 28;
  const angleDeg = maxAngleDeg * Math.sin(phase);
  const angleRad = (angleDeg * Math.PI) / 180;
  const pivotX = 240;
  const pivotY = 26;
  const lengthPx = 148;
  const bobX = pivotX + lengthPx * Math.sin(angleRad);
  const bobY = pivotY + lengthPx * Math.cos(angleRad);

  const leftBobX = pivotX - lengthPx * Math.sin((maxAngleDeg * Math.PI) / 180);
  const leftBobY = pivotY + lengthPx * Math.cos((maxAngleDeg * Math.PI) / 180);
  const rightBobX = pivotX + lengthPx * Math.sin((maxAngleDeg * Math.PI) / 180);
  const rightBobY = pivotY + lengthPx * Math.cos((maxAngleDeg * Math.PI) / 180);

  const sCm = 4.0 * Math.sin(phase);
  const stateLabel =
    Math.abs(angleDeg) < 3
      ? 'Ruhelage (s ≈ 0)'
      : angleDeg < 0
      ? 'Links ausgelenkt'
      : 'Rechts ausgelenkt';

  return (
    <div
      data-no-studio-swipe="true"
      className="rounded-2xl border border-slate-200 bg-slate-50/75 p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div>
          <p className="text-xs font-semibold text-[#0d9488]">
            Interaktive Illustration · Das Pendel
          </p>
          <h5 className="font-display text-base sm:text-lg font-bold text-[#0b2545] mt-0.5">
            Ruhelage, momentane Auslenkung s &amp; Amplitude ŝ
          </h5>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3 min-h-[38px] rounded-xl bg-[#0b2545] text-white text-xs font-semibold cursor-pointer"
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{playing ? 'Pause' : 'Schwingen'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setPhase(-Math.PI / 2);
            }}
            className="px-2.5 min-h-[38px] rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-[#0b2545] cursor-pointer"
          >
            Linker Punkt
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setPhase(0);
            }}
            className="px-2.5 min-h-[38px] rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-[#0d9488] cursor-pointer"
          >
            Ruhelage
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setPhase(Math.PI / 2);
            }}
            className="px-2.5 min-h-[38px] rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-[#0b2545] cursor-pointer"
          >
            Rechter Punkt
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-3 sm:p-4">
        <svg
          viewBox="0 0 480 235"
          className="w-full max-h-[260px] mx-auto block"
          role="img"
          aria-label="Fadenpendel zwischen linkem Umkehrpunkt, Ruhelage und rechtem Umkehrpunkt"
        >
          {/* Ceiling bar */}
          <rect x="170" y="14" width="140" height="12" rx="4" fill="#0b2545" />
          {/* Equilibrium dashed line */}
          <line
            x1={pivotX}
            y1={pivotY}
            x2={pivotX}
            y2={pivotY + lengthPx + 24}
            stroke="#94a3b8"
            strokeWidth="1.6"
            strokeDasharray="5 4"
          />

          {/* Swing arc */}
          <path
            d={`M ${leftBobX} ${leftBobY} Q ${pivotX} ${pivotY + lengthPx + 18} ${rightBobX} ${rightBobY}`}
            fill="none"
            stroke="#cbd5e1"
            strokeWidth="2"
            strokeDasharray="4 4"
          />

          {/* Ghost turning points */}
          <circle
            cx={leftBobX}
            cy={leftBobY}
            r="14"
            fill="#f1f5f9"
            stroke="#94a3b8"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
          <circle
            cx={rightBobX}
            cy={rightBobY}
            r="14"
            fill="#f1f5f9"
            stroke="#94a3b8"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />

          {/* Amplitude bracket from Ruhelage to Right Turning Point */}
          <line
            x1={pivotX}
            y1={pivotY + lengthPx + 26}
            x2={rightBobX}
            y2={pivotY + lengthPx + 26}
            stroke="#d97706"
            strokeWidth="2"
          />
          <text
            x={(pivotX + rightBobX) / 2}
            y={pivotY + lengthPx + 42}
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill="#b45309"
          >
            Amplitude ŝ = 4,0 cm
          </text>

          {/* Instantaneous displacement s vector */}
          {Math.abs(bobX - pivotX) > 4 && (
            <line
              x1={pivotX}
              y1={bobY}
              x2={bobX}
              y2={bobY}
              stroke="#0d9488"
              strokeWidth="3"
              strokeLinecap="round"
            />
          )}

          {/* Active string & bob */}
          <line
            x1={pivotX}
            y1={pivotY}
            x2={bobX}
            y2={bobY}
            stroke="#0b2545"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <circle cx={pivotX} cy={pivotY} r="4.5" fill="#d97706" />
          <circle cx={bobX} cy={bobY} r="16" fill="#0d9488" stroke="#0b2545" strokeWidth="2.4" />
          <text
            x={bobX}
            y={bobY + 4}
            textAnchor="middle"
            fontSize="10"
            fontWeight="800"
            fill="#ffffff"
          >
            m
          </text>

          {/* Static clear labels */}
          <text x={leftBobX - 10} y={leftBobY - 22} textAnchor="middle" fontSize="11" fontWeight="700" fill="#475569">
            Linker Umkehrpunkt
          </text>
          <text x={pivotX} y={pivotY + lengthPx + 20} textAnchor="middle" fontSize="11" fontWeight="700" fill="#0b2545">
            Ruhelage
          </text>
          <text x={rightBobX + 10} y={rightBobY - 22} textAnchor="middle" fontSize="11" fontWeight="700" fill="#475569">
            Rechter Umkehrpunkt
          </text>
        </svg>

        <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-3 border-t border-slate-100 text-xs">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="font-semibold text-[#0b2545]">{stateLabel}</span>
            <span className="font-mono font-bold text-[#0d9488] tabular-nums">
              Auslenkung s = {sCm >= 0 ? '+' : ''}
              {formatPhysicsNumber(sCm, 2)} cm
            </span>
          </div>
          <label className="flex items-center gap-2 text-slate-600 font-medium">
            <span>Phase:</span>
            <input
              type="range"
              min={0}
              max={Math.round(Math.PI * 200)}
              value={Math.round(phase * 100)}
              aria-label="Pendel-Phase manuell einstellen"
              onChange={(e) => {
                setPlaying(false);
                setPhase(Number(e.target.value) / 100);
              }}
              className="w-32 sm:w-40 accent-[#0d9488] cursor-pointer"
            />
          </label>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Frequenz / Periodendauer / Kreisfrequenz Rechner (Kapitel 02)           */
/* -------------------------------------------------------------------------- */

export function FrequencyPeriodLab() {
  const [periodSec, setPeriodSec] = useState(2.0);
  const [pulsePhase, setPulsePhase] = useState(0);

  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;
      setPulsePhase((prev) => (prev + dt / periodSec) % 1);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [periodSec]);

  const freqHz = 1 / periodSec;
  const omegaRad = 2 * Math.PI * freqHz;
  const pulseX = 50 + 42 * Math.sin(pulsePhase * Math.PI * 2);

  return (
    <div
      data-no-studio-swipe="true"
      className="rounded-2xl border border-slate-200 bg-slate-50/75 p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-[#0d9488]">
            Interaktiver Taktgeber · Kehrwert-Prinzip
          </p>
          <h5 className="font-display text-base sm:text-lg font-bold text-[#0b2545] mt-0.5">
            Periodendauer T, Frequenz f = 1/T &amp; Kreisfrequenz ω
          </h5>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[0.5, 1.0, 2.0, 4.0].map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => setPeriodSec(val)}
              className={`px-2.5 min-h-[34px] rounded-lg text-xs font-mono font-bold border cursor-pointer transition-colors ${
                Math.abs(periodSec - val) < 0.01
                  ? 'bg-[#0b2545] text-white border-[#0b2545]'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-[#0d9488]'
              }`}
            >
              T = {formatPhysicsNumber(val, 1)} s
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex-1 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold text-[#0b2545]">
              <span>Periodendauer T einstellen</span>
              <span className="font-mono text-[#0d9488] tabular-nums">
                T = {formatPhysicsNumber(periodSec, 2)} s
              </span>
            </div>
            <input
              type="range"
              min={0.2}
              max={4.0}
              step={0.05}
              value={periodSec}
              aria-label="Periodendauer T in Sekunden"
              onChange={(e) => setPeriodSec(Number(e.target.value))}
              className="w-full accent-[#0d9488] cursor-pointer"
            />
          </div>

          <div className="sm:w-48 bg-slate-50 border border-slate-200 rounded-xl p-2.5">
            <div className="text-[11px] font-semibold text-slate-500 mb-1 text-center">
              Echtzeit-Takt
            </div>
            <div className="relative h-6 rounded-full bg-slate-200/80 flex items-center px-2">
              <div className="absolute left-1/2 top-1 bottom-1 w-0.5 bg-slate-400" />
              <div
                className="w-4 h-4 rounded-full bg-[#0d9488] shadow-xs -translate-x-1/2"
                style={{ left: `${pulseX}%`, position: 'absolute' }}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <div className="text-[11px] font-semibold text-slate-500">Periodendauer T</div>
            <div className="font-mono text-lg font-extrabold text-[#0b2545] tabular-nums mt-0.5">
              {formatPhysicsNumber(periodSec, 2)} s
            </div>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
            <div className="text-[11px] font-semibold text-emerald-800">Frequenz f = 1 / T</div>
            <div className="font-mono text-lg font-extrabold text-emerald-950 tabular-nums mt-0.5">
              {formatPhysicsNumber(freqHz, 2)} Hz
            </div>
          </div>
          <div className="rounded-xl border border-cyan-200 bg-cyan-50/70 p-3">
            <div className="text-[11px] font-semibold text-cyan-900">Kreisfrequenz ω = 2πf</div>
            <div className="font-mono text-lg font-extrabold text-cyan-950 tabular-nums mt-0.5">
              {formatPhysicsNumber(omegaRad, 2)} rad/s
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Schwingungsarten Vergleich (Kapitel 03)                                 */
/* -------------------------------------------------------------------------- */

export function OscillationTypesLab() {
  const [mode, setMode] = useState<'damping' | 'harmonic' | 'resonance'>('damping');
  const [dampingFactor, setDampingFactor] = useState(0.55);
  const [driveFreqRatio, setDriveFreqRatio] = useState(0.85);

  const curveData = useMemo(() => {
    const w = 520;
    const midY = 78;
    const ampPx = 56;
    const ptsPrimary: string[] = [];
    const ptsSecondary: string[] = [];

    for (let i = 0; i <= 140; i++) {
      const frac = i / 140;
      const x = 16 + frac * (w - 32);
      const t = frac * 3.0; // 0..3 s

      if (mode === 'damping') {
        const yUndamped = midY - (ampPx / 1.5) * computeDampedDisplacement(1.5, 1.5, 0, t);
        const yDamped = midY - (ampPx / 1.5) * computeDampedDisplacement(1.5, 1.5, dampingFactor, t);
        ptsSecondary.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${yUndamped.toFixed(1)}`);
        ptsPrimary.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${yDamped.toFixed(1)}`);
      } else if (mode === 'harmonic') {
        const yHarm = midY - (ampPx / 1.5) * computeDampedDisplacement(1.5, 1.35, 0, t);
        const yNon = midY - (ampPx / 1.5) * computeNonHarmonicSawtooth(1.5, 1.35, t);
        ptsSecondary.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${yHarm.toFixed(1)}`);
        ptsPrimary.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${yNon.toFixed(1)}`);
      } else {
        // Forced / Resonance amplitude response factor
        const delta = Math.abs(driveFreqRatio - 1.0);
        const gain = Math.min(1.08, 0.25 / Math.sqrt(delta * delta + 0.052));
        const yForced = midY - ampPx * gain * Math.sin(2 * Math.PI * 1.4 * driveFreqRatio * t);
        const yFree = midY - ampPx * 0.42 * Math.exp(-0.5 * t) * Math.sin(2 * Math.PI * 1.4 * t);
        ptsSecondary.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${yFree.toFixed(1)}`);
        ptsPrimary.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${yForced.toFixed(1)}`);
      }
    }

    return {
      primaryPath: ptsPrimary.join(' '),
      secondaryPath: ptsSecondary.join(' '),
    };
  }, [mode, dampingFactor, driveFreqRatio]);

  const inResonance = mode === 'resonance' && Math.abs(driveFreqRatio - 1.0) <= 0.12;

  return (
    <div
      data-no-studio-swipe="true"
      className="rounded-2xl border border-slate-200 bg-slate-50/75 p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div>
          <p className="text-xs font-semibold text-[#0d9488]">
            Interaktiver Kurvenvergleich · Schwingungsarten
          </p>
          <h5 className="font-display text-base sm:text-lg font-bold text-[#0b2545] mt-0.5">
            Verlauf der Auslenkung im Vergleich
          </h5>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'damping' as const, label: 'Gedämpft vs. Ungedämpft' },
            { id: 'harmonic' as const, label: 'Harmonisch vs. Nicht harmonisch' },
            { id: 'resonance' as const, label: 'Frei vs. Erzwungen' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id)}
              className={`px-3 min-h-[36px] rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
                mode === tab.id
                  ? 'bg-[#0b2545] text-white border-[#0b2545]'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-[#0d9488]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-3.5 sm:p-4 space-y-3">
        <svg
          viewBox="0 0 520 156"
          className="w-full h-auto block"
          role="img"
          aria-label="Vergleich zweier Schwingungsverläufe"
        >
          <line x1="16" y1="78" x2="504" y2="78" stroke="#cbd5e1" strokeWidth="1.2" strokeDasharray="4 4" />
          <path
            d={curveData.secondaryPath}
            fill="none"
            stroke="#94a3b8"
            strokeWidth="2"
            strokeDasharray="5 4"
          />
          <path
            d={curveData.primaryPath}
            fill="none"
            stroke="#0d9488"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#0b2545]">
              <span className="w-4 h-1 rounded-full bg-[#0d9488] inline-block" />
              {mode === 'damping'
                ? 'Gedämpfte Schwingung'
                : mode === 'harmonic'
                ? 'Nicht harmonisch (mit Oberschwingung)'
                : 'Erzwungene Schwingung'}
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-500">
              <span className="w-4 h-0.5 border-t-2 border-dashed border-slate-400 inline-block" />
              {mode === 'damping'
                ? 'Ungedämpft (ideal)'
                : mode === 'harmonic'
                ? 'Reine Sinusschwingung'
                : 'Freie abklingende Schwingung'}
            </span>
          </div>

          {mode === 'damping' && (
            <label className="flex items-center gap-2 font-semibold text-[#0b2545]">
              <span>Dämpfung:</span>
              <input
                type="range"
                min={0.1}
                max={1.4}
                step={0.05}
                value={dampingFactor}
                aria-label="Dämpfungsfaktor einstellen"
                onChange={(e) => setDampingFactor(Number(e.target.value))}
                className="w-32 accent-[#0d9488] cursor-pointer"
              />
              <span className="font-mono text-[#0d9488] tabular-nums w-10 text-right">
                {formatPhysicsNumber(dampingFactor, 2)}
              </span>
            </label>
          )}

          {mode === 'resonance' && (
            <label className="flex items-center gap-2 font-semibold text-[#0b2545]">
              <span>Anregung f / f₀:</span>
              <input
                type="range"
                min={0.4}
                max={1.8}
                step={0.05}
                value={driveFreqRatio}
                aria-label="Anregungsfrequenz im Verhältnis zur Eigenfrequenz"
                onChange={(e) => setDriveFreqRatio(Number(e.target.value))}
                className="w-32 accent-[#0d9488] cursor-pointer"
              />
              <span
                className={`font-mono tabular-nums px-2 py-0.5 rounded-md ${
                  inResonance
                    ? 'bg-amber-100 text-amber-900 font-bold'
                    : 'text-[#0d9488] font-bold'
                }`}
              >
                {formatPhysicsNumber(driveFreqRatio, 2)}×{inResonance ? ' · Resonanz!' : ''}
              </span>
            </label>
          )}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Experiment 1: Sinusschwingung (Kapitel 04 & 05)                         */
/* -------------------------------------------------------------------------- */

export function HarmonicSineLab() {
  const [amplitudeCm, setAmplitudeCm] = useState(DEFAULT_HARMONIC_PARAMS.amplitudeCm);
  const [freqHz, setFreqHz] = useState(DEFAULT_HARMONIC_PARAMS.freqHz);
  const [timeSec, setTimeSec] = useState(DEFAULT_HARMONIC_PARAMS.timeSec);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showVelocity, setShowVelocity] = useState(true);

  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    let lastTs = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.04, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;
      setTimeSec((prev) => {
        const next = prev + dt * 0.45; // smooth slow-motion time so v & a are easy to observe
        return next > 4.0 ? 0 : Number(next.toFixed(3));
      });
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying]);

  const harmonic = useMemo(
    () => computeHarmonicState(amplitudeCm, freqHz, timeSec),
    [amplitudeCm, freqHz, timeSec]
  );

  // Plot one complete Period window around timeSec OR 0..max(1.5, 2*T)
  const windowMaxT = Math.max(2.0, Math.min(4.0, harmonic.periodSec * 2));
  const plotLeft = 104;
  const plotRight = 540;
  const plotW = plotRight - plotLeft;
  const midY = 105;
  const maxAmpPlotPx = 76; // scales amplitudeCm cleanly (max 4.0 cm -> 76 px)
  const ampScalePx = (amplitudeCm / 4.0) * maxAmpPlotPx;

  const { sPath, vPath, markerX, markerY } = useMemo(() => {
    const sPts: string[] = [];
    const vPts: string[] = [];
    const steps = 160;
    for (let i = 0; i <= steps; i++) {
      const frac = i / steps;
      const t = frac * windowMaxT;
      const x = plotLeft + frac * plotW;
      const val = computeHarmonicState(amplitudeCm, freqHz, t);
      const sy = midY - (val.displacementCm / 4.0) * maxAmpPlotPx;
      const vNorm =
        val.maxVelocityCmPerSec > 0
          ? val.velocityCmPerSec / val.maxVelocityCmPerSec
          : 0;
      const vy = midY - vNorm * ampScalePx;
      sPts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${sy.toFixed(1)}`);
      vPts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${vy.toFixed(1)}`);
    }
    const clampedT = Math.min(windowMaxT, timeSec % windowMaxT);
    const mx = plotLeft + (clampedT / windowMaxT) * plotW;
    const my = midY - (harmonic.displacementCm / 4.0) * maxAmpPlotPx;
    return {
      sPath: sPts.join(' '),
      vPath: vPts.join(' '),
      markerX: mx,
      markerY: my,
    };
  }, [amplitudeCm, freqHz, windowMaxT, timeSec, harmonic.displacementCm, ampScalePx]);

  const periodEndX = plotLeft + (harmonic.periodSec / windowMaxT) * plotW;

  const resetAll = () => {
    setIsPlaying(false);
    setAmplitudeCm(DEFAULT_HARMONIC_PARAMS.amplitudeCm);
    setFreqHz(DEFAULT_HARMONIC_PARAMS.freqHz);
    setTimeSec(DEFAULT_HARMONIC_PARAMS.timeSec);
  };

  return (
    <div
      data-no-studio-swipe="true"
      className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 sm:p-6 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-[#0d9488] flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5" />
            <span>Interaktives Experiment 1 · Harmonische Sinusschwingung</span>
          </p>
          <h5 className="font-display text-base sm:text-lg font-bold text-[#0b2545] mt-0.5">
            s(t) = ŝ · sin(ωt), Geschwindigkeit v(t) &amp; Beschleunigung a(t)
          </h5>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3.5 min-h-[40px] rounded-xl bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs font-bold cursor-pointer transition-colors"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? 'Pause' : 'Live starten'}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowVelocity((v) => !v)}
            className={`px-3 min-h-[40px] rounded-xl border text-xs font-semibold cursor-pointer ${
              showVelocity
                ? 'bg-[#0b2545] text-white border-[#0b2545]'
                : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            v(t)-Kurve {showVelocity ? 'an' : 'aus'}
          </button>
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex items-center gap-1.5 px-3 min-h-[40px] rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-[#0b2545] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Zurücksetzen</span>
          </button>
        </div>
      </div>

      {/* Interactive SVG Graph + Vertical Mass Projection */}
      <div className="bg-white rounded-2xl border border-slate-200 p-3 sm:p-4 space-y-3">
        <svg
          viewBox="0 0 560 212"
          className="w-full h-auto block"
          role="img"
          aria-label="Sinusschwingung mit Live-Oszillator links und Auslenkungskurve rechts"
        >
          {/* Left vertical oscillator track */}
          <rect x="14" y="18" width="66" height="176" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.2" />
          <line x1="22" y1={midY} x2="72" y2={midY} stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="3 3" />
          <line x1="47" y1={midY - ampScalePx} x2="47" y2={midY + ampScalePx} stroke="#e2e8f0" strokeWidth="3" />
          {/* Connector from bob to curve marker */}
          <line
            x1="56"
            y1={markerY}
            x2={markerX}
            y2={markerY}
            stroke="#d97706"
            strokeWidth="1.2"
            strokeDasharray="3 3"
          />
          <circle cx="47" cy={markerY} r="10" fill="#0d9488" stroke="#0b2545" strokeWidth="2" />
          <text x="47" y="186" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#475569">
            Oszillator
          </text>

          {/* Plot grid */}
          <line x1={plotLeft} y1="22" x2={plotLeft} y2="188" stroke="#64748b" strokeWidth="1.5" />
          <line x1={plotLeft} y1={midY} x2={plotRight} y2={midY} stroke="#94a3b8" strokeWidth="1.3" />
          <line
            x1={plotLeft}
            y1={midY - ampScalePx}
            x2={plotRight}
            y2={midY - ampScalePx}
            stroke="#e2e8f0"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
          <line
            x1={plotLeft}
            y1={midY + ampScalePx}
            x2={plotRight}
            y2={midY + ampScalePx}
            stroke="#e2e8f0"
            strokeWidth="1"
            strokeDasharray="4 4"
          />

          {/* +ŝ / -ŝ axis annotations */}
          <text x={plotLeft - 6} y={midY - ampScalePx + 4} textAnchor="end" fontSize="10" fontWeight="700" fill="#0d9488">
            +ŝ
          </text>
          <text x={plotLeft - 6} y={midY + 4} textAnchor="end" fontSize="10" fontWeight="600" fill="#64748b">
            0
          </text>
          <text x={plotLeft - 6} y={midY + ampScalePx + 4} textAnchor="end" fontSize="10" fontWeight="700" fill="#0d9488">
            -ŝ
          </text>

          {/* One period T span */}
          {periodEndX <= plotRight && (
            <>
              <line x1={periodEndX} y1="28" x2={periodEndX} y2="184" stroke="#cbd5e1" strokeWidth="1.2" strokeDasharray="3 3" />
              <line x1={plotLeft} y1="26" x2={periodEndX} y2="26" stroke="#0b2545" strokeWidth="1.8" />
              <text x={(plotLeft + periodEndX) / 2} y="20" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0b2545">
                T = {formatPhysicsNumber(harmonic.periodSec, 2)} s
              </text>
            </>
          )}

          {/* Velocity curve overlay */}
          {showVelocity && (
            <path
              d={vPath}
              fill="none"
              stroke="#6366f1"
              strokeWidth="1.8"
              strokeDasharray="5 3"
              opacity="0.75"
            />
          )}

          {/* Main sine displacement curve */}
          <path
            d={sPath}
            fill="none"
            stroke="#0d9488"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* Time cursor & marker */}
          <line x1={markerX} y1="28" x2={markerX} y2="184" stroke="#d97706" strokeWidth="1.4" strokeDasharray="3 2" />
          <circle cx={markerX} cy={markerY} r="6.5" fill="#d97706" stroke="#ffffff" strokeWidth="2" />
        </svg>

        {/* Quick Extremum Jump Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setTimeSec(0);
              }}
              className="px-2.5 min-h-[34px] rounded-lg border border-slate-200 bg-slate-50 hover:bg-emerald-50 text-xs font-semibold text-[#0b2545] cursor-pointer"
            >
              Ruhelage testen (v max, a = 0)
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setTimeSec(Number((harmonic.periodSec / 4).toFixed(3)));
              }}
              className="px-2.5 min-h-[34px] rounded-lg border border-slate-200 bg-slate-50 hover:bg-amber-50 text-xs font-semibold text-[#0b2545] cursor-pointer"
            >
              Umkehrpunkt testen (v = 0, |a| max)
            </button>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-semibold">
            <span className="inline-flex items-center gap-1 text-[#0d9488]">
              <span className="w-3 h-1 rounded-full bg-[#0d9488] inline-block" />
              s(t) Auslenkung
            </span>
            {showVelocity && (
              <span className="inline-flex items-center gap-1 text-indigo-700">
                <span className="w-3 h-0.5 border-t-2 border-dashed border-indigo-500 inline-block" />
                v(t) normiert
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Sliders Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        <label className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2 block">
          <div className="flex items-center justify-between text-xs font-bold text-[#0b2545]">
            <span>Amplitude ŝ</span>
            <span className="font-mono text-[#0d9488] tabular-nums">
              {formatPhysicsNumber(amplitudeCm, 1)} cm
            </span>
          </div>
          <input
            type="range"
            min={0.5}
            max={4.0}
            step={0.1}
            value={amplitudeCm}
            aria-label="Amplitude in Zentimetern"
            onChange={(e) => setAmplitudeCm(Number(e.target.value))}
            className="w-full accent-[#0d9488] cursor-pointer"
          />
        </label>

        <label className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2 block">
          <div className="flex items-center justify-between text-xs font-bold text-[#0b2545]">
            <span>Frequenz f</span>
            <span className="font-mono text-[#0d9488] tabular-nums">
              {formatPhysicsNumber(freqHz, 1)} Hz
            </span>
          </div>
          <input
            type="range"
            min={0.5}
            max={5.0}
            step={0.1}
            value={freqHz}
            aria-label="Frequenz in Hertz"
            onChange={(e) => setFreqHz(Number(e.target.value))}
            className="w-full accent-[#0d9488] cursor-pointer"
          />
        </label>

        <label className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2 block">
          <div className="flex items-center justify-between text-xs font-bold text-[#0b2545]">
            <span>Zeitpunkt t</span>
            <span className="font-mono text-[#d97706] tabular-nums">
              {formatPhysicsNumber(timeSec, 2)} s
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={4.0}
            step={0.01}
            value={timeSec}
            aria-label="Zeitpunkt t in Sekunden"
            onChange={(e) => {
              setIsPlaying(false);
              setTimeSec(Number(e.target.value));
            }}
            className="w-full accent-[#d97706] cursor-pointer"
          />
        </label>
      </div>

      {/* Live Telemetry Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-xl border border-slate-200 bg-white p-3.5">
          <div className="text-[11px] font-semibold text-slate-500">Auslenkung s(t)</div>
          <div className="font-mono text-lg sm:text-xl font-extrabold text-[#0b2545] tabular-nums mt-0.5">
            {formatPhysicsNumber(harmonic.displacementCm, 2)} cm
          </div>
        </div>
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-3.5">
          <div className="text-[11px] font-semibold text-indigo-800">Geschwindigkeit v(t)</div>
          <div className="font-mono text-lg sm:text-xl font-extrabold text-indigo-950 tabular-nums mt-0.5">
            {formatPhysicsNumber(harmonic.velocityCmPerSec, 2)} cm/s
          </div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
          <div className="text-[11px] font-semibold text-amber-800">Beschleunigung a(t)</div>
          <div className="font-mono text-lg sm:text-xl font-extrabold text-amber-950 tabular-nums mt-0.5">
            {formatPhysicsNumber(harmonic.accelerationCmPerSec2, 2)} cm/s²
          </div>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
          <div className="text-[11px] font-semibold text-emerald-800">Periodendauer T · ω</div>
          <div className="font-mono text-lg sm:text-xl font-extrabold text-emerald-950 tabular-nums mt-0.5">
            {formatPhysicsNumber(harmonic.periodSec, 2)} s
          </div>
          <div className="font-mono text-[11px] text-emerald-800 tabular-nums">
            ω = {formatPhysicsNumber(harmonic.omegaRadPerSec, 2)} rad/s
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. Experiment 2 & 3: Federpendel & Fadenpendel (Kapitel 06, 07, 08)        */
/* -------------------------------------------------------------------------- */

function buildSpringCoilPath(topY: number, bottomY: number, centerX: number, coils = 9): string {
  const lead = 12;
  const startY = topY + lead;
  const endY = bottomY - lead;
  const span = Math.max(24, endY - startY);
  const segH = span / (coils * 2);
  let d = `M ${centerX} ${topY} L ${centerX} ${startY}`;
  for (let i = 0; i < coils * 2; i++) {
    const y = startY + (i + 1) * segH;
    const x = i % 2 === 0 ? centerX + 16 : centerX - 16;
    d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  d += ` L ${centerX} ${endY} L ${centerX} ${bottomY}`;
  return d;
}

export function SpringPendulumLab() {
  const [massKg, setMassKg] = useState(DEFAULT_SPRING_PARAMS.massKg);
  const [springD, setSpringD] = useState(DEFAULT_SPRING_PARAMS.springConstantNPerM);
  const [playing, setPlaying] = useState(true);

  const springState = useMemo(
    () => computeSpringPendulum(massKg, springD),
    [massKg, springD]
  );

  const phaseRef = useRef(0);
  const [phase, setPhase] = useState(0);
  const omegaRef = useRef(springState.omegaRadPerSec);

  useEffect(() => {
    omegaRef.current = springState.omegaRadPerSec;
  }, [springState.omegaRadPerSec]);

  useEffect(() => {
    if (!playing) return;
    let rafId = 0;
    let lastTs = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;
      phaseRef.current = (phaseRef.current + dt * omegaRef.current) % (Math.PI * 2);
      setPhase(phaseRef.current);
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [playing]);

  const springTopY = 20;
  const springEquilY = 104;
  const springDispPx = 28 * Math.sin(phase);
  const springBottomY = springEquilY + springDispPx;
  const massBoxSize = 24 + Math.min(18, Math.sqrt(massKg) * 9);

  return (
    <div
      data-no-studio-swipe="true"
      className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 sm:p-6 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div>
          <p className="text-xs font-semibold text-[#0d9488] flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5" />
            <span>Interaktives Experiment 2 · Federpendel &amp; Hookesches Gesetz</span>
          </p>
          <h5 className="font-display text-base sm:text-lg font-bold text-[#0b2545] mt-0.5">
            T = 2π · √(m / D) — Einfluss von Masse m &amp; Federkonstante D
          </h5>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3 min-h-[38px] rounded-xl bg-[#0b2545] text-white text-xs font-semibold cursor-pointer"
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{playing ? 'Pausieren' : 'Animation'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMassKg(DEFAULT_SPRING_PARAMS.massKg);
              setSpringD(DEFAULT_SPRING_PARAMS.springConstantNPerM);
            }}
            className="inline-flex items-center gap-1.5 px-3 min-h-[38px] rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-[#0b2545] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Zurücksetzen</span>
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h6 className="font-display text-base font-bold text-[#0b2545]">
              Vertikales Federpendel
            </h6>
            <p className="text-xs text-slate-500 font-mono">
              T = 2π · √(m / D) · F_R = −D · s
            </p>
          </div>
          <div className="text-right">
            <div className="text-[11px] font-semibold text-slate-500">Periodendauer T</div>
            <div className="font-mono text-xl font-extrabold text-[#0d9488] tabular-nums">
              {formatPhysicsNumber(springState.periodSec, 3)} s
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
          <div className="sm:col-span-5 bg-slate-50 rounded-xl border border-slate-200 p-2">
            <svg
              viewBox="0 0 180 182"
              className="w-full max-h-[168px] mx-auto block"
              role="img"
              aria-label="Animiertes vertikales Federpendel"
            >
              <rect x="44" y="10" width="92" height="10" rx="3" fill="#0b2545" />
              <line x1="26" y1={springEquilY + massBoxSize / 2} x2="154" y2={springEquilY + massBoxSize / 2} stroke="#cbd5e1" strokeWidth="1.2" strokeDasharray="3 3" />
              <path
                d={buildSpringCoilPath(springTopY, springBottomY, 90)}
                fill="none"
                stroke="#0b2545"
                strokeWidth={Math.min(4.2, 1.4 + springD / 22)}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <rect
                x={90 - massBoxSize / 2}
                y={springBottomY}
                width={massBoxSize}
                height={massBoxSize}
                rx="6"
                fill="#0d9488"
                stroke="#0b2545"
                strokeWidth="2"
              />
              <text
                x="90"
                y={springBottomY + massBoxSize / 2 + 3}
                textAnchor="middle"
                fontSize="10"
                fontWeight="700"
                fill="#ffffff"
              >
                m
              </text>
            </svg>
          </div>

          <div className="sm:col-span-7 space-y-3">
            <label className="block space-y-1">
              <div className="flex items-center justify-between text-xs font-bold text-[#0b2545]">
                <span>Masse m</span>
                <span className="font-mono text-[#0d9488] tabular-nums">
                  {formatPhysicsNumber(massKg, 2)} kg
                </span>
              </div>
              <input
                type="range"
                min={0.1}
                max={3.0}
                step={0.05}
                value={massKg}
                aria-label="Masse des Federpendels in Kilogramm"
                onChange={(e) => setMassKg(Number(e.target.value))}
                className="w-full accent-[#0d9488] cursor-pointer"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex items-center justify-between text-xs font-bold text-[#0b2545]">
                <span>Federkonstante D</span>
                <span className="font-mono text-[#0d9488] tabular-nums">
                  {formatPhysicsNumber(springD, 1)} N/m
                </span>
              </div>
              <input
                type="range"
                min={2}
                max={50}
                step={0.5}
                value={springD}
                aria-label="Federkonstante D in Newton pro Meter"
                onChange={(e) => setSpringD(Number(e.target.value))}
                className="w-full accent-[#0d9488] cursor-pointer"
              />
            </label>

            <div className="flex flex-wrap gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  setMassKg(2.0);
                  setSpringD(10);
                }}
                className="px-2.5 min-h-[34px] rounded-lg border border-slate-200 bg-slate-50 hover:bg-emerald-50 text-[11px] font-semibold text-[#0b2545] cursor-pointer"
              >
                4× Masse (m = 2,0 kg → 2·T)
              </button>
              <button
                type="button"
                onClick={() => {
                  setMassKg(0.5);
                  setSpringD(40);
                }}
                className="px-2.5 min-h-[34px] rounded-lg border border-slate-200 bg-slate-50 hover:bg-emerald-50 text-[11px] font-semibold text-[#0b2545] cursor-pointer"
              >
                4× Härte (D = 40 N/m → T/2)
              </button>
              <span className="px-2.5 py-1.5 rounded-lg bg-slate-100 text-[11px] font-mono font-semibold text-slate-700 tabular-nums">
                f = {formatPhysicsNumber(springState.frequencyHz, 2)} Hz
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ThreadPendulumLab() {
  const [lengthM, setLengthM] = useState(DEFAULT_THREAD_PARAMS.lengthM);
  const [gravityMs2, setGravityMs2] = useState(DEFAULT_THREAD_PARAMS.gravityMs2);
  const [playing, setPlaying] = useState(true);

  const threadState = useMemo(
    () => computeThreadPendulum(lengthM, gravityMs2),
    [lengthM, gravityMs2]
  );

  const phaseRef = useRef(0);
  const [phase, setPhase] = useState(0);
  const omegaRef = useRef(threadState.omegaRadPerSec);

  useEffect(() => {
    omegaRef.current = threadState.omegaRadPerSec;
  }, [threadState.omegaRadPerSec]);

  useEffect(() => {
    if (!playing) return;
    let rafId = 0;
    let lastTs = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;
      phaseRef.current = (phaseRef.current + dt * omegaRef.current) % (Math.PI * 2);
      setPhase(phaseRef.current);
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [playing]);

  const threadPivotX = 110;
  const threadPivotY = 20;
  const threadLenPx = 62 + Math.min(82, lengthM * 26);
  const threadAngleRad = ((24 * Math.PI) / 180) * Math.sin(phase);
  const threadBobX = threadPivotX + threadLenPx * Math.sin(threadAngleRad);
  const threadBobY = threadPivotY + threadLenPx * Math.cos(threadAngleRad);

  return (
    <div
      data-no-studio-swipe="true"
      className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 sm:p-6 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div>
          <p className="text-xs font-semibold text-[#d97706] flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5" />
            <span>Interaktives Experiment 3 · Fadenpendel auf Planeten</span>
          </p>
          <h5 className="font-display text-base sm:text-lg font-bold text-[#0b2545] mt-0.5">
            T = 2π · √(l / g) — unabhängig von der Masse m
          </h5>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3 min-h-[38px] rounded-xl bg-[#0b2545] text-white text-xs font-semibold cursor-pointer"
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{playing ? 'Pausieren' : 'Animation'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setLengthM(DEFAULT_THREAD_PARAMS.lengthM);
              setGravityMs2(DEFAULT_THREAD_PARAMS.gravityMs2);
            }}
            className="inline-flex items-center gap-1.5 px-3 min-h-[38px] rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-[#0b2545] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Zurücksetzen</span>
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h6 className="font-display text-base font-bold text-[#0b2545]">
              Fadenpendel (Mathematisches Pendel)
            </h6>
            <p className="text-xs text-slate-500 font-mono">
              T = 2π · √(l / g) · f = {formatPhysicsNumber(threadState.frequencyHz, 2)} Hz
            </p>
          </div>
          <div className="text-right">
            <div className="text-[11px] font-semibold text-slate-500">Periodendauer T</div>
            <div className="font-mono text-xl font-extrabold text-[#d97706] tabular-nums">
              {formatPhysicsNumber(threadState.periodSec, 3)} s
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
          <div className="sm:col-span-5 bg-slate-50 rounded-xl border border-slate-200 p-2">
            <svg
              viewBox="0 0 220 182"
              className="w-full max-h-[168px] mx-auto block"
              role="img"
              aria-label="Animiertes Fadenpendel"
            >
              <rect x="64" y="10" width="92" height="10" rx="3" fill="#0b2545" />
              <line
                x1={threadPivotX}
                y1={threadPivotY}
                x2={threadPivotX}
                y2={threadPivotY + threadLenPx + 14}
                stroke="#cbd5e1"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
              <line
                x1={threadPivotX}
                y1={threadPivotY}
                x2={threadBobX}
                y2={threadBobY}
                stroke="#0b2545"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <circle cx={threadBobX} cy={threadBobY} r="13" fill="#d97706" stroke="#0b2545" strokeWidth="2" />
              <text x={threadBobX} y={threadBobY + 3.5} textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#ffffff">
                m
              </text>
            </svg>
          </div>

          <div className="sm:col-span-7 space-y-3">
            <label className="block space-y-1">
              <div className="flex items-center justify-between text-xs font-bold text-[#0b2545]">
                <span>Fadenlänge l</span>
                <span className="font-mono text-[#d97706] tabular-nums">
                  {formatPhysicsNumber(lengthM, 2)} m
                </span>
              </div>
              <input
                type="range"
                min={0.2}
                max={4.0}
                step={0.05}
                value={lengthM}
                aria-label="Fadenlänge l in Metern"
                onChange={(e) => setLengthM(Number(e.target.value))}
                className="w-full accent-[#d97706] cursor-pointer"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex items-center justify-between text-xs font-bold text-[#0b2545]">
                <span>Fallbeschleunigung g</span>
                <span className="font-mono text-[#d97706] tabular-nums">
                  {formatPhysicsNumber(gravityMs2, 2)} m/s²
                </span>
              </div>
              <input
                type="range"
                min={1.5}
                max={25.0}
                step={0.01}
                value={gravityMs2}
                aria-label="Fallbeschleunigung g in Meter pro Sekunde zum Quadrat"
                onChange={(e) => setGravityMs2(Number(e.target.value))}
                className="w-full accent-[#d97706] cursor-pointer"
              />
            </label>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {GRAVITY_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setGravityMs2(preset.gravityMs2)}
                  className={`px-2.5 min-h-[32px] rounded-lg border text-[11px] font-semibold cursor-pointer ${
                    Math.abs(gravityMs2 - preset.gravityMs2) < 0.05
                      ? 'bg-amber-600 text-white border-amber-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-amber-400'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setLengthM(4.0);
                  setGravityMs2(9.81);
                }}
                className="px-2.5 min-h-[32px] rounded-lg border border-slate-200 bg-slate-50 hover:bg-amber-50 text-[11px] font-semibold text-[#0b2545] cursor-pointer"
              >
                4× Länge → 2·T
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SpringAndThreadPendulumLabs() {
  return (
    <div className="space-y-4">
      <SpringPendulumLab />
      <ThreadPendulumLab />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 6. Mechanische Seilwelle (Kapitel 09)                                      */
/* -------------------------------------------------------------------------- */

export function MechanicalWaveLab() {
  const [playing, setPlaying] = useState(true);
  const [freqHz, setFreqHz] = useState(1.2);
  const [wavelengthM, setWavelengthM] = useState(1.6);
  const [timeSec, setTimeSec] = useState(0);

  useEffect(() => {
    if (!playing) return;
    let rafId = 0;
    let lastTs = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;
      setTimeSec((t) => t + dt);
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [playing]);

  const beadCount = 34;
  const startX = 28;
  const endX = 512;
  const widthPx = endX - startX;
  const wavelengthPx = wavelengthM * 130;
  const waveSpeedMs = wavelengthM * freqHz;

  const beads = Array.from({ length: beadCount }, (_, idx) => {
    const frac = idx / (beadCount - 1);
    const x = startX + frac * widthPx;
    const y = 76 - computeWaveDisplacement(36, wavelengthPx, freqHz, x - startX, timeSec);
    return { idx, x, y };
  });

  const ropePath = beads
    .map((b, idx) => `${idx === 0 ? 'M' : 'L'} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`)
    .join(' ');

  return (
    <div
      data-no-studio-swipe="true"
      className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div>
          <p className="text-xs font-semibold text-[#0d9488]">
            Interaktive Seilwelle · Energie vs. Materietransport
          </p>
          <h5 className="font-display text-base sm:text-lg font-bold text-[#0b2545] mt-0.5">
            Die Störung wandert nach rechts — das gelbe Seilteilchen schwingt nur auf &amp; ab
          </h5>
        </div>

        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          className="inline-flex items-center gap-1.5 px-3.5 min-h-[38px] rounded-xl bg-[#0b2545] text-white text-xs font-semibold cursor-pointer self-start"
        >
          {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          <span>{playing ? 'Anhalten' : 'Welle starten'}</span>
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-3.5 sm:p-4 space-y-3">
        <svg
          viewBox="0 0 540 152"
          className="w-full h-auto block"
          role="img"
          aria-label="Transversale Seilwelle mit lokal schwingenden Teilchen"
        >
          <line x1={startX} y1="76" x2={endX} y2="76" stroke="#cbd5e1" strokeWidth="1.3" strokeDasharray="4 4" />
          {/* Highlighted vertical oscillation guide lines */}
          <line x1={beads[10].x} y1="24" x2={beads[10].x} y2="128" stroke="#fde68a" strokeWidth="4" />
          <line x1={beads[23].x} y1="24" x2={beads[23].x} y2="128" stroke="#ccfbf1" strokeWidth="4" />

          {/* Direction arrow for Energy propagation */}
          <line x1="360" y1="18" x2="486" y2="18" stroke="#0b2545" strokeWidth="2" />
          <polygon points="486,13 496,18 486,23" fill="#0b2545" />
          <text x="424" y="13" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0b2545">
            Energietransport (c = λ · f)
          </text>

          <path d={ropePath} fill="none" stroke="#0b2545" strokeWidth="2.8" strokeLinecap="round" />

          {beads.map((b) => {
            const isAmberMarker = b.idx === 10;
            const isTealMarker = b.idx === 23;
            return (
              <circle
                key={b.idx}
                cx={b.x}
                cy={b.y}
                r={isAmberMarker || isTealMarker ? 6.5 : 3.2}
                fill={isAmberMarker ? '#d97706' : isTealMarker ? '#0d9488' : '#64748b'}
                stroke={isAmberMarker || isTealMarker ? '#ffffff' : 'none'}
                strokeWidth="1.8"
              />
            );
          })}
        </svg>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100 text-xs">
          <label className="space-y-1 block">
            <div className="flex justify-between font-semibold text-[#0b2545]">
              <span>Frequenz f</span>
              <span className="font-mono text-[#0d9488] tabular-nums">
                {formatPhysicsNumber(freqHz, 1)} Hz
              </span>
            </div>
            <input
              type="range"
              min={0.4}
              max={2.5}
              step={0.1}
              value={freqHz}
              aria-label="Wellenfrequenz in Hertz"
              onChange={(e) => setFreqHz(Number(e.target.value))}
              className="w-full accent-[#0d9488] cursor-pointer"
            />
          </label>

          <label className="space-y-1 block">
            <div className="flex justify-between font-semibold text-[#0b2545]">
              <span>Wellenlänge λ</span>
              <span className="font-mono text-[#0d9488] tabular-nums">
                {formatPhysicsNumber(wavelengthM, 1)} m
              </span>
            </div>
            <input
              type="range"
              min={0.8}
              max={2.6}
              step={0.1}
              value={wavelengthM}
              aria-label="Wellenlänge in Metern"
              onChange={(e) => setWavelengthM(Number(e.target.value))}
              className="w-full accent-[#0d9488] cursor-pointer"
            />
          </label>

          <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 flex items-center justify-between">
            <span className="font-semibold text-slate-600">Ausbreitungsgeschw. c</span>
            <span className="font-mono text-sm font-extrabold text-[#0b2545] tabular-nums">
              {formatPhysicsNumber(waveSpeedMs, 2)} m/s
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 7. Mini-Formelsammlung & Kleiner Selbsttest (Kapitel 10)                   */
/* -------------------------------------------------------------------------- */

const MINI_FORMULAS = [
  { size: 'Frequenz', formula: 'f = 1 / T', unit: 'Hz (1/s)', meaning: 'Schwingungen pro Sekunde' },
  { size: 'Periodendauer', formula: 'T = 1 / f', unit: 's', meaning: 'Dauer einer ganzen Schwingung' },
  { size: 'Kreisfrequenz', formula: 'ω = 2π / T = 2πf', unit: 'rad/s', meaning: 'Winkelgeschwindigkeit im Phasenraum' },
  { size: 'Auslenkung', formula: 's(t) = ŝ · sin(ωt)', unit: 'm / cm', meaning: 'Ort zur Zeit t' },
  { size: 'Geschwindigkeit', formula: 'v(t) = ŝ · ω · cos(ωt)', unit: 'm/s / cm/s', meaning: 'Maximal in der Ruhelage (v_max = ŝ·ω)' },
  { size: 'Beschleunigung', formula: 'a(t) = −ω² · s(t)', unit: 'm/s²', meaning: 'Größter Betrag am Umkehrpunkt, 0 in Ruhelage' },
  { size: 'Federpendel (T)', formula: 'T = 2π · √(m / D)', unit: 's', meaning: 'Größere Masse → größeres T · härtere Feder → kleineres T' },
  { size: 'Fadenpendel (T)', formula: 'T = 2π · √(l / g)', unit: 's', meaning: 'Masse m kürzt sich heraus (gilt für kleine Winkel)' },
];

const SELF_CHECK_QUESTIONS = [
  {
    id: 'sc-1',
    prompt: '1. Eine Schwingung dauert T = 0,5 s. Wie groß ist die Frequenz f?',
    options: ['0,5 Hz', '2 Hz', '4 Hz'],
    correctIndex: 1,
    explanation: 'f = 1 / T = 1 / 0,5 s = 2 Hz (zwei volle Schwingungen pro Sekunde).',
  },
  {
    id: 'sc-2',
    prompt: '2. Wo ist die Geschwindigkeit v eines harmonischen Oszillators am größten?',
    options: ['In der Ruhelage', 'Am Umkehrpunkt', 'Überall gleich groß'],
    correctIndex: 0,
    explanation: 'In der Ruhelage ist die gesamte Schwingungsenergie kinetische Energie (v maximal, a = 0). Am Umkehrpunkt gilt v = 0.',
  },
  {
    id: 'sc-3',
    prompt: '3. Die Länge l eines Fadenpendels wird vervierfacht (4·l). Was passiert mit der Periodendauer T?',
    options: ['T vervierfacht sich', 'T halbiert sich', 'T verdoppelt sich'],
    correctIndex: 2,
    explanation: 'Da T = 2π·√(l/g) gilt, wächst T mit der Wurzel aus l: √4 = 2 → T verdoppelt sich.',
  },
];

export function PhysicsFormulaAndSelfTestWidget() {
  const [selected, setSelected] = useState<Record<string, number>>({});

  const answeredCount = Object.keys(selected).length;
  const correctCount = SELF_CHECK_QUESTIONS.filter(
    (q) => selected[q.id] === q.correctIndex
  ).length;

  return (
    <div data-no-studio-swipe="true" className="space-y-5">
      {/* Mini-Formelsammlung */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50/75 p-4 sm:p-5 space-y-3">
        <div>
          <p className="text-xs font-semibold text-[#0d9488]">
            Kompakt-Übersicht · Alle prüfungsrelevanten Gleichungen
          </p>
          <h5 className="font-display text-base sm:text-lg font-bold text-[#0b2545] mt-0.5">
            Mini-Formelsammlung Schwingungen
          </h5>
        </div>

        {/* Mobile Cards */}
        <div className="grid grid-cols-1 gap-2.5 md:hidden">
          {MINI_FORMULAS.map((row) => (
            <div key={row.size} className="rounded-xl border border-slate-200 bg-white p-3 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-xs font-bold text-[#0b2545]">{row.size}</span>
                <span className="text-[11px] font-mono text-slate-500">{row.unit}</span>
              </div>
              <div className="font-mono text-sm font-extrabold text-[#0d9488]">
                {row.formula}
              </div>
              <p className="text-xs text-slate-600">{row.meaning}</p>
            </div>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto bg-white rounded-xl border border-slate-200 px-4">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                <th className="py-2.5 pr-4">Größe</th>
                <th className="py-2.5 px-4">Formel</th>
                <th className="py-2.5 px-4">Einheit</th>
                <th className="py-2.5 pl-4">Bedeutung / Merksatz</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {MINI_FORMULAS.map((row) => (
                <tr key={row.size}>
                  <td className="py-2.5 pr-4 font-display font-bold text-[#0b2545] whitespace-nowrap">
                    {row.size}
                  </td>
                  <td className="py-2.5 px-4 font-mono font-bold text-[#0d9488] whitespace-nowrap">
                    {row.formula}
                  </td>
                  <td className="py-2.5 px-4 font-mono text-xs text-slate-600 whitespace-nowrap">
                    {row.unit}
                  </td>
                  <td className="py-2.5 pl-4 text-slate-700">{row.meaning}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Kleiner Selbsttest */}
      <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-[#0d9488] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Sofort-Check direkt im Lernzettel</span>
            </p>
            <h5 className="font-display text-base sm:text-lg font-bold text-[#0b2545] mt-0.5">
              Kleiner Selbsttest ({answeredCount}/{SELF_CHECK_QUESTIONS.length} beantwortet)
            </h5>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1.5 rounded-xl bg-white border border-emerald-200 font-mono text-xs font-extrabold text-[#0b2545] tabular-nums">
              Punkte: {correctCount}/{SELF_CHECK_QUESTIONS.length}
            </span>
            <button
              type="button"
              onClick={() => setSelected({})}
              className="inline-flex items-center gap-1.5 px-3 min-h-[36px] rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-[#0b2545] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Neu starten</span>
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {SELF_CHECK_QUESTIONS.map((q) => {
            const chosen = selected[q.id];
            const isAnswered = chosen !== undefined;
            const isCorrect = chosen === q.correctIndex;

            return (
              <div
                key={q.id}
                className="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5"
              >
                <div className="font-display text-sm font-bold text-[#0b2545]">
                  {q.prompt}
                </div>
                <div className="flex flex-wrap gap-2">
                  {q.options.map((opt, idx) => {
                    const picked = chosen === idx;
                    const rightOpt = idx === q.correctIndex;
                    let cls =
                      'bg-slate-50 border-slate-200 text-[#0b2545] hover:border-[#0d9488]';
                    if (isAnswered) {
                      if (rightOpt) {
                        cls = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-bold';
                      } else if (picked) {
                        cls = 'bg-rose-50 border-rose-400 text-rose-900 font-semibold';
                      } else {
                        cls = 'bg-slate-50 border-slate-200 text-slate-400';
                      }
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() =>
                          setSelected((prev) => ({ ...prev, [q.id]: idx }))
                        }
                        className={`inline-flex items-center gap-1.5 px-3.5 min-h-[40px] rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${cls}`}
                      >
                        {isAnswered && rightOpt && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        )}
                        {isAnswered && picked && !rightOpt && (
                          <XCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                        )}
                        {!isAnswered && (
                          <HelpCircle className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        )}
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {isAnswered && (
                  <p
                    className={`text-xs leading-relaxed pt-1 ${
                      isCorrect ? 'text-emerald-800' : 'text-rose-800'
                    }`}
                  >
                    <strong>{isCorrect ? 'Richtig!' : 'Nicht ganz:'}</strong>{' '}
                    {q.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
