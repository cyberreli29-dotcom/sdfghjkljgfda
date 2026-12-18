import React, { useEffect, useRef, useState } from 'react';
import type { TourStep } from '../types';
import { computeTourScrollTargetY } from '../utils/tourScroll';
import { MascotAvatar } from './MascotAvatar';

interface TourOverlayProps {
  steps: TourStep[];
  active: boolean;
  onClose: () => void;
  onStepViewChange?: (step: TourStep) => void;
  loopOnFinish?: boolean;
  finishLabel?: string;
  onFinishAction?: () => void;
  jumpToStep?: { index: number; key: number } | null;
}

export function TourOverlay({
  steps,
  active,
  onClose,
  onStepViewChange,
  loopOnFinish = false,
  finishLabel,
  onFinishAction,
  jumpToStep,
}: TourOverlayProps) {
  const [index, setIndex] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const [avoidRect, setAvoidRect] = useState<DOMRect | null>(null);
  const [viewport, setViewport] = useState(() => ({
    vw: typeof window !== 'undefined' ? window.innerWidth : 1200,
    vh: typeof window !== 'undefined' ? window.innerHeight : 800,
  }));
  const scrolledStepRef = useRef<number | null>(null);

  const safeIndex = steps.length > 0 ? Math.min(index, steps.length - 1) : 0;

  useEffect(() => {
    if (!active) {
      setIndex(0);
      setRect(null);
      setAvoidRect(null);
      return;
    }
    const step = steps[safeIndex];
    if (step && onStepViewChange) {
      onStepViewChange(step);
    }
  }, [active, safeIndex, steps, onStepViewChange]);

  useEffect(() => {
    if (active && jumpToStep) {
      setIndex(jumpToStep.index);
    }
  }, [active, jumpToStep]);

  useEffect(() => {
    if (!active || loopOnFinish) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [active, loopOnFinish, onClose]);

  useEffect(() => {
    if (!active) {
      scrolledStepRef.current = null;
      return;
    }

    let scrollRafId: number | null = null;
    let initRafId: number | null = null;
    let retryTimerId: number | null = null;

    const measure = () => {
      setViewport({ vw: window.innerWidth, vh: window.innerHeight });

      const step = steps[safeIndex];
      if (!step?.target) {
        setRect(null);
        setAvoidRect(null);
        return;
      }
      const el = document.querySelector(step.target);
      if (!el) {
        setRect(null);
        setAvoidRect(null);
        return;
      }
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) {
        setRect(null);
        setAvoidRect(null);
        return;
      }
      setRect(r);

      if (step.sideAvoidTarget) {
        const avoidEl = document.querySelector(step.sideAvoidTarget);
        const ar = avoidEl?.getBoundingClientRect();
        setAvoidRect(ar && ar.width > 0 ? ar : null);
      } else {
        setAvoidRect(null);
      }
    };

    const scheduleAutoScroll = (): boolean => {
      const step = steps[safeIndex];
      if (!step) return true;

      if (!step.target) {
        const result = computeTourScrollTargetY({
          hasTarget: false,
          targetTop: 0,
          targetHeight: 0,
          scrollY: window.scrollY,
          viewportHeight: window.innerHeight,
          viewportWidth: window.innerWidth,
        });
        scrolledStepRef.current = safeIndex;
        if (result.shouldScroll) {
          window.scrollTo({ top: result.targetScrollY, behavior: 'smooth' });
        }
        return true;
      }

      const el = document.querySelector(step.target);
      if (!el) return false;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return false;

      const result = computeTourScrollTargetY({
        hasTarget: true,
        targetTop: r.top,
        targetHeight: r.height,
        scrollY: window.scrollY,
        viewportHeight: window.innerHeight,
        viewportWidth: window.innerWidth,
        prefer: step.prefer,
        isInHeader: Boolean(el.closest('header')),
        docHeight: document.documentElement.scrollHeight,
      });

      scrolledStepRef.current = safeIndex;
      if (result.shouldScroll) {
        window.scrollTo({ top: result.targetScrollY, behavior: 'smooth' });
      }
      return true;
    };

    const onScrollOrResize = () => {
      if (scrollRafId !== null) return;
      scrollRafId = window.requestAnimationFrame(() => {
        scrollRafId = null;
        measure();
      });
    };

    measure();
    if (!scheduleAutoScroll()) {
      initRafId = window.requestAnimationFrame(() => {
        measure();
        if (!scheduleAutoScroll()) {
          retryTimerId = window.setTimeout(() => {
            measure();
            scheduleAutoScroll();
          }, 80);
        }
      });
    }

    const t1 = window.setTimeout(measure, 120);
    const t2 = window.setTimeout(measure, 300);
    const t3 = window.setTimeout(measure, 500);
    const t4 = window.setTimeout(measure, 720);
    window.addEventListener('resize', onScrollOrResize);
    window.addEventListener('scroll', onScrollOrResize, { capture: true, passive: true });
    return () => {
      if (scrollRafId !== null) window.cancelAnimationFrame(scrollRafId);
      if (initRafId !== null) window.cancelAnimationFrame(initRafId);
      if (retryTimerId !== null) window.clearTimeout(retryTimerId);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
      window.removeEventListener('resize', onScrollOrResize);
      window.removeEventListener('scroll', onScrollOrResize, true);
    };
  }, [active, safeIndex, steps]);

  if (!active || steps.length === 0) return null;

  const step = steps[safeIndex];
  const { vw, vh } = viewport;
  const pad = 6;

  const sTop = rect ? Math.max(4, Math.round(rect.top - pad)) : 0;
  const sLeft = rect ? Math.max(4, Math.round(rect.left - pad)) : 0;
  const sWidth = rect ? Math.min(vw - 8, Math.round(rect.width + pad * 2)) : 0;
  const sHeight = rect ? Math.round(rect.height + pad * 2) : 0;

  const bubbleWidth = Math.min(450, vw - 16);
  const estHeight = 205;
  let bubbleLeft = Math.max(8, Math.round((vw - bubbleWidth) / 2));
  let bubbleTop = Math.max(12, Math.round(vh / 2 - estHeight / 2));

  if (rect) {
    const refBox = avoidRect || rect;
    const spaceRight = vw - (refBox.right + 14);
    const spaceLeft = refBox.left - 14;
    const spaceBelow = vh - (sTop + sHeight);
    const spaceAbove = sTop;

    let placed = false;
    if (vw >= 880) {
      if (spaceRight >= bubbleWidth + 12) {
        bubbleLeft = Math.round(refBox.right + 16);
        bubbleTop = Math.max(
          16,
          Math.min(vh - estHeight - 16, Math.round(rect.top + rect.height / 2 - estHeight / 2))
        );
        placed = true;
      } else if (spaceLeft >= bubbleWidth + 12) {
        bubbleLeft = Math.round(refBox.left - bubbleWidth - 16);
        bubbleTop = Math.max(
          16,
          Math.min(vh - estHeight - 16, Math.round(rect.top + rect.height / 2 - estHeight / 2))
        );
        placed = true;
      }
    }

    if (!placed) {
      bubbleLeft = Math.max(
        8,
        Math.min(vw - bubbleWidth - 8, Math.round(sLeft + sWidth / 2 - bubbleWidth / 2))
      );
      if (step.prefer === 'top' && spaceAbove >= estHeight) {
        bubbleTop = Math.max(12, sTop - estHeight - 10);
      } else if (spaceBelow >= estHeight) {
        bubbleTop = Math.min(vh - estHeight - 12, sTop + sHeight + 14);
      } else if (spaceAbove >= estHeight) {
        bubbleTop = Math.max(12, sTop - estHeight - 10);
      } else {
        bubbleTop = Math.max(12, vh - estHeight - 16);
      }
    }
  }

  const isLastStep = safeIndex === steps.length - 1;

  return (
    <div className="fixed inset-0 z-[900] pointer-events-none">
      {!rect ? (
        <div
          className="fixed inset-0 bg-[#0b2545]/75 transition-opacity duration-300 pointer-events-auto"
          onClick={loopOnFinish ? undefined : onClose}
        />
      ) : (
        <div
          className="fixed rounded-2xl pointer-events-none transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            top: sTop,
            left: sLeft,
            width: sWidth,
            height: sHeight,
            boxShadow:
              '0 0 0 150vmax rgba(11,37,69,0.72), 0 0 0 4px #4ade80, 0 0 24px rgba(74,222,128,0.55)',
          }}
        />
      )}

      <div
        className="fixed z-[920] flex items-end gap-2 sm:gap-3 pointer-events-auto transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] animate-tour-bubble"
        style={{
          width: bubbleWidth,
          left: bubbleLeft,
          top: bubbleTop,
        }}
        role="dialog"
        aria-label="Plattform-Tutorial"
      >
        <div className="w-20 h-24 sm:w-32 sm:h-36 shrink-0 drop-shadow-[0_12px_20px_rgba(11,37,69,0.45)] animate-mascot-bounce flex items-end justify-center">
          <MascotAvatar mood={step.mood} className="w-full h-full" />
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-2xl border-2 border-emerald-300 flex-1 min-w-0">
          <div key={safeIndex} className="animate-tour-step">
            <span className="inline-block bg-emerald-100 text-emerald-900 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full uppercase mb-1.5">
              Schritt {safeIndex + 1} von {steps.length}
            </span>
            <h4 className="font-bold text-[#0b2545] text-sm sm:text-base mb-1">
              {step.title}
            </h4>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-3">
              {step.text}
            </p>
          </div>
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <button
              type="button"
              onClick={onClose}
              className="text-xs font-semibold text-slate-500 hover:text-[#0b2545] transition-colors cursor-pointer"
            >
              Überspringen
            </button>
            <div className="flex gap-1.5">
              {safeIndex > 0 && (
                <button
                  type="button"
                  onClick={() => setIndex((i) => Math.max(0, i - 1))}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[#0b2545] text-xs font-bold transition-colors cursor-pointer"
                >
                  ← Zurück
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  if (!isLastStep) {
                    setIndex((i) => i + 1);
                  } else if (onFinishAction) {
                    onFinishAction();
                  } else if (loopOnFinish) {
                    setIndex(0);
                  } else {
                    onClose();
                  }
                }}
                className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-[#0b2545] via-[#0d9488] to-[#16a34a] text-white text-xs font-bold transition-transform duration-150 hover:opacity-95 active:scale-[0.98] cursor-pointer"
              >
                {isLastStep
                  ? finishLabel || (loopOnFinish ? 'Von vorn ↺' : 'Fertig')
                  : 'Weiter →'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

