import test from 'node:test';
import assert from 'node:assert/strict';
import {
  sanitizeSlideQuestionsPayload,
  validateAndBuildTafelbildDoc,
} from './tafelbildPolicy.ts';

test('validateAndBuildTafelbildDoc sanitizes pages, strokes, textboxes, and pasted images', () => {
  const res = validateAndBuildTafelbildDoc({
    raw: {
      deckId: 'anatomie-knochen-1',
      deckTitle: 'Aufbau & Funktion unserer Knochen',
      subject: 'anatomie',
      slideNumber: 3,
      title: '   Kompakta vs. Spongiosa  ',
      pages: [
        {
          pageNumber: 1,
          title: 'Tafelbild',
          template: 'grid',
          aspectRatio: 1.414,
          backgroundDataUrl: null,
          strokes: [
            {
              id: 's1',
              tool: 'pen',
              color: '#0b2545',
              widthRatio: 0.004,
              points: [{ x: 0.2, y: 0.3, p: 0.5 }],
            },
          ],
          textBoxes: [
            {
              id: 't1',
              x: 0.1,
              y: 0.2,
              text: 'Merksatz',
              color: '#0b2545',
              fontSizeRatio: 0.02,
            },
          ],
          images: [
            {
              id: 'img1',
              x: 0.2,
              y: 0.2,
              w: 0.4,
              h: 0.3,
              dataUrl: 'data:image/png;base64,AAAA',
            },
            {
              id: 'bad',
              x: 0,
              y: 0,
              w: 0.4,
              h: 0.3,
              dataUrl: 'javascript:alert(1)',
            },
          ],
        },
      ],
    },
    authorUid: 'teacher_anatomie',
    authorName: 'Thialer',
    isTeacherCreated: true,
    nowMs: 1_700_000_000_000,
  });

  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.doc.title, 'Kompakta vs. Spongiosa');
    assert.equal(res.doc.slideNumber, 3);
    assert.equal(res.doc.pages[0].images.length, 1);
    assert.equal(res.doc.pages[0].images[0].id, 'img1');
    assert.equal(res.doc.pages[0].strokes.length, 1);
  }
});

test('validateAndBuildTafelbildDoc rejects missing deckId or empty pages', () => {
  const res = validateAndBuildTafelbildDoc({
    raw: { deckId: '', pages: [] },
    authorUid: 'u1',
    authorName: 'User',
    isTeacherCreated: false,
  });
  assert.equal(res.ok, false);
});

test('sanitizeSlideQuestionsPayload validates 4-option custom slide questions', () => {
  const out = sanitizeSlideQuestionsPayload([
    {
      slideNumber: 2,
      prompt: 'Was bilden Osteoblasten?',
      options: ['Neue Knochenmatrix', 'Blutzellen', 'Knorpelabbau', 'Fett'],
      correctIndex: 0,
      explanation: 'Osteoblasten bauen Knochenmatrix auf.',
    },
    {
      slideNumber: 2,
      prompt: 'Ungültig weil zu wenig Optionen',
      options: ['A', 'B'],
      correctIndex: 0,
    },
  ]);
  assert.equal(out.length, 1);
  assert.equal(out[0].custom, true);
});
