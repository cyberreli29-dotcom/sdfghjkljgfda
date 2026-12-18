import type { TestItem } from '../types';

export interface ResolvedPowerPointSlide {
  id: string;
  slideNumber: number;
  title: string;
  subtitle?: string;
  caption?: string;
  imageUrl?: string;
  bullets: string[];
  memoryHook?: string;
  audioTimestampSec?: number;
  kind: 'image' | 'chapter';
}

export function resolveUnitPowerPointSlides(test: TestItem): ResolvedPowerPointSlide[] {
  if (test.unit) {
    const unit = test.unit;
    if (Array.isArray(unit.slides) && unit.slides.length > 0) {
      return unit.slides.map((sl, idx) => ({
        id: sl.id || `${test.id}-slide-${idx + 1}`,
        slideNumber: sl.slideNumber || idx + 1,
        title: sl.title || `Folie ${idx + 1}`,
        caption: sl.takeaways[0],
        imageUrl: sl.imageUrl,
        bullets: sl.takeaways.slice(0, 5),
        audioTimestampSec: sl.audioStartSec,
        kind: 'image',
      }));
    }

    const derived: ResolvedPowerPointSlide[] = [];
    if (unit.heroImageUrl) {
      derived.push({
        id: `${test.id}-deck-intro`,
        slideNumber: 1,
        title: test.title,
        subtitle: unit.summaryBadge || unit.unitCode,
        caption: unit.summaryIntro,
        imageUrl: unit.heroImageUrl,
        bullets: unit.summaryIntro ? [unit.summaryIntro] : [],
        kind: 'chapter',
      });
    }

    unit.summarySections.forEach((sec, idx) => {
      const slideNumber = derived.length + 1;
      const points = sec.keyPoints.map((kp) =>
        kp.detail ? `${kp.term}: ${kp.detail}` : kp.term
      );
      const primaryImg = sec.images?.[0];
      derived.push({
        id: `${test.id}-deck-${sec.id || idx + 1}`,
        slideNumber,
        title: sec.title,
        subtitle: sec.lead,
        caption: sec.lead || points[0],
        imageUrl: primaryImg?.url,
        bullets: points.slice(0, 5),
        memoryHook: sec.examTip,
        kind: 'chapter',
      });
    });

    if (derived.length > 0) {
      return derived;
    }
  }

  if (test.worksheet && test.worksheet.pages.length > 0) {
    return test.worksheet.pages.map((pg, idx) => ({
      id: `${test.id}-ws-${pg.pageNumber || idx + 1}`,
      slideNumber: pg.pageNumber || idx + 1,
      title: pg.title || `Seite ${idx + 1}`,
      caption: pg.subtitle,
      imageUrl: pg.imageUrl,
      bullets: pg.subtitle ? [pg.subtitle] : [],
      kind: 'image',
    }));
  }

  if (test.summary.trim()) {
    const paragraphs = test.summary
      .split(/\n{2,}/)
      .map((s) => s.trim())
      .filter(Boolean);
    return paragraphs.slice(0, 12).map((p, idx) => {
      const lines = p.split('\n').map((l) => l.trim()).filter(Boolean);
      return {
        id: `${test.id}-txt-${idx + 1}`,
        slideNumber: idx + 1,
        title: lines[0]?.slice(0, 72) || `${test.title} (${idx + 1})`,
        bullets: lines.slice(1, 6),
        caption: lines[0],
        kind: 'chapter',
      };
    });
  }

  return [];
}

export interface UnitSummaryImageAsset {
  id: string;
  title: string;
  subtitle?: string;
  imageUrl: string;
}

export function extractUnitSummaryImages(test: TestItem): UnitSummaryImageAsset[] {
  const seen = new Set<string>();
  const out: UnitSummaryImageAsset[] = [];

  const pushUnique = (id: string, title: string, subtitle: string | undefined, imageUrl?: string) => {
    if (!imageUrl || seen.has(imageUrl)) return;
    seen.add(imageUrl);
    out.push({ id, title, subtitle, imageUrl });
  };

  if (test.unit) {
    pushUnique(
      `${test.id}-hero`,
      `${test.title} · Übersichtsbild`,
      test.unit.unitCode,
      test.unit.heroImageUrl
    );
    test.unit.slides.forEach((s) => {
      pushUnique(s.id, s.title, `Folie ${s.slideNumber}`, s.imageUrl);
    });
    test.unit.summarySections.forEach((sec) => {
      sec.images?.forEach((img, i) => {
        pushUnique(`${sec.id}-img-${i}`, img.caption || img.alt || sec.title, sec.lead, img.url);
      });
    });
  } else if (test.worksheet) {
    pushUnique(`${test.id}-ws-hero`, test.title, test.worksheet.worksheetCode, test.worksheet.heroImageUrl);
    test.worksheet.pages.forEach((p) => {
      pushUnique(`ws-${p.pageNumber}`, p.title, p.subtitle, p.imageUrl);
    });
  }

  return out;
}
