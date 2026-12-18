import test from 'node:test';
import assert from 'node:assert/strict';
import {
  deleteAtSelection,
  getKeyboardGroupsForPreset,
  insertTokenAtSelection,
  normalizeOpenAnswerText,
  resolveFormulaKeyboardPreset,
} from './formulaKeyboard';

test('resolveFormulaKeyboardPreset detects physics and math units cleanly', () => {
  assert.equal(resolveFormulaKeyboardPreset('physik-schwingungen-1'), 'physics');
  assert.equal(resolveFormulaKeyboardPreset('mathe-trigonometrie-1'), 'math_trig');
  assert.equal(resolveFormulaKeyboardPreset('anatomie-knochen-1'), null);
  assert.equal(resolveFormulaKeyboardPreset(undefined), null);
});

test('insertTokenAtSelection inserts at cursor and positions caret inside parentheses', () => {
  const step1 = insertTokenAtSelection('T = 2π · ', 9, 9, '√()', -1);
  assert.equal(step1.nextText, 'T = 2π · √()');
  assert.equal(step1.nextCursor, 11);

  const step2 = insertTokenAtSelection(step1.nextText, step1.nextCursor, step1.nextCursor, 'm / D');
  assert.equal(step2.nextText, 'T = 2π · √(m / D)');
  assert.equal(step2.nextCursor, 16);
});

test('insertTokenAtSelection replaces selected range and deleteAtSelection handles both single and range', () => {
  const replaced = insertTokenAtSelection('sin(x) = 0', 4, 5, '2x');
  assert.equal(replaced.nextText, 'sin(2x) = 0');
  assert.equal(replaced.nextCursor, 6);

  const delSingle = deleteAtSelection('sin(2x)', 6, 6);
  assert.equal(delSingle.nextText, 'sin(2)');
  assert.equal(delSingle.nextCursor, 5);

  const delRange = deleteAtSelection('sin(2x)', 4, 6);
  assert.equal(delRange.nextText, 'sin()');
  assert.equal(delRange.nextCursor, 4);
});

test('normalizeOpenAnswerText maps Greek symbols, root, superscripts and German umlauts cleanly', () => {
  assert.equal(normalizeOpenAnswerText('ω = 4π ≈ 12,57 rad/s'), 'omega 4pi 12 57 rad s');
  assert.equal(normalizeOpenAnswerText('sin²(α) + cos²(α) = 1'), 'sin2 alpha + cos2 alpha 1');
  assert.equal(normalizeOpenAnswerText('√(m / D) · −ŝ'), 'wurzel m d -s');
  assert.equal(normalizeOpenAnswerText('x₂ = π − x₁ = 5π/6'), 'x2 pi - x1 5pi 6');
});

test('keyboard groups contain expected physics units and trigonometry functions', () => {
  const physLabels = getKeyboardGroupsForPreset('physics')
    .flatMap((g) => g.keys)
    .map((k) => k.label);
  assert.ok(physLabels.includes('rad/s'));
  assert.ok(physLabels.includes('m/s²'));
  assert.ok(physLabels.includes('N/m'));
  assert.ok(physLabels.includes('T = 2π·√(m/D)'));

  const trigLabels = getKeyboardGroupsForPreset('math_trig')
    .flatMap((g) => g.keys)
    .map((k) => k.label);
  assert.ok(trigLabels.includes('π/6'));
  assert.ok(trigLabels.includes('arcsin( )'));
  assert.ok(trigLabels.includes('sin² + cos² = 1'));
});
