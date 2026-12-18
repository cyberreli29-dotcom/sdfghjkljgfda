import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CURATED_TESTS } from '../constants/tests';
import { extractUnitSummaryImages, resolveUnitPowerPointSlides } from './unitSlides';

describe('unitSlides (Universal PowerPoint Slide & Image Resolver)', () => {
  it('resolves native slide decks cleanly for Anatomie units', () => {
    const bones = CURATED_TESTS.find((t) => t.id === 'anatomie-knochen-1');
    assert.ok(bones);
    const slides = resolveUnitPowerPointSlides(bones);
    assert.ok(slides.length >= 10);
    assert.equal(slides[0].kind, 'image');
    assert.ok(slides[0].imageUrl);
  });

  it('derives structured PowerPoint slides for units without raw slide PNGs (Physik & Mathe)', () => {
    const physics = CURATED_TESTS.find((t) => t.id === 'physik-schwingungen-1');
    const math = CURATED_TESTS.find((t) => t.id === 'mathe-trigonometrie-1');
    assert.ok(physics && math);

    const physSlides = resolveUnitPowerPointSlides(physics);
    const mathSlides = resolveUnitPowerPointSlides(math);
    assert.ok(physSlides.length >= 5);
    assert.ok(mathSlides.length >= 5);
    assert.equal(physSlides[0].slideNumber, 1);
    assert.ok(physSlides.some((s) => s.bullets.length > 0));
  });

  it('deduplicates extracted images across slides and summary sections', () => {
    const heart = CURATED_TESTS.find((t) => t.id === 'anatomie-herz-4');
    assert.ok(heart);
    const imgs = extractUnitSummaryImages(heart);
    assert.ok(imgs.length >= 3);
    const urls = imgs.map((i) => i.imageUrl);
    assert.equal(new Set(urls).size, urls.length);
  });
});
