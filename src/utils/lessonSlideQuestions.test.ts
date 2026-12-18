import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildLiveQuizDeckFromSlides,
  generateThreeQuestionsForSlide,
} from './lessonSlideQuestions';
import type { ResolvedPowerPointSlide } from './unitSlides';

const SAMPLE_SLIDES: ResolvedPowerPointSlide[] = [
  {
    id: 'sl-1',
    slideNumber: 1,
    title: 'Aufbau des Röhrenknochens',
    subtitle: 'Epiphyse, Metaphyse und Diaphyse',
    bullets: [
      'Diaphyse: Langer Knochenschaft aus dichter Kompakta mit Markhöhle',
      'Epiphyse: Verdickte Knochenenden mit schwammartiger Spongiosa',
      'Periost: Schmerzempfindliche Knochenhaut für Wachstum und Ernährung',
    ],
    memoryHook: 'Epiphyse außen/Ende – Diaphyse dazwischen als Schaft',
    kind: 'image',
  },
  {
    id: 'sl-2',
    slideNumber: 2,
    title: 'Knochenzellen und Umbau',
    subtitle: 'Aufbau, Erhalt und Abbau',
    bullets: [
      'Osteoblasten: Bilden neue Knochenmatrix',
      'Osteoklasten: Bauen alte Knochensubstanz gezielt ab',
    ],
    kind: 'chapter',
  },
  {
    id: 'sl-3',
    slideNumber: 3,
    title: 'Minimalfolie',
    bullets: [],
    kind: 'image',
  },
];

test('generateThreeQuestionsForSlide always returns 3 distinct 4-option questions per slide', () => {
  for (const slide of SAMPLE_SLIDES) {
    const qs = generateThreeQuestionsForSlide({
      slide,
      allSlides: SAMPLE_SLIDES,
      unitTitle: 'Knochenlehre',
      subjectLabel: 'Anatomie',
    });
    assert.equal(qs.length, 3);
    const prompts = new Set(qs.map((q) => q.prompt));
    assert.equal(prompts.size, 3);
    for (const q of qs) {
      assert.equal(q.slideNumber, slide.slideNumber);
      assert.equal(q.options.length, 4);
      assert.ok(q.correctIndex >= 0 && q.correctIndex <= 3);
      assert.ok(q.explanation.length > 5);
      assert.equal(new Set(q.options).size, 4);
    }
  }
});

test('generateThreeQuestionsForSlide prioritizes custom teacher questions for that slide', () => {
  const qs = generateThreeQuestionsForSlide({
    slide: SAMPLE_SLIDES[0],
    allSlides: SAMPLE_SLIDES,
    unitTitle: 'Knochenlehre',
    subjectLabel: 'Anatomie',
    customQuestions: [
      {
        id: 'custom-1',
        slideNumber: 1,
        prompt: 'Welche Struktur versorgt den Knochen von außen?',
        options: ['Periost', 'Endost', 'Sehne', 'Knorpel'],
        correctIndex: 0,
        explanation: 'Das Periost liegt außen am Knochen an.',
      },
    ],
  });
  assert.equal(qs[0].id, 'custom-1');
  assert.equal(qs[0].custom, true);
  assert.equal(qs.length, 3);
});

test('buildLiveQuizDeckFromSlides builds balanced live quiz questions starting with focus slide', () => {
  const deck = buildLiveQuizDeckFromSlides({
    slides: SAMPLE_SLIDES,
    unitTitle: 'Knochenlehre',
    subjectLabel: 'Anatomie',
    focusSlideNumber: 2,
    maxQuestions: 5,
  });
  assert.equal(deck.length, 5);
  assert.equal(deck[0].slideNumber, 2);
  assert.ok(deck.every((q) => q.options.length === 4 && q.timeLimitSec === 20));
});
