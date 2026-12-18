import React, { memo, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  FileArchive,
  GripVertical,
  Image as ImageIcon,
  Maximize2,
  Presentation,
  X,
} from 'lucide-react';
import { SUBJECT_MAP } from '../../constants/subjects';
import type { TestItem } from '../../types';
import type { AdminMaterialItem } from '../../utils/adminMaterialsStore';
import { attachDraggedAssetToEvent } from '../../utils/assetDragDrop';
import {
  exportSingleSlidePng,
  exportSlidesAsPptx,
  exportSlidesAsZip,
} from '../../utils/slideExporter';
import {
  canPreviewPowerPointMaterial,
  filterPowerPointMaterialsForUnit,
} from '../../utils/teacherSubjects';
import {
  resolveUnitPowerPointSlides,
  type ResolvedPowerPointSlide,
} from '../../utils/unitSlides';
import { PowerPointMaterialModal } from '../PowerPointMaterialModal';

interface PowerPointModuleProps {
  test: TestItem;
  sharedMaterials?: AdminMaterialItem[];
  allTests?: TestItem[];
}

export const PowerPointModule = memo(function PowerPointModule({
  test,
  sharedMaterials = [],
  allTests,
}: PowerPointModuleProps) {
  const slides = useMemo(() => resolveUnitPowerPointSlides(test), [test]);
  const uploadedPowerPoints = useMemo(
    () =>
      filterPowerPointMaterialsForUnit(
        sharedMaterials,
        test.id,
        test.subject,
        allTests || [test]
      ),
    [sharedMaterials, test, allTests]
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomedSlide, setZoomedSlide] = useState<ResolvedPowerPointSlide | null>(null);
  const [previewPptxMaterial, setPreviewPptxMaterial] = useState<AdminMaterialItem | null>(
    null
  );
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);

  const subjectLabel = SUBJECT_MAP[test.subject]?.label || test.subject;
  const safeIndex = Math.min(activeIndex, Math.max(0, slides.length - 1));
  const currentSlide = slides[safeIndex];

  const handleExportPptx = async () => {
    if (slides.length === 0 || exportStatus) return;
    setExportError(null);
    setExportStatus('PowerPoint (.pptx) wird erstellt...');
    try {
      await exportSlidesAsPptx(slides, test.title, subjectLabel, (cur, tot) => {
        setExportStatus(`Folie ${cur}/${tot} wird verpackt...`);
      });
    } catch (err) {
      setExportError(
        err instanceof Error ? err.message : 'PowerPoint-Export fehlgeschlagen.'
      );
    } finally {
      setExportStatus(null);
    }
  };

  const handleExportZip = async () => {
    if (slides.length === 0 || exportStatus) return;
    setExportError(null);
    setExportStatus('Folien-ZIP wird erstellt...');
    try {
      await exportSlidesAsZip(slides, test.title, subjectLabel, (cur, tot) => {
        setExportStatus(`Bild ${cur}/${tot} wird exportiert...`);
      });
    } catch (err) {
      setExportError(
        err instanceof Error ? err.message : 'ZIP-Export fehlgeschlagen.'
      );
    } finally {
      setExportStatus(null);
    }
  };

  const handleExportSinglePng = async (slide: ResolvedPowerPointSlide) => {
    if (exportStatus) return;
    setExportError(null);
    setExportStatus(`Folie ${slide.slideNumber} wird als PNG gespeichert...`);
    try {
      await exportSingleSlidePng(slide, test.title, subjectLabel);
    } catch (err) {
      setExportError(
        err instanceof Error ? err.message : 'PNG-Download fehlgeschlagen.'
      );
    } finally {
      setExportStatus(null);
    }
  };

  const uploadedDeckBlock =
    uploadedPowerPoints.length > 0 ? (
      <div
        data-testid="uploaded-teacher-pptx-list"
        className="bg-amber-50/75 border border-amber-200 rounded-2xl p-4 space-y-3"
      >
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-amber-100 border border-amber-300 text-amber-800 flex items-center justify-center shrink-0">
              <Presentation className="w-4 h-4" />
            </span>
            <div>
              <h4 className="font-display text-sm font-bold text-[#0b2545]">
                Hochgeladene Lehrer-PowerPoints ({uploadedPowerPoints.length})
              </h4>
              <p className="text-[11px] text-slate-600">
                Direkt aus dem Fachbereich — im Browser durchblättern oder herunterladen
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {uploadedPowerPoints.map((item) => {
            const canPreview = canPreviewPowerPointMaterial(item);
            return (
              <div
                key={`unit-pptx-${item.id}`}
                className="rounded-xl bg-white border border-amber-200/80 p-3 flex items-center justify-between gap-2.5"
              >
                <div className="min-w-0">
                  <p className="font-display text-xs sm:text-sm font-bold text-[#0b2545] truncate">
                    {item.title}
                  </p>
                  {item.fileName && (
                    <p className="text-[11px] font-mono text-slate-500 truncate">
                      {item.fileName}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {canPreview && (
                    <button
                      type="button"
                      onClick={() => setPreviewPptxMaterial(item)}
                      className="inline-flex items-center gap-1 min-h-[36px] px-2.5 rounded-lg bg-[#0b2545] hover:bg-[#133868] text-white text-xs font-bold cursor-pointer"
                    >
                      <Presentation className="w-3.5 h-3.5 text-amber-300" />
                      <span>Folien ansehen</span>
                    </button>
                  )}
                  {item.url && (
                    <a
                      href={item.url}
                      download={item.fileName || undefined}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${item.title} herunterladen`}
                      className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 hover:border-[#0d9488] bg-slate-50 text-[#0b2545]"
                    >
                      <Download className="w-4 h-4 text-[#0d9488]" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    ) : null;

  if (slides.length === 0) {
    return (
      <div className="space-y-4">
        {uploadedDeckBlock}
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
          <Presentation className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="font-display text-lg font-bold text-[#0b2545]">
            Noch keine PowerPoint-Folien hinterlegt
          </h3>
          <p className="text-sm text-slate-500 mt-1">
            Sobald Folien oder Kapitel in dieser Lerneinheit vorhanden sind, kannst du sie hier
            ansehen und exportieren.
          </p>
        </div>
        <PowerPointMaterialModal
          material={previewPptxMaterial}
          onClose={() => setPreviewPptxMaterial(null)}
        />
      </div>
    );
  }

  return (
    <section
      aria-label="PowerPoint-Folien und Export"
      data-testid="powerpoint-section"
      className="space-y-5"
    >
      {uploadedDeckBlock}
      {/* Header & Export Toolbar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#0b2545] to-[#0d9488] text-white flex items-center justify-center shrink-0">
            <Presentation className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-display text-lg sm:text-xl font-bold text-[#0b2545]">
                PowerPoint · {slides.length}{' '}
                {slides.length === 1 ? 'Folie' : 'Folien'}
              </h3>
              <span className="text-xs font-mono font-bold text-[#0d9488] bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-lg">
                16:9 Export
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Alle Folien dieser Lerneinheit — einzeln als PNG, gesammelt als ZIP oder als
              echte <span className="font-semibold text-[#0b2545]">.pptx</span>-Präsentation
              exportieren.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="export-pptx-btn"
            disabled={Boolean(exportStatus)}
            onClick={() => void handleExportPptx()}
            className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 rounded-xl bg-[#0b2545] hover:bg-[#133868] text-white text-xs sm:text-sm font-bold shadow-xs cursor-pointer disabled:opacity-50 transition-colors"
          >
            <Download className="w-4 h-4 text-emerald-300" />
            <span>Als .pptx exportieren</span>
          </button>

          <button
            type="button"
            data-testid="export-zip-btn"
            disabled={Boolean(exportStatus)}
            onClick={() => void handleExportZip()}
            className="inline-flex items-center justify-center gap-2 min-h-[42px] px-3.5 rounded-xl border border-slate-200 bg-white hover:border-[#0d9488] hover:bg-emerald-50/50 text-[#0b2545] text-xs sm:text-sm font-bold cursor-pointer disabled:opacity-50 transition-colors"
          >
            <FileArchive className="w-4 h-4 text-[#0d9488]" />
            <span>Alle als PNG-ZIP</span>
          </button>

          {currentSlide && (
            <button
              type="button"
              data-testid="export-single-png-btn"
              disabled={Boolean(exportStatus)}
              onClick={() => void handleExportSinglePng(currentSlide)}
              className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 rounded-xl border border-slate-200 bg-slate-50 hover:border-[#0d9488] hover:bg-white text-[#0b2545] text-xs font-bold cursor-pointer disabled:opacity-50 transition-colors"
            >
              <ImageIcon className="w-4 h-4 text-[#0d9488]" />
              <span>Folie {currentSlide.slideNumber} (PNG)</span>
            </button>
          )}
        </div>
      </div>

      {(exportStatus || exportError) && (
        <div
          role={exportError ? 'alert' : 'status'}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between gap-2 border ${
            exportError
              ? 'bg-red-50 border-red-200 text-red-800'
              : 'bg-emerald-50 border-emerald-200 text-emerald-900'
          }`}
        >
          <span>{exportError || exportStatus}</span>
          {exportError && (
            <button
              type="button"
              onClick={() => setExportError(null)}
              className="p-1 rounded hover:bg-red-100 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Active 16:9 Slide Stage */}
      {currentSlide && (
        <div className="bg-white border border-slate-200 rounded-2xl p-3 sm:p-5 space-y-3 shadow-xs">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2 min-w-0">
              <span className="px-2.5 py-1 rounded-lg bg-[#0b2545] text-white font-mono text-xs font-bold tabular-nums shrink-0">
                Folie {currentSlide.slideNumber} / {slides.length}
              </span>
              <h4 className="font-display text-sm sm:text-base font-bold text-[#0b2545] truncate">
                {currentSlide.title}
              </h4>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Vorherige Folie"
                disabled={safeIndex <= 0}
                onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
                className="w-9 h-9 rounded-xl border border-slate-200 bg-white hover:border-[#0d9488] flex items-center justify-center text-[#0b2545] disabled:opacity-35 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Nächste Folie"
                disabled={safeIndex >= slides.length - 1}
                onClick={() => setActiveIndex((i) => Math.min(slides.length - 1, i + 1))}
                className="w-9 h-9 rounded-xl border border-slate-200 bg-white hover:border-[#0d9488] flex items-center justify-center text-[#0b2545] disabled:opacity-35 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Folie vergrößern"
                onClick={() => setZoomedSlide(currentSlide)}
                className="w-9 h-9 rounded-xl border border-slate-200 bg-white hover:border-[#0d9488] flex items-center justify-center text-[#0b2545] cursor-pointer"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            draggable
            onDragStart={(e) =>
              attachDraggedAssetToEvent(e, {
                kind: 'slide',
                title: currentSlide.title,
                imageUrl: currentSlide.imageUrl,
                slide: currentSlide,
                unitTitle: test.title,
                subjectLabel,
              })
            }
            className="relative w-full aspect-[16/9] rounded-xl overflow-hidden border border-slate-200 bg-slate-50 select-none"
          >
            <SlideStageContent
              slide={currentSlide}
              unitTitle={test.title}
              subjectLabel={subjectLabel}
            />
          </div>
        </div>
      )}

      {/* Full Slide Deck Grid */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2 px-1">
          <h4 className="font-display text-sm sm:text-base font-bold text-[#0b2545]">
            Alle Folien im Überblick
          </h4>
          <span className="text-[11px] font-semibold text-slate-500">
            Tipp: In der Mitschrift über „Lerneinheiten“ direkt rein-draggen
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {slides.map((slide, idx) => {
            const isSelected = idx === safeIndex;
            return (
              <article
                key={slide.id}
                draggable
                onDragStart={(e) =>
                  attachDraggedAssetToEvent(e, {
                    kind: 'slide',
                    title: slide.title,
                    imageUrl: slide.imageUrl,
                    slide,
                    unitTitle: test.title,
                    subjectLabel,
                  })
                }
                className={`rounded-2xl border bg-white overflow-hidden transition-all flex flex-col ${
                  isSelected
                    ? 'border-[#0d9488] ring-2 ring-[#0d9488]/25 shadow-sm'
                    : 'border-slate-200 hover:border-[#0d9488]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className="relative block w-full aspect-[16/9] bg-slate-100 overflow-hidden cursor-pointer text-left group"
                >
                  <SlideStageContent
                    slide={slide}
                    unitTitle={test.title}
                    subjectLabel={subjectLabel}
                    compact
                  />
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-[#0b2545]/85 text-white font-mono text-[11px] font-bold tabular-nums">
                    Folie {slide.slideNumber}
                  </span>
                </button>

                <div className="p-3 flex items-center justify-between gap-2 bg-white border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className="min-w-0 flex-1 text-left cursor-pointer"
                  >
                    <p className="font-display text-xs sm:text-sm font-bold text-[#0b2545] truncate">
                      {slide.title}
                    </p>
                    {slide.caption && (
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">
                        {slide.caption}
                      </p>
                    )}
                  </button>

                  <div className="flex items-center gap-1 shrink-0">
                    <span
                      title="Ziehbare Folie"
                      className="text-slate-300 hidden sm:inline-flex"
                      aria-hidden="true"
                    >
                      <GripVertical className="w-3.5 h-3.5" />
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleExportSinglePng(slide)}
                      aria-label={`Folie ${slide.slideNumber} als PNG herunterladen`}
                      title="Folie als PNG herunterladen"
                      className="w-8 h-8 rounded-lg border border-slate-200 bg-slate-50 hover:border-[#0d9488] hover:bg-emerald-50 text-[#0b2545] flex items-center justify-center cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-[#0d9488]" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Lightbox Modal */}
      {zoomedSlide && (
        <div
          data-testid="slide-zoom-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`Folie ${zoomedSlide.slideNumber}: ${zoomedSlide.title}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setZoomedSlide(null);
          }}
          className="fixed inset-0 z-50 bg-slate-950/88 flex items-center justify-center p-3 sm:p-6"
        >
          <div className="w-full max-w-5xl bg-white rounded-2xl overflow-hidden shadow-2xl border border-slate-200">
            <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-3">
              <div className="min-w-0 flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-md bg-[#0b2545] text-white font-mono text-xs font-bold">
                  Folie {zoomedSlide.slideNumber}
                </span>
                <h4 className="font-display font-bold text-sm sm:text-base text-[#0b2545] truncate">
                  {zoomedSlide.title}
                </h4>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void handleExportSinglePng(zoomedSlide)}
                  className="inline-flex items-center gap-1.5 px-3 min-h-[36px] rounded-xl border border-slate-200 hover:border-[#0d9488] text-xs font-bold text-[#0b2545] cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-[#0d9488]" />
                  <span>PNG</span>
                </button>
                <button
                  type="button"
                  onClick={() => setZoomedSlide(null)}
                  aria-label="Großansicht schließen"
                  className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-[#0b2545] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="aspect-[16/9] bg-slate-50">
              <SlideStageContent
                slide={zoomedSlide}
                unitTitle={test.title}
                subjectLabel={subjectLabel}
              />
            </div>
          </div>
        </div>
      )}
      <PowerPointMaterialModal
        material={previewPptxMaterial}
        onClose={() => setPreviewPptxMaterial(null)}
      />
    </section>
  );
});

export function SlideStageContent({
  slide,
  unitTitle,
  subjectLabel,
  compact = false,
}: {
  slide: ResolvedPowerPointSlide;
  unitTitle: string;
  subjectLabel: string;
  compact?: boolean;
}) {
  if (slide.kind === 'image' && slide.imageUrl) {
    return (
      <img
        src={slide.imageUrl}
        alt={`Folie ${slide.slideNumber}: ${slide.title}`}
        referrerPolicy="no-referrer"
        draggable={false}
        className="w-full h-full object-contain bg-white"
      />
    );
  }

  return (
    <div className="w-full h-full bg-[#f8fbfa] flex flex-col justify-between overflow-hidden text-left">
      <div
        className={`bg-[#0b2545] text-white border-b-4 border-[#0d9488] ${
          compact ? 'px-3 py-2' : 'px-5 sm:px-7 py-3.5 sm:py-4'
        }`}
      >
        <div
          className={`font-bold uppercase tracking-wider text-teal-300 truncate ${
            compact ? 'text-[9px]' : 'text-[11px]'
          }`}
        >
          {subjectLabel} · {unitTitle} · Folie {slide.slideNumber}
        </div>
        <h5
          className={`font-display font-extrabold leading-tight line-clamp-2 ${
            compact ? 'text-xs mt-0.5' : 'text-base sm:text-2xl mt-1'
          }`}
        >
          {slide.title}
        </h5>
      </div>

      <div
        className={`flex-1 min-h-0 flex gap-3 ${
          compact ? 'p-3' : 'p-4 sm:p-7 gap-5'
        } items-stretch overflow-hidden`}
      >
        <div className="flex-1 min-w-0 flex flex-col justify-between gap-2 overflow-hidden">
          <div className="space-y-1.5 sm:space-y-2.5 overflow-hidden">
            {slide.subtitle && (
              <p
                className={`font-bold text-[#0f766e] truncate ${
                  compact ? 'text-[10px]' : 'text-xs sm:text-base'
                }`}
              >
                {slide.subtitle}
              </p>
            )}
            <ul className={compact ? 'space-y-1' : 'space-y-1.5 sm:space-y-2'}>
              {slide.bullets.slice(0, compact ? 3 : 5).map((b, i) => (
                <li
                  key={i}
                  className={`flex items-start gap-2 text-slate-800 ${
                    compact
                      ? 'text-[10px] leading-snug line-clamp-1'
                      : 'text-xs sm:text-sm md:text-base leading-snug'
                  }`}
                >
                  <span
                    className={`rounded-full bg-[#0d9488] shrink-0 ${
                      compact ? 'w-1.5 h-1.5 mt-1' : 'w-2 h-2 mt-1.5'
                    }`}
                  />
                  <span className={compact ? 'truncate' : ''}>{b}</span>
                </li>
              ))}
            </ul>
          </div>

          {!compact && slide.memoryHook && (
            <div className="rounded-xl bg-emerald-50 border border-[#0d9488]/40 px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#0f766e] line-clamp-2">
              Merksatz: {slide.memoryHook}
            </div>
          )}
        </div>

        {slide.imageUrl && (
          <div
            className={`${
              compact ? 'w-[34%]' : 'w-[36%] sm:w-[34%]'
            } shrink-0 rounded-xl bg-white border border-slate-200 p-1.5 flex items-center justify-center overflow-hidden`}
          >
            <img
              src={slide.imageUrl}
              alt={slide.title}
              referrerPolicy="no-referrer"
              draggable={false}
              className="w-full h-full object-contain"
            />
          </div>
        )}
      </div>
    </div>
  );
}
