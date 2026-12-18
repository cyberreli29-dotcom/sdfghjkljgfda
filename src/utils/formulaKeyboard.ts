/**
 * Pure helpers for the Custom Formula & Unit Keyboard used in Physics & Math
 * open-question practice tests, plus Unicode-aware answer normalization.
 */

export type FormulaKeyboardPreset = 'physics' | 'math_trig';

export interface FormulaKeyDef {
  id: string;
  label: string;
  insertText: string;
  /** Optional cursor offset from end of inserted text (negative moves inside parens). */
  cursorOffset?: number;
  title?: string;
}

export interface FormulaKeyGroup {
  id: string;
  label: string;
  keys: FormulaKeyDef[];
}

export function resolveFormulaKeyboardPreset(
  unitId?: string
): FormulaKeyboardPreset | null {
  if (!unitId) return null;
  if (unitId.startsWith('physik-')) return 'physics';
  if (unitId.startsWith('mathe-')) return 'math_trig';
  return null;
}

export const PHYSICS_KEYBOARD_GROUPS: readonly FormulaKeyGroup[] = [
  {
    id: 'units',
    label: 'Einheiten',
    keys: [
      { id: 'u-s', label: 's', insertText: ' s' },
      { id: 'u-m', label: 'm', insertText: ' m' },
      { id: 'u-cm', label: 'cm', insertText: ' cm' },
      { id: 'u-kg', label: 'kg', insertText: ' kg' },
      { id: 'u-hz', label: 'Hz', insertText: ' Hz' },
      { id: 'u-rads', label: 'rad/s', insertText: ' rad/s' },
      { id: 'u-ms', label: 'm/s', insertText: ' m/s' },
      { id: 'u-cms', label: 'cm/s', insertText: ' cm/s' },
      { id: 'u-ms2', label: 'm/s²', insertText: ' m/s²' },
      { id: 'u-cms2', label: 'cm/s²', insertText: ' cm/s²' },
      { id: 'u-n', label: 'N', insertText: ' N' },
      { id: 'u-nm', label: 'N/m', insertText: ' N/m' },
    ],
  },
  {
    id: 'symbols',
    label: 'Größen & Zeichen',
    keys: [
      { id: 's-omega', label: 'ω', insertText: 'ω', title: 'Kreisfrequenz Omega' },
      { id: 's-pi', label: 'π', insertText: 'π', title: 'Kreiszahl Pi' },
      { id: 's-shat', label: 'ŝ', insertText: 'ŝ', title: 'Amplitude s Dach' },
      { id: 's-lambda', label: 'λ', insertText: 'λ', title: 'Wellenlänge Lambda' },
      { id: 's-theta', label: 'θ', insertText: 'θ', title: 'Auslenkwinkel Theta' },
      { id: 's-phi', label: 'φ', insertText: 'φ', title: 'Phasenwinkel Phi' },
      { id: 's-sqrt', label: '√( )', insertText: '√()', cursorOffset: -1, title: 'Quadratwurzel' },
      { id: 's-sq', label: '²', insertText: '²', title: 'Quadrat' },
      { id: 's-dot', label: '·', insertText: ' · ' },
      { id: 's-minus', label: '−', insertText: ' − ' },
      { id: 's-approx', label: '≈', insertText: ' ≈ ' },
      { id: 's-prop', label: '∝', insertText: ' ∝ ' },
      { id: 's-deg', label: '°', insertText: '°' },
      { id: 's-fr', label: 'F_R', insertText: 'F_R' },
      { id: 's-vmax', label: 'v_max', insertText: 'v_max' },
      { id: 's-amax', label: 'a_max', insertText: 'a_max' },
    ],
  },
  {
    id: 'templates',
    label: 'Formel-Bausteine',
    keys: [
      { id: 'f-ft', label: 'f = 1/T', insertText: 'f = 1 / T' },
      { id: 'f-tf', label: 'T = 1/f', insertText: 'T = 1 / f' },
      { id: 'f-omega', label: 'ω = 2π·f', insertText: 'ω = 2π · f' },
      { id: 'f-st', label: 's(t) = ŝ·sin(ω·t)', insertText: 's(t) = ŝ · sin(ω · t)' },
      { id: 'f-vt', label: 'v(t) = ŝ·ω·cos(ω·t)', insertText: 'v(t) = ŝ · ω · cos(ω · t)' },
      { id: 'f-at', label: 'a(t) = −ω²·s', insertText: 'a(t) = −ω² · s' },
      { id: 'f-hooke', label: 'F_R = −D·s', insertText: 'F_R = −D · s' },
      { id: 'f-spring', label: 'T = 2π·√(m/D)', insertText: 'T = 2π · √(m / D)' },
      { id: 'f-thread', label: 'T = 2π·√(l/g)', insertText: 'T = 2π · √(l / g)' },
      { id: 'f-wave', label: 'c = λ·f', insertText: 'c = λ · f' },
      { id: 'f-g', label: 'g = 9,81 m/s²', insertText: 'g = 9,81 m/s²' },
    ],
  },
];

export const MATH_TRIG_KEYBOARD_GROUPS: readonly FormulaKeyGroup[] = [
  {
    id: 'angles',
    label: 'Winkel & Bogenmaß',
    keys: [
      { id: 'm-pi', label: 'π', insertText: 'π' },
      { id: 'm-pi2', label: 'π/2', insertText: 'π/2' },
      { id: 'm-pi3', label: 'π/3', insertText: 'π/3' },
      { id: 'm-pi4', label: 'π/4', insertText: 'π/4' },
      { id: 'm-pi6', label: 'π/6', insertText: 'π/6' },
      { id: 'm-2pi', label: '2π', insertText: '2π' },
      { id: 'm-deg', label: '°', insertText: '°' },
      { id: 'm-alpha', label: 'α', insertText: 'α' },
      { id: 'm-beta', label: 'β', insertText: 'β' },
      { id: 'm-phi', label: 'φ', insertText: 'φ' },
      { id: 'm-k2pi', label: '+ k·2π', insertText: ' + k·2π' },
      { id: 'm-kpi', label: '+ k·π', insertText: ' + k·π' },
      { id: 'm-rad-int', label: '[0; 2π[', insertText: '[0; 2π[' },
      { id: 'm-deg-int', label: '[0; 360°[', insertText: '[0; 360°[' },
    ],
  },
  {
    id: 'funcs',
    label: 'Funktionen & Zeichen',
    keys: [
      { id: 'mf-sin', label: 'sin( )', insertText: 'sin()', cursorOffset: -1 },
      { id: 'mf-cos', label: 'cos( )', insertText: 'cos()', cursorOffset: -1 },
      { id: 'mf-tan', label: 'tan( )', insertText: 'tan()', cursorOffset: -1 },
      { id: 'mf-asin', label: 'arcsin( )', insertText: 'arcsin()', cursorOffset: -1 },
      { id: 'mf-acos', label: 'arccos( )', insertText: 'arccos()', cursorOffset: -1 },
      { id: 'mf-atan', label: 'arctan( )', insertText: 'arctan()', cursorOffset: -1 },
      { id: 'mf-sqrt', label: '√( )', insertText: '√()', cursorOffset: -1 },
      { id: 'mf-sqrt2', label: '√2/2', insertText: '√2/2' },
      { id: 'mf-sqrt3', label: '√3', insertText: '√3' },
      { id: 'mf-sq', label: '²', insertText: '²' },
      { id: 'mf-pm', label: '±', insertText: '±' },
      { id: 'mf-approx', label: '≈', insertText: ' ≈ ' },
      { id: 'mf-dot', label: '·', insertText: ' · ' },
      { id: 'mf-minus', label: '−', insertText: ' − ' },
      { id: 'mf-neq', label: '≠', insertText: ' ≠ ' },
      { id: 'mf-in-z', label: 'k ∈ ℤ', insertText: 'k ∈ ℤ' },
    ],
  },
  {
    id: 'formulas',
    label: 'Sätze & Symmetrie',
    keys: [
      { id: 'mt-pyth', label: 'sin² + cos² = 1', insertText: 'sin²(α) + cos²(α) = 1' },
      { id: 'mt-tan', label: 'tan = sin/cos', insertText: 'tan(x) = sin(x) / cos(x)' },
      { id: 'mt-sin-sym', label: 'x₂ = π − x₁', insertText: 'x₂ = π − x₁' },
      { id: 'mt-cos-sym', label: 'x₂ = 2π − x₁', insertText: 'x₂ = 2π − x₁' },
      { id: 'mt-period', label: 'p = 2π/b', insertText: 'p = 2π / b' },
      { id: 'mt-zero', label: 'x₀ = −c/b', insertText: 'x₀ = −c / b' },
      {
        id: 'mt-sum-sin',
        label: 'sin(α±β)',
        insertText: 'sin(α ± β) = sin(α)·cos(β) ± cos(α)·sin(β)',
      },
      {
        id: 'mt-sum-cos',
        label: 'cos(α±β)',
        insertText: 'cos(α ± β) = cos(α)·cos(β) ∓ sin(α)·sin(β)',
      },
      {
        id: 'mt-dbl-sin',
        label: 'sin(2x)',
        insertText: 'sin(2x) = 2·sin(x)·cos(x)',
      },
      {
        id: 'mt-dbl-cos',
        label: 'cos(2x)',
        insertText: 'cos(2x) = cos²(x) − sin²(x)',
      },
      {
        id: 'mt-lset',
        label: 'L = { }',
        insertText: 'L = {}',
        cursorOffset: -1,
      },
    ],
  },
];

export function getKeyboardGroupsForPreset(
  preset: FormulaKeyboardPreset
): readonly FormulaKeyGroup[] {
  return preset === 'physics'
    ? PHYSICS_KEYBOARD_GROUPS
    : MATH_TRIG_KEYBOARD_GROUPS;
}

export function insertTokenAtSelection(
  currentText: string,
  selectionStart: number,
  selectionEnd: number,
  insertText: string,
  cursorOffset = 0
): { nextText: string; nextCursor: number } {
  const safeStart = Math.max(0, Math.min(selectionStart, currentText.length));
  const safeEnd = Math.max(safeStart, Math.min(selectionEnd, currentText.length));
  const before = currentText.slice(0, safeStart);
  const after = currentText.slice(safeEnd);
  const nextText = `${before}${insertText}${after}`;
  const rawCursor = safeStart + insertText.length + cursorOffset;
  const nextCursor = Math.max(0, Math.min(rawCursor, nextText.length));
  return { nextText, nextCursor };
}

export function deleteAtSelection(
  currentText: string,
  selectionStart: number,
  selectionEnd: number
): { nextText: string; nextCursor: number } {
  const safeStart = Math.max(0, Math.min(selectionStart, currentText.length));
  const safeEnd = Math.max(safeStart, Math.min(selectionEnd, currentText.length));

  if (safeEnd > safeStart) {
    return {
      nextText: `${currentText.slice(0, safeStart)}${currentText.slice(safeEnd)}`,
      nextCursor: safeStart,
    };
  }
  if (safeStart === 0) {
    return { nextText: currentText, nextCursor: 0 };
  }
  return {
    nextText: `${currentText.slice(0, safeStart - 1)}${currentText.slice(safeStart)}`,
    nextCursor: safeStart - 1,
  };
}

/**
 * Normalizes German text as well as Greek/math Unicode symbols inserted by the
 * Custom Formula Keyboard so automatic keyword grading recognizes both typed
 * plain text ("4pi", "omega", "alpha") and symbol notation ("4π", "ω", "α").
 */
export function normalizeOpenAnswerText(input: string): string {
  return input
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/²/g, '2')
    .replace(/π/g, 'pi')
    .replace(/ω/g, 'omega')
    .replace(/λ/g, 'lambda')
    .replace(/α/g, 'alpha')
    .replace(/β/g, 'beta')
    .replace(/φ/g, 'phi')
    .replace(/θ/g, 'theta')
    .replace(/ŝ/g, 's')
    .replace(/√/g, 'wurzel ')
    .replace(/−/g, '-')
    .replace(/·/g, ' ')
    .replace(/°/g, ' deg ')
    .replace(/₁/g, '1')
    .replace(/₂/g, '2')
    .replace(/₀/g, '0')
    .replace(/[^a-z0-9+\-\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
