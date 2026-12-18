import type {
  LessonSlideQuestion,
  PracticeTestVariant,
  QuizQuestionItem,
} from '../types';
import type { ResolvedPowerPointSlide } from './unitSlides';

function cleanText(raw: string | undefined | null): string {
  return (raw || '').replace(/\s+/g, ' ').trim();
}

function truncateText(raw: string, maxLen = 110): string {
  const clean = cleanText(raw);
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1).trimEnd()}…`;
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function placeCorrectOption(
  correct: string,
  distractors: string[],
  seedKey: string
): { options: [string, string, string, string]; correctIndex: number } {
  const uniqueDistractors: string[] = [];
  const seen = new Set<string>([correct.toLowerCase()]);
  for (const d of distractors) {
    const clean = truncateText(d, 96);
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    uniqueDistractors.push(clean);
    if (uniqueDistractors.length >= 3) break;
  }

  const genericFallbacks = [
    'Betrifft ausschließlich einen anderen Themenabschnitt dieser Einheit',
    'Ist im Unterricht als unzutreffendes Gegenbeispiel markiert',
    'Tritt nur bei einer völlig unabhängigen Nebenreaktion auf',
    'Steht im direkten Widerspruch zur Kernaussage dieser Folie',
  ];
  for (const fb of genericFallbacks) {
    if (uniqueDistractors.length >= 3) break;
    const key = fb.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      uniqueDistractors.push(fb);
    }
  }

  const correctIndex = hashSeed(seedKey) % 4;
  const arr = [...uniqueDistractors.slice(0, 3)];
  arr.splice(correctIndex, 0, truncateText(correct, 96));
  return {
    options: [arr[0], arr[1], arr[2], arr[3]],
    correctIndex,
  };
}

interface TermFact {
  term: string;
  detail: string;
}

function extractTermFacts(bullets: readonly string[]): TermFact[] {
  const out: TermFact[] = [];
  for (const raw of bullets) {
    const line = cleanText(raw);
    if (!line) continue;
    const colonIdx = line.indexOf(':');
    const dashIdx = line.indexOf(' – ');
    const splitIdx =
      colonIdx >= 2 && colonIdx <= 46
        ? colonIdx
        : dashIdx >= 2 && dashIdx <= 46
        ? dashIdx
        : -1;
    if (splitIdx > 0) {
      const term = cleanText(line.slice(0, splitIdx));
      const detail = cleanText(line.slice(splitIdx + (colonIdx === splitIdx ? 1 : 3)));
      if (term.length >= 2 && detail.length >= 6) {
        out.push({ term, detail });
      }
    }
  }
  return out;
}

function extractSlideKeywords(slide: ResolvedPowerPointSlide): string[] {
  const raw = `${slide.title} ${slide.subtitle || ''}`.toLowerCase();
  return raw
    .split(/[^a-zäöüß0-9]+/i)
    .filter((w) => w.length >= 5);
}

function findRelevantPracticeQuestions(
  slide: ResolvedPowerPointSlide,
  practiceTests: readonly PracticeTestVariant[]
): LessonSlideQuestion[] {
  const keywords = extractSlideKeywords(slide);
  const slideMarker = `folie ${slide.slideNumber}`;
  const out: LessonSlideQuestion[] = [];
  const seenPrompts = new Set<string>();

  for (const variant of practiceTests) {
    for (const q of variant.singleChoice) {
      if (q.options.length < 4) continue;
      const haystack = `${q.prompt} ${q.explanation}`.toLowerCase();
      const matchesSlide =
        haystack.includes(slideMarker) ||
        keywords.some((kw) => haystack.includes(kw));
      if (!matchesSlide) continue;
      const normPrompt = q.prompt.trim().toLowerCase();
      if (seenPrompts.has(normPrompt)) continue;
      seenPrompts.add(normPrompt);
      const safeIdx = Math.min(3, Math.max(0, q.correctIndex));
      out.push({
        id: `sq-${slide.slideNumber}-pt-${q.id}`,
        slideNumber: slide.slideNumber,
        prompt: q.prompt,
        options: [
          truncateText(q.options[0], 96),
          truncateText(q.options[1], 96),
          truncateText(q.options[2], 96),
          truncateText(q.options[3], 96),
        ],
        correctIndex: safeIdx,
        explanation: q.explanation,
      });
      if (out.length >= 2) return out;
    }
  }
  return out;
}

export function generateThreeQuestionsForSlide(input: {
  slide: ResolvedPowerPointSlide;
  allSlides: readonly ResolvedPowerPointSlide[];
  unitTitle: string;
  subjectLabel: string;
  practiceTests?: readonly PracticeTestVariant[];
  customQuestions?: readonly LessonSlideQuestion[];
}): [LessonSlideQuestion, LessonSlideQuestion, LessonSlideQuestion] {
  const {
    slide,
    allSlides,
    unitTitle,
    subjectLabel,
    practiceTests = [],
    customQuestions = [],
  } = input;

  const result: LessonSlideQuestion[] = [];
  const usedPrompts = new Set<string>();

  const pushUnique = (q: LessonSlideQuestion) => {
    const key = cleanText(q.prompt).toLowerCase();
    if (!key || usedPrompts.has(key) || result.length >= 3) return;
    usedPrompts.add(key);
    result.push({
      ...q,
      slideNumber: slide.slideNumber,
      options: [
        truncateText(q.options[0], 96),
        truncateText(q.options[1], 96),
        truncateText(q.options[2], 96),
        truncateText(q.options[3], 96),
      ],
      correctIndex: Math.min(3, Math.max(0, q.correctIndex)),
    });
  };

  // 1. Custom teacher-authored questions for this slide take top priority
  for (const cq of customQuestions) {
    if (cq.slideNumber === slide.slideNumber && cq.options.length === 4) {
      pushUnique({ ...cq, custom: true });
    }
  }

  // 2. Match real unit exam questions when available (max 1-2 per slide so slide facts also appear)
  const matchedPractice = findRelevantPracticeQuestions(slide, practiceTests);
  if (matchedPractice[0]) {
    pushUnique(matchedPractice[0]);
  }

  const otherSlides = allSlides.filter((s) => s.slideNumber !== slide.slideNumber);
  const otherBullets = otherSlides.flatMap((s) => s.bullets).map(cleanText).filter(Boolean);
  const otherTitles = otherSlides.map((s) => cleanText(s.title)).filter(Boolean);
  const cleanBullets = slide.bullets.map(cleanText).filter(Boolean);
  const termFacts = extractTermFacts(cleanBullets);

  // 3. Key-point / term comprehension question
  if (result.length < 3 && termFacts.length > 0) {
    const primary = termFacts[0];
    const distractors = [
      ...termFacts.slice(1).map((tf) => tf.detail),
      ...otherBullets,
    ];
    const packed = placeCorrectOption(
      primary.detail,
      distractors,
      `${slide.id}-term-${primary.term}`
    );
    pushUnique({
      id: `sq-${slide.slideNumber}-term`,
      slideNumber: slide.slideNumber,
      prompt: `Was trifft auf „${truncateText(primary.term, 46)}“ auf Folie ${slide.slideNumber} zu?`,
      options: packed.options,
      correctIndex: packed.correctIndex,
      explanation: `${primary.term}: ${primary.detail}`,
    });
  }

  // 4. Core bullet / memoryHook takeaway question
  if (result.length < 3 && (slide.memoryHook || cleanBullets.length > 0)) {
    const keyTakeaway = cleanText(slide.memoryHook || cleanBullets[0]);
    const packed = placeCorrectOption(
      keyTakeaway,
      otherBullets,
      `${slide.id}-core-${slide.slideNumber}`
    );
    pushUnique({
      id: `sq-${slide.slideNumber}-core`,
      slideNumber: slide.slideNumber,
      prompt: `Welche Kernaussage gehört direkt zu „${truncateText(slide.title, 54)}“?`,
      options: packed.options,
      correctIndex: packed.correctIndex,
      explanation: `Auf Folie ${slide.slideNumber} (${slide.title}) steht: ${keyTakeaway}`,
    });
  }

  // 5. Second bullet / detail check if slide has >= 2 bullets
  if (result.length < 3 && cleanBullets.length >= 2) {
    const secondFact = cleanBullets[1];
    const packed = placeCorrectOption(
      secondFact,
      [...otherBullets, ...otherTitles],
      `${slide.id}-detail-${slide.slideNumber}`
    );
    pushUnique({
      id: `sq-${slide.slideNumber}-detail`,
      slideNumber: slide.slideNumber,
      prompt: `Welcher Zusatzpunkt ergänzt Folie ${slide.slideNumber} (${truncateText(slide.title, 42)}) fachlich richtig?`,
      options: packed.options,
      correctIndex: packed.correctIndex,
      explanation: `Folie ${slide.slideNumber} vertieft diesen Zusammenhang: ${secondFact}`,
    });
  }

  // 6. Topic placement / slide focus fallback so we ALWAYS return 3 questions
  if (result.length < 3) {
    const focusText =
      cleanText(slide.subtitle) ||
      cleanBullets[0] ||
      `${slide.title} (${subjectLabel})`;
    const packed = placeCorrectOption(
      slide.title,
      otherTitles.length >= 3
        ? otherTitles
        : [...otherTitles, 'Allgemeine Laborordnung', 'Literaturverzeichnis', 'Pausenhinweis'],
      `${slide.id}-focus-${slide.slideNumber}`
    );
    pushUnique({
      id: `sq-${slide.slideNumber}-focus`,
      slideNumber: slide.slideNumber,
      prompt: `Welcher Folientitel fasst „${truncateText(focusText, 62)}“ treffend zusammen?`,
      options: packed.options,
      correctIndex: packed.correctIndex,
      explanation: `Folie ${slide.slideNumber} behandelt „${slide.title}“ in ${unitTitle}.`,
    });
  }

  // 7. Practice test fallback #2 or transfer question if still < 3
  if (result.length < 3 && matchedPractice[1]) {
    pushUnique(matchedPractice[1]);
  }

  let safetyIdx = 1;
  while (result.length < 3) {
    const factSnippet =
      cleanBullets[safetyIdx % Math.max(1, cleanBullets.length)] ||
      cleanText(slide.subtitle) ||
      slide.title;
    const packed = placeCorrectOption(
      `Folie ${slide.slideNumber}: ${slide.title}`,
      [
        ...otherSlides.slice(0, 3).map((s) => `Folie ${s.slideNumber}: ${s.title}`),
        `Kapitelüberblick ohne Bezug zu ${subjectLabel}`,
        'Nicht Teil dieser Lerneinheit',
      ],
      `${slide.id}-safe-${safetyIdx}`
    );
    pushUnique({
      id: `sq-${slide.slideNumber}-check-${safetyIdx}`,
      slideNumber: slide.slideNumber,
      prompt: `Zu welchem Folienthema in „${truncateText(unitTitle, 40)}“ gehört der Inhalt „${truncateText(factSnippet, 48)}“ (${safetyIdx})?`,
      options: packed.options,
      correctIndex: packed.correctIndex,
      explanation: `Dieser Inhalt gehört zu Folie ${slide.slideNumber} („${slide.title}“).`,
    });
    safetyIdx += 1;
    if (safetyIdx > 8) break;
  }

  return [result[0], result[1], result[2]];
}

export function buildAllSlideQuestionsMap(input: {
  slides: readonly ResolvedPowerPointSlide[];
  unitTitle: string;
  subjectLabel: string;
  practiceTests?: readonly PracticeTestVariant[];
  customQuestionsBySlide?: Record<number, LessonSlideQuestion[]>;
}): Record<number, [LessonSlideQuestion, LessonSlideQuestion, LessonSlideQuestion]> {
  const out: Record<
    number,
    [LessonSlideQuestion, LessonSlideQuestion, LessonSlideQuestion]
  > = {};
  for (const slide of input.slides) {
    out[slide.slideNumber] = generateThreeQuestionsForSlide({
      slide,
      allSlides: input.slides,
      unitTitle: input.unitTitle,
      subjectLabel: input.subjectLabel,
      practiceTests: input.practiceTests,
      customQuestions: input.customQuestionsBySlide?.[slide.slideNumber] || [],
    });
  }
  return out;
}

export function buildLiveQuizDeckFromSlides(input: {
  slides: readonly ResolvedPowerPointSlide[];
  unitTitle: string;
  subjectLabel: string;
  practiceTests?: readonly PracticeTestVariant[];
  customQuestionsBySlide?: Record<number, LessonSlideQuestion[]>;
  focusSlideNumber?: number;
  maxQuestions?: number;
}): QuizQuestionItem[] {
  const limit = Math.max(3, Math.min(15, input.maxQuestions ?? 6));
  const map = buildAllSlideQuestionsMap(input);
  const picked: QuizQuestionItem[] = [];
  const seenPrompts = new Set<string>();

  const orderedSlides = [...input.slides].sort((a, b) => {
    if (!input.focusSlideNumber) return a.slideNumber - b.slideNumber;
    const aIsFocus = a.slideNumber === input.focusSlideNumber ? 0 : 1;
    const bIsFocus = b.slideNumber === input.focusSlideNumber ? 0 : 1;
    if (aIsFocus !== bIsFocus) return aIsFocus - bIsFocus;
    return a.slideNumber - b.slideNumber;
  });

  // First pass: 1 question per slide across slides
  for (const s of orderedSlides) {
    if (picked.length >= limit) break;
    const qs = map[s.slideNumber];
    if (!qs) continue;
    for (const q of qs) {
      const key = q.prompt.trim().toLowerCase();
      if (!seenPrompts.has(key)) {
        seenPrompts.add(key);
        picked.push({ ...q, timeLimitSec: 20 });
        break;
      }
    }
  }

  // Second pass: top up from remaining slide questions if fewer than limit
  if (picked.length < limit) {
    for (const s of orderedSlides) {
      if (picked.length >= limit) break;
      const qs = map[s.slideNumber] || [];
      for (const q of qs) {
        if (picked.length >= limit) break;
        const key = q.prompt.trim().toLowerCase();
        if (!seenPrompts.has(key)) {
          seenPrompts.add(key);
          picked.push({ ...q, timeLimitSec: 20 });
        }
      }
    }
  }

  return picked;
}
