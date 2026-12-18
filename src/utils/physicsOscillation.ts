/**
 * Pure, deterministic physics calculations for Mechanical Oscillations & Waves
 * ("Physik – Mechanische Schwingungen").
 * Kept framework-free for unit testing with node:test.
 */

export interface HarmonicParams {
  amplitudeCm: number;
  freqHz: number;
  timeSec: number;
}

export interface HarmonicState {
  amplitudeCm: number;
  freqHz: number;
  timeSec: number;
  periodSec: number;
  omegaRadPerSec: number;
  phaseRad: number;
  displacementCm: number;
  velocityCmPerSec: number;
  accelerationCmPerSec2: number;
  maxVelocityCmPerSec: number;
  maxAccelerationCmPerSec2: number;
}

export interface SpringPendulumParams {
  massKg: number;
  springConstantNPerM: number;
}

export interface SpringPendulumState {
  massKg: number;
  springConstantNPerM: number;
  periodSec: number;
  frequencyHz: number;
  omegaRadPerSec: number;
  restoringForcePerCmN: number;
}

export interface ThreadPendulumParams {
  lengthM: number;
  gravityMs2: number;
}

export interface ThreadPendulumState {
  lengthM: number;
  gravityMs2: number;
  periodSec: number;
  frequencyHz: number;
  omegaRadPerSec: number;
}

export const DEFAULT_HARMONIC_PARAMS: HarmonicParams = {
  amplitudeCm: 1.5,
  freqHz: 2.0,
  timeSec: 1.85,
};

export const DEFAULT_SPRING_PARAMS: SpringPendulumParams = {
  massKg: 0.5,
  springConstantNPerM: 10,
};

export const DEFAULT_THREAD_PARAMS: ThreadPendulumParams = {
  lengthM: 1.0,
  gravityMs2: 9.81,
};

export const GRAVITY_PRESETS = [
  { id: 'earth', label: 'Erde', gravityMs2: 9.81 },
  { id: 'moon', label: 'Mond', gravityMs2: 1.62 },
  { id: 'mars', label: 'Mars', gravityMs2: 3.71 },
  { id: 'jupiter', label: 'Jupiter', gravityMs2: 24.79 },
] as const;

function clampFinite(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.max(min, Math.min(max, value));
}

export function computeHarmonicState(
  amplitudeCm: number,
  freqHz: number,
  timeSec: number
): HarmonicState {
  const safeAmp = clampFinite(amplitudeCm, 0.1, 10, DEFAULT_HARMONIC_PARAMS.amplitudeCm);
  const safeFreq = clampFinite(freqHz, 0.1, 10, DEFAULT_HARMONIC_PARAMS.freqHz);
  const safeTime = clampFinite(timeSec, 0, 120, DEFAULT_HARMONIC_PARAMS.timeSec);

  const periodSec = 1 / safeFreq;
  const omegaRadPerSec = 2 * Math.PI * safeFreq;
  const phaseRad = omegaRadPerSec * safeTime;
  const displacementCm = safeAmp * Math.sin(phaseRad);
  const velocityCmPerSec = safeAmp * omegaRadPerSec * Math.cos(phaseRad);
  const accelerationCmPerSec2 = -(omegaRadPerSec * omegaRadPerSec) * displacementCm;

  return {
    amplitudeCm: safeAmp,
    freqHz: safeFreq,
    timeSec: safeTime,
    periodSec,
    omegaRadPerSec,
    phaseRad,
    displacementCm,
    velocityCmPerSec,
    accelerationCmPerSec2,
    maxVelocityCmPerSec: safeAmp * omegaRadPerSec,
    maxAccelerationCmPerSec2: safeAmp * omegaRadPerSec * omegaRadPerSec,
  };
}

export function computeSpringPendulum(
  massKg: number,
  springConstantNPerM: number
): SpringPendulumState {
  const safeMass = clampFinite(massKg, 0.05, 25, DEFAULT_SPRING_PARAMS.massKg);
  const safeD = clampFinite(
    springConstantNPerM,
    0.5,
    250,
    DEFAULT_SPRING_PARAMS.springConstantNPerM
  );
  const omegaRadPerSec = Math.sqrt(safeD / safeMass);
  const periodSec = 2 * Math.PI * Math.sqrt(safeMass / safeD);
  const frequencyHz = 1 / periodSec;

  return {
    massKg: safeMass,
    springConstantNPerM: safeD,
    periodSec,
    frequencyHz,
    omegaRadPerSec,
    restoringForcePerCmN: safeD * 0.01,
  };
}

export function computeThreadPendulum(
  lengthM: number,
  gravityMs2: number
): ThreadPendulumState {
  const safeLength = clampFinite(lengthM, 0.05, 10, DEFAULT_THREAD_PARAMS.lengthM);
  const safeGravity = clampFinite(gravityMs2, 0.5, 40, DEFAULT_THREAD_PARAMS.gravityMs2);
  const omegaRadPerSec = Math.sqrt(safeGravity / safeLength);
  const periodSec = 2 * Math.PI * Math.sqrt(safeLength / safeGravity);
  const frequencyHz = 1 / periodSec;

  return {
    lengthM: safeLength,
    gravityMs2: safeGravity,
    periodSec,
    frequencyHz,
    omegaRadPerSec,
  };
}

export function computeDampedDisplacement(
  amplitudeCm: number,
  freqHz: number,
  dampingFactor: number,
  timeSec: number
): number {
  const safeAmp = clampFinite(amplitudeCm, 0, 10, 1.5);
  const safeFreq = clampFinite(freqHz, 0.1, 10, 1.5);
  const safeDamp = clampFinite(dampingFactor, 0, 5, 0.5);
  const safeT = clampFinite(timeSec, 0, 120, 0);
  return (
    safeAmp *
    Math.exp(-safeDamp * safeT) *
    Math.sin(2 * Math.PI * safeFreq * safeT)
  );
}

export function computeNonHarmonicSawtooth(
  amplitudeCm: number,
  freqHz: number,
  timeSec: number
): number {
  const safeAmp = clampFinite(amplitudeCm, 0, 10, 1.5);
  const safeFreq = clampFinite(freqHz, 0.1, 10, 1.5);
  const safeT = clampFinite(timeSec, 0, 120, 0);
  const omega = 2 * Math.PI * safeFreq;
  // Triangle-ish / clipped harmonic with strong 3rd harmonic for crisp visual contrast
  return (
    safeAmp *
    (0.78 * Math.sin(omega * safeT) + 0.34 * Math.sin(3 * omega * safeT))
  );
}

export function computeWaveDisplacement(
  amplitude: number,
  wavelength: number,
  freqHz: number,
  x: number,
  timeSec: number
): number {
  const safeAmp = clampFinite(amplitude, 0, 100, 24);
  const safeLambda = clampFinite(wavelength, 1, 1000, 140);
  const safeFreq = clampFinite(freqHz, 0.1, 10, 1.0);
  const safeT = clampFinite(timeSec, 0, 1000, 0);
  return safeAmp * Math.sin(2 * Math.PI * (x / safeLambda - safeFreq * safeT));
}

export function formatPhysicsNumber(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '0';
  const rounded = Number(value.toFixed(decimals));
  const safe = Object.is(rounded, -0) ? 0 : rounded;
  return safe.toFixed(decimals).replace('.', ',');
}
