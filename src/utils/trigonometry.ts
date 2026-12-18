/**
 * Pure, deterministic trigonometry calculations for
 * "Mathematik – Trigonometrie (Teil 1)".
 * Framework-free for fast unit testing with node:test.
 */

export type TrigFunctionId = 'sin' | 'cos' | 'tan';
export type DomainMode = 'rad' | 'deg';

export interface UnitCircleState {
  angleDeg: number;
  angleRad: number;
  exactRadLabel: string | null;
  sinValue: number;
  cosValue: number;
  tanValue: number | null;
  quadrant: 1 | 2 | 3 | 4;
  axisNote: string | null;
}

export interface SpecialAngleEntry {
  deg: number;
  radLabel: string;
  sinLabel: string;
  cosLabel: string;
  tanLabel: string;
}

export interface GeneralSineMetrics {
  a: number;
  b: number;
  c: number;
  d: number;
  amplitude: number;
  period: number;
  minY: number;
  maxY: number;
  primaryZero: number | null;
}

export interface EquationStepSolution {
  hasSolutions: boolean;
  reasonIfNone?: string;
  baseSolutionRad: number | null;
  secondarySolutionRad: number | null;
  symmetryRuleText: string;
  solutionsInDomain: number[];
}

export const SPECIAL_ANGLES: readonly SpecialAngleEntry[] = [
  { deg: 0, radLabel: '0', sinLabel: '0', cosLabel: '1', tanLabel: '0' },
  { deg: 30, radLabel: 'π/6', sinLabel: '1/2', cosLabel: '√3/2', tanLabel: '√3/3' },
  { deg: 45, radLabel: 'π/4', sinLabel: '√2/2', cosLabel: '√2/2', tanLabel: '1' },
  { deg: 60, radLabel: 'π/3', sinLabel: '√3/2', cosLabel: '1/2', tanLabel: '√3' },
  { deg: 90, radLabel: 'π/2', sinLabel: '1', cosLabel: '0', tanLabel: 'n. def.' },
  { deg: 120, radLabel: '2π/3', sinLabel: '√3/2', cosLabel: '-1/2', tanLabel: '-√3' },
  { deg: 135, radLabel: '3π/4', sinLabel: '√2/2', cosLabel: '-√2/2', tanLabel: '-1' },
  { deg: 150, radLabel: '5π/6', sinLabel: '1/2', cosLabel: '-√3/2', tanLabel: '-√3/3' },
  { deg: 180, radLabel: 'π', sinLabel: '0', cosLabel: '-1', tanLabel: '0' },
  { deg: 210, radLabel: '7π/6', sinLabel: '-1/2', cosLabel: '-√3/2', tanLabel: '√3/3' },
  { deg: 225, radLabel: '5π/4', sinLabel: '-√2/2', cosLabel: '-√2/2', tanLabel: '1' },
  { deg: 240, radLabel: '4π/3', sinLabel: '-√3/2', cosLabel: '-1/2', tanLabel: '√3' },
  { deg: 270, radLabel: '3π/2', sinLabel: '-1', cosLabel: '0', tanLabel: 'n. def.' },
  { deg: 300, radLabel: '5π/3', sinLabel: '-√3/2', cosLabel: '1/2', tanLabel: '-√3' },
  { deg: 315, radLabel: '7π/4', sinLabel: '-√2/2', cosLabel: '√2/2', tanLabel: '-1' },
  { deg: 330, radLabel: '11π/6', sinLabel: '-1/2', cosLabel: '√3/2', tanLabel: '-√3/3' },
  { deg: 360, radLabel: '2π', sinLabel: '0', cosLabel: '1', tanLabel: '0' },
];

export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function radToDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

export function normalizeAngleDeg(deg: number): number {
  if (!Number.isFinite(deg)) return 0;
  const mod = ((deg % 360) + 360) % 360;
  return mod;
}

export function formatExactRad(deg: number): string | null {
  const rounded = Math.round(deg);
  if (Math.abs(deg - rounded) > 0.01) return null;
  const norm = ((rounded % 360) + 360) % 360;
  if (rounded === 360) return '2π';
  const match = SPECIAL_ANGLES.find((entry) => entry.deg === norm);
  return match ? match.radLabel : null;
}

export function computeUnitCircleState(angleDegInput: number): UnitCircleState {
  const angleDeg = Math.max(0, Math.min(360, Number.isFinite(angleDegInput) ? angleDegInput : 0));
  const angleRad = degToRad(angleDeg);
  const cosRaw = Math.cos(angleRad);
  const sinRaw = Math.sin(angleRad);
  const cosValue = Math.abs(cosRaw) < 1e-10 ? 0 : cosRaw;
  const sinValue = Math.abs(sinRaw) < 1e-10 ? 0 : sinRaw;
  const tanValue = Math.abs(cosValue) < 1e-4 ? null : sinValue / cosValue;

  const norm = normalizeAngleDeg(angleDeg);
  const quadrant: 1 | 2 | 3 | 4 =
    norm < 90 ? 1 : norm < 180 ? 2 : norm < 270 ? 3 : 4;

  let axisNote: string | null = null;
  if (Math.abs(norm - 0) < 0.01 || Math.abs(norm - 360) < 0.01) {
    axisNote = 'Positive x-Achse (0° / 360°)';
  } else if (Math.abs(norm - 90) < 0.01) {
    axisNote = 'Polstelle von tan(α), da cos(90°) = 0';
  } else if (Math.abs(norm - 180) < 0.01) {
    axisNote = 'Negative x-Achse (180° = π)';
  } else if (Math.abs(norm - 270) < 0.01) {
    axisNote = 'Polstelle von tan(α), da cos(270°) = 0';
  }

  return {
    angleDeg,
    angleRad,
    exactRadLabel: formatExactRad(angleDeg),
    sinValue,
    cosValue,
    tanValue,
    quadrant,
    axisNote,
  };
}

export function computeGeneralSine(
  x: number,
  a: number,
  b: number,
  c: number,
  d: number
): number {
  return a * Math.sin(b * x + c) + d;
}

export function computeGeneralSineMetrics(
  a: number,
  b: number,
  c: number,
  d: number
): GeneralSineMetrics {
  const safeB = Math.abs(b) < 1e-6 ? 1 : b;
  const amplitude = Math.abs(a);
  const period = (2 * Math.PI) / Math.abs(safeB);
  return {
    a,
    b: safeB,
    c,
    d,
    amplitude,
    period,
    minY: d - amplitude,
    maxY: d + amplitude,
    primaryZero: Math.abs(d) < 1e-9 ? -c / safeB : null,
  };
}

/**
 * Solves equations of the form fn(k * x) = target inside [0, 2π[ (rad) or [0, 360°[ (deg).
 */
export function solveGoniometricEquationInDomain(
  fn: TrigFunctionId,
  kInput: number,
  targetInput: number,
  domainMode: DomainMode
): EquationStepSolution {
  const k = Math.max(0.25, Math.min(6, Number.isFinite(kInput) ? kInput : 1));
  const target = Number.isFinite(targetInput) ? targetInput : 0;
  const upperRad = 2 * Math.PI;
  const eps = 1e-7;

  if ((fn === 'sin' || fn === 'cos') && (target < -1 - eps || target > 1 + eps)) {
    return {
      hasSolutions: false,
      reasonIfNone: `Keine Lösung in ℝ, weil der Wertebereich W_f = [−1; 1] ist (${formatTrigNumber(target, 2)} liegt außerhalb).`,
      baseSolutionRad: null,
      secondarySolutionRad: null,
      symmetryRuleText:
        fn === 'sin'
          ? 'Symmetrie: u₂ = π − u₁'
          : 'Symmetrie: u₂ = 2π − u₁',
      solutionsInDomain: [],
    };
  }

  const clampedTarget =
    fn === 'tan' ? target : Math.max(-1, Math.min(1, target));

  let baseU = 0;
  let secondU: number | null = null;
  let periodU = 2 * Math.PI;
  let symmetryRuleText = '';

  if (fn === 'sin') {
    baseU = Math.asin(clampedTarget);
    secondU = Math.PI - baseU;
    periodU = 2 * Math.PI;
    symmetryRuleText =
      domainMode === 'deg'
        ? 'Sinus-Symmetrie: u₂ = 180° − u₁, Periode + k·360°'
        : 'Sinus-Symmetrie: u₂ = π − u₁, Periode + k·2π';
  } else if (fn === 'cos') {
    baseU = Math.acos(clampedTarget);
    secondU = 2 * Math.PI - baseU;
    periodU = 2 * Math.PI;
    symmetryRuleText =
      domainMode === 'deg'
        ? 'Cosinus-Symmetrie: u₂ = 360° − u₁ (bzw. −u₁), Periode + k·360°'
        : 'Cosinus-Symmetrie: u₂ = 2π − u₁ (bzw. −u₁), Periode + k·2π';
  } else {
    baseU = Math.atan(clampedTarget);
    secondU = null;
    periodU = Math.PI;
    symmetryRuleText =
      domainMode === 'deg'
        ? 'Tangens: Nur 1 Grundlösung, alle weiteren im Abstand + k·180°'
        : 'Tangens: Nur 1 Grundlösung, alle weiteren im Abstand + k·π';
  }

  const rawX: number[] = [];
  const candidates = secondU === null ? [baseU] : [baseU, secondU];
  const minStep = -4;
  const maxStep = Math.ceil((k * upperRad) / periodU) + 4;

  for (const u0 of candidates) {
    for (let n = minStep; n <= maxStep; n += 1) {
      const xRad = (u0 + n * periodU) / k;
      if (xRad >= -eps && xRad < upperRad - eps) {
        const cleanRad = Math.abs(xRad) < eps ? 0 : xRad;
        if (!rawX.some((prev) => Math.abs(prev - cleanRad) < 1e-4)) {
          rawX.push(cleanRad);
        }
      }
    }
  }

  rawX.sort((a, b) => a - b);

  const solutionsInDomain =
    domainMode === 'deg' ? rawX.map((r) => radToDeg(r)) : rawX;

  return {
    hasSolutions: solutionsInDomain.length > 0,
    baseSolutionRad: baseU,
    secondarySolutionRad: secondU,
    symmetryRuleText,
    solutionsInDomain,
  };
}

export function formatTrigNumber(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '0';
  const rounded = Number(value.toFixed(decimals));
  const safe = Object.is(rounded, -0) ? 0 : rounded;
  return safe.toFixed(decimals).replace('.', ',');
}
