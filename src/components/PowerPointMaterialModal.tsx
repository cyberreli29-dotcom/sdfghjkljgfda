import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  Presentation,
  X,
} from 'lucide-react';
import type { AdminMaterialItem } from '../utils/adminMaterialsStore';
import {
  parsePptxPresentation,
  renderParsedPptxSlidesToDataUrls,
  type RenderedPptxSlidePage,
} from '../utils/pptxImporter';

interface PowerPointMaterialModalProps {
  material: AdminMaterialItem | null;
  onClose: () => void;
}

export function PowerPointMaterialModal({
  material,
  onClose,
}: PowerPointMaterialModalProps) {
  const [slides, setSlides] = useState<RenderedPptxSlidePage[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState<{ current: number; total: number } | null>(
    null
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!material?.url) {
      setSlides([]);
      setErrorMsg(null);
      setLoading(false);
      setProgress(null);
      return;
    }

    let cancelled = false;
    const url = material.url;
    setSlides([]);
    setActiveIndex(0);
    setErrorMsg(null);
    setLoading(true);
    setProgress(null);

    void (async () => {
      try {
        const res = await fetch(url, { cache: 'no-store' });
        if (!res.ok) {
          throw new Error(
            `Präsentation konnte nicht geladen werden (HTTP ${res.status}).`
          );
        }
        const buffer = await res.arrayBuffer();
        if (cancelled) return;

        const deck = await parsePptxPresentation(buffer);
        if (cancelled) return;
        if (deck.slides.length === 0) {
          throw new Error('In dieser PowerPoint-Datei wurden keine Folien gefunden.');
        }

        const rendered = await renderParsedPptxSlidesToDataUrls(deck, (cur, tot) => {
          if (!cancelled) {
            setProgress({ current: cur, total: tot });
          }
        });
        if (cancelled) return;
        setSlides(rendered);
      } catch (err) {
        if (!cancelled) {
          setErrorMsg(
            err instanceof Error
              ? err.message
              : 'PowerPoint-Folien konnten nicht im Browser dargestellt werden.'
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [material]);

  useEffect(() => {
    if (!material) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      } else if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) => Math.max(0, prev - 1));
      } else if (e.key === 'ArrowRight') {
        setActiveIndex((prev) =>
          slides.length > 0 ? Math.min(slides.length - 1, prev + 1) : 0
        );
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [material, slides.length, onClose]);

  if (!material) return null;

  const safeIndex = Math.min(activeIndex, Math.max(0, slides.length - 1));
  const currentSlide = slides[safeIndex] || null;

  return (
    <div
      data-testid="pptx-material-modal"
      role="dialog"
      aria-modal="true"
      aria-label={`PowerPoint: ${material.title}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[60] bg-slate-950/88 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-5"
    >
      <div className="w-full max-w-5xl max-h-[94vh] bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-5 py-3 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0 bg-white">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0">
              <Presentation className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-display font-bold text-sm sm:text-base text-[#0b2545] truncate">
                  {material.title}
                </h3>
                {slides.length > 0 && (
                  <span className="px-2 py-0.5 rounded-md bg-[#0b2545] text-white font-mono text-[11px] font-bold tabular-nums shrink-0">
                    Folie {safeIndex + 1} / {slides.length}
                  </span>
                )}
              </div>
              {material.fileName && (
                <p className="text-[11px] font-mono text-slate-500 truncate">
                  {material.fileName}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {material.url && (
              <a
                href={material.url}
                download={material.fileName || undefined}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-xl border border-slate-200 hover:border-[#0d9488] bg-slate-50 hover:bg-white text-xs font-bold text-[#0b2545]"
              >
                <Download className="w-3.5 h-3.5 text-[#0d9488]" />
                <span className="hidden sm:inline">.pptx laden</span>
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="PowerPoint-Ansicht schließen"
              className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0b2545] flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main Slide Viewport */}
        <div className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-5 bg-slate-50 space-y-3">
          {loading ? (
            <div className="aspect-[16/9] rounded-2xl bg-white border border-slate-200 flex flex-col items-center justify-center gap-3 p-6 text-center">
              <Loader2 className="w-8 h-8 text-[#0d9488] animate-spin" />
              <div>
                <p className="font-display font-bold text-sm sm:text-base text-[#0b2545]">
                  {progress
                    ? `Folie ${progress.current} / ${progress.total} wird gerendert...`
                    : 'PowerPoint-Folien werden geladen...'}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Bilder und Texte werden für die Browser-Vorschau aufbereitet.
                </p>
              </div>
              {progress && progress.total > 0 && (
                <div className="w-full max-w-xs h-2 rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className="h-full bg-[#0d9488] transition-all duration-150"
                    style={{
                      width: `${Math.round((progress.current / progress.total) * 100)}%`,
                    }}
                  />
                </div>
              )}
            </div>
          ) : errorMsg ? (
            <div className="rounded-2xl bg-white border border-red-200 p-6 text-center space-y-3">
              <p className="text-sm font-bold text-red-700">{errorMsg}</p>
              {material.url && (
                <a
                  href={material.url}
                  download={material.fileName || undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-xl bg-[#0b2545] hover:bg-[#133868] text-white text-xs sm:text-sm font-bold"
                >
                  <Download className="w-4 h-4 text-emerald-300" />
                  <span>PowerPoint direkt herunterladen</span>
                </a>
              )}
            </div>
          ) : currentSlide ? (
            <>
              <div className="relative aspect-[16/9] rounded-2xl overflow-hidden bg-white border border-slate-200 shadow-sm">
                <img
                  src={currentSlide.backgroundDataUrl}
                  alt={`Folie ${currentSlide.slideNumber}: ${currentSlide.title}`}
                  className="w-full h-full object-contain"
                />

                {slides.length > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label="Vorherige Folie"
                      disabled={safeIndex <= 0}
                      onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
                      className="absolute left-2.5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#0b2545]/80 hover:bg-[#0b2545] text-white flex items-center justify-center shadow-md cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed transition-opacity"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Nächste Folie"
                      disabled={safeIndex >= slides.length - 1}
                      onClick={() =>
                        setActiveIndex((i) => Math.min(slides.length - 1, i + 1))
                      }
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#0b2545]/80 hover:bg-[#0b2545] text-white flex items-center justify-center shadow-md cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed transition-opacity"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 px-1">
                <p className="text-xs sm:text-sm font-bold text-[#0b2545] truncate">
                  {currentSlide.title}
                </p>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={safeIndex <= 0}
                    onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
                    className="inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-lg border border-slate-200 bg-white hover:border-[#0d9488] text-xs font-bold text-[#0b2545] disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Zurück</span>
                  </button>
                  <button
                    type="button"
                    disabled={safeIndex >= slides.length - 1}
                    onClick={() =>
                      setActiveIndex((i) => Math.min(slides.length - 1, i + 1))
                    }
                    className="inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-lg border border-slate-200 bg-white hover:border-[#0d9488] text-xs font-bold text-[#0b2545] disabled:opacity-40 cursor-pointer"
                  >
                    <span>Weiter</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Thumbnail Strip */}
              {slides.length > 1 && (
                <div
                  className="flex items-center gap-2.5 overflow-x-auto pb-1 pt-1"
                  aria-label="Folienübersicht"
                >
                  {slides.map((slide, idx) => {
                    const selected = idx === safeIndex;
                    return (
                      <button
                        key={`thumb-${slide.slideNumber}`}
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        className={`relative w-32 sm:w-36 aspect-[16/9] rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer transition-all bg-white ${
                          selected
                            ? 'border-[#0d9488] ring-2 ring-[#0d9488]/30 scale-[1.02]'
                            : 'border-slate-200 opacity-80 hover:opacity-100 hover:border-slate-300'
                        }`}
                      >
                        <img
                          src={slide.backgroundDataUrl}
                          alt={`Folie ${slide.slideNumber}`}
                          className="w-full h-full object-contain"
                        />
                        <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-[#0b2545]/85 text-white font-mono text-[10px] font-bold">
                          {slide.slideNumber}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
