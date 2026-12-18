import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { parsePptxPresentation } from './pptxImporter';
import { buildPptxArrayBuffer, type PptxMediaAsset } from './slideExporter';
import type { ResolvedPowerPointSlide } from './unitSlides';

describe('slideExporter (OOXML .pptx Builder & Round-Trip Compatibility)', () => {
  it('builds a valid .pptx archive that round-trips cleanly through parsePptxPresentation', async () => {
    const tinyPngBytes = Uint8Array.from(
      Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
        'base64'
      )
    );

    const slides: ResolvedPowerPointSlide[] = [
      {
        id: 'sl-1',
        slideNumber: 1,
        title: 'Knochenbau & Compacta',
        bullets: ['Trabekel folgen den Belastungslinien'],
        kind: 'image',
      },
      {
        id: 'sl-2',
        slideNumber: 2,
        title: 'Sinuskurve & Amplitude',
        subtitle: 'Harmonische Schwingung',
        bullets: ['y(t) = A · sin(ω·t)', 'Periode T = 1 / f'],
        memoryHook: 'Je größer f, desto kürzer T.',
        kind: 'chapter',
      },
    ];

    const media = new Map<string, PptxMediaAsset>([
      ['sl-1', { bytes: tinyPngBytes, ext: 'png', mime: 'image/png' }],
    ]);

    const pptxBuffer = await buildPptxArrayBuffer(
      slides,
      'Testpräsentation',
      'Physik',
      media
    );
    assert.ok(pptxBuffer.byteLength > 200);

    const parsed = await parsePptxPresentation(pptxBuffer);
    assert.equal(parsed.slides.length, 2);
    assert.ok(Math.abs(parsed.aspectRatio - 16 / 9) < 0.01);

    assert.equal(parsed.slides[0].title, 'Knochenbau & Compacta');
    assert.equal(parsed.slides[0].images.length, 1);
    assert.ok(parsed.slides[0].images[0].dataUrl.startsWith('data:image/png;base64,'));

    assert.equal(parsed.slides[1].title, 'Sinuskurve & Amplitude');
    assert.ok(
      parsed.slides[1].textBlocks.some((tb) =>
        tb.lines.some((line) => line.includes('Merksatz'))
      )
    );
  });
});
