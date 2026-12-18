import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { parseRichMathSegments, renderKatexToHtml } from './richMathParser.ts';

describe('richMathParser & KaTeX rendering', () => {
  it('leaves plain German sentences untouched without extra segments', () => {
    const segs = parseRichMathSegments('Eine mechanische Schwingung hat T = 0,5 s.');
    assert.deepEqual(segs, [
      { type: 'text', content: 'Eine mechanische Schwingung hat T = 0,5 s.' },
    ]);
  });

  it('splits inline math and block aligned math cleanly', () => {
    const input =
      'Löse $\\frac{\\sin(x)}{\\cos(x)} = 1$ Schritt für Schritt:\n$$\\begin{aligned} \\tan(x) &= 1 \\\\ x_1 &= \\frac{\\pi}{4} \\end{aligned}$$\nFertig.';
    const segs = parseRichMathSegments(input);
    assert.equal(segs.length, 5);
    assert.equal(segs[0].type, 'text');
    assert.deepEqual(segs[1], { type: 'inline-math', content: '\\frac{\\sin(x)}{\\cos(x)} = 1' });
    assert.equal(segs[2].type, 'text');
    assert.equal(segs[3].type, 'block-math');
    assert.ok(segs[3].content.includes('\\begin{aligned}'));
    assert.deepEqual(segs[4], { type: 'text', content: '\nFertig.' });
  });

  it('keeps unmatched dollar signs safe as plain text', () => {
    const segs = parseRichMathSegments('Preis: 5 $ ohne Schlusszeichen.');
    assert.deepEqual(segs, [
      { type: 'text', content: 'Preis: 5 ' },
      { type: 'text', content: '$ ohne Schlusszeichen.' },
    ]);
  });

  it('renders genuine horizontal fraction bars and aligned lines via KaTeX', () => {
    const fracHtml = renderKatexToHtml('\\frac{\\sin(\\alpha)}{\\cos(\\alpha)}', false);
    assert.ok(fracHtml.includes('class="katex"'));
    assert.ok(fracHtml.includes('mfrac'), 'Expected KaTeX horizontal fraction class');

    const alignedHtml = renderKatexToHtml(
      '\\begin{aligned} 2\\sin^2(x) &= 3\\cos(x) + 3 \\\\ \\cos(x) &= -\\frac{1}{2} \\end{aligned}',
      true
    );
    assert.ok(alignedHtml.includes('katex-display'));
    assert.ok(alignedHtml.includes('mtable'));
    assert.ok(alignedHtml.includes('mfrac'));
  });
});
