import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Brain,
  CheckCircle2,
  Gamepad2,
  HeartPulse,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { ANATOMIE_PORTRAIT_IMAGE } from '../constants/assets';

export const ANATOMIE_CHARACTER_SRC = ANATOMIE_PORTRAIT_IMAGE;

interface AnatomieWelcomeModalProps {
  open: boolean;
  teacherName?: string;
  onClose: () => void;
  onOpenTests: () => void;
  onOpenUpload: () => void;
}

interface WelcomeStep {
  id: string;
  meta: string;
  headline: string;
  subline: string;
  description: string;
  ctaLabel: string;
}

function getDisplayTeacherName(raw?: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return 'Frau Thialer';
  if (/^frau\s+/i.test(trimmed) || /^herr\s+/i.test(trimmed)) return trimmed;
  return `Frau ${trimmed}`;
}

export function AnatomieWelcomeModal({
  open,
  teacherName,
  onClose,
  onOpenTests,
  onOpenUpload,
}: AnatomieWelcomeModalProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [imgFailed, setImgFailed] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const addressedName = getDisplayTeacherName(teacherName);

  const steps: WelcomeStep[] = [
    {
      id: 'welcome',
      meta: '3BT1 LERNPLATTFORM · FACHBEREICH ANATOMIE',
      headline: `Willkommen, ${addressedName}!`,
      subline: 'Willkommen bei 3BT1',
      description:
        'Ihr persönlicher Anatomie-Lehrkraftbereich ist aktiv. Entdecken Sie die vorbereiteten Lerneinheiten, Audio-Podcasts und Werkzeuge für Ihre Klasse.',
      ctaLabel: 'Weiter',
    },
    {
      id: 'tools',
      meta: 'SCHRITT 2 VON 3 · IHRE WERKZEUGE IN ANATOMIE',
      headline: 'Alles für Ihren Unterricht an einem Ort',
      subline: 'Lernstudios, Uploads & Klassenüberblick',
      description:
        'Von strukturierten Zusammenfassungen bis zum direkten Datei-Upload – wählen Sie mit einem Klick, womit Sie starten möchten.',
      ctaLabel: 'Weiter',
    },
    {
      id: 'ready',
      meta: 'SCHRITT 3 VON 3 · STARTKLAR FÜR DIE 3BT1',
      headline: `Viel Freude beim Unterrichten, ${addressedName}!`,
      subline: 'Bereit für den Fachbereich Anatomie',
      description:
        'Starten Sie direkt in die interaktiven Anatomie-Tests oder laden Sie neue MP3-Dateien und Lernunterlagen für die Schülerinnen und Schüler hoch.',
      ctaLabel: 'Zu den Anatomie-Tests',
    },
  ];

  const totalSteps = steps.length;
  const activeStep = steps[Math.min(stepIndex, totalSteps - 1)];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === totalSteps - 1;

  useEffect(() => {
    if (open) {
      setStepIndex(0);
    }
  }, [open]);

  const handleNext = useCallback(() => {
    if (stepIndex < totalSteps - 1) {
      setStepIndex((prev) => prev + 1);
    } else {
      onOpenTests();
    }
  }, [stepIndex, totalSteps, onOpenTests]);

  const handleBack = useCallback(() => {
    setStepIndex((prev) => Math.max(0, prev - 1));
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        if (stepIndex < totalSteps - 1) {
          setStepIndex((prev) => prev + 1);
        }
      } else if (e.key === 'ArrowLeft') {
        if (stepIndex > 0) {
          setStepIndex((prev) => prev - 1);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose, stepIndex, totalSteps]);

  const overviewCards = [
    {
      icon: BookOpen,
      title: 'Anatomie-Lernstudios',
      text: 'Folien, Mindmaps, Lernzettel und Probetests direkt prüfen und präsentieren.',
      accent: 'text-[#0d9488] bg-teal-50 border-teal-200',
    },
    {
      icon: Upload,
      title: 'MP3 & Material hochladen',
      text: 'Eigene Audio-Erklärungen, PDFs und Arbeitsblätter für die 3BT1 bereitstellen.',
      accent: 'text-[#16a34a] bg-emerald-50 border-emerald-200',
    },
    {
      icon: Gamepad2,
      title: 'Bio-Flug & Klassenblick',
      text: 'Spielerische Abfragen rund um Knochen, Organe und Prüfungsstoff begleiten.',
      accent: 'text-[#0b2545] bg-slate-100 border-slate-200',
    },
  ];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="anatomie-welcome-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.12 : 0.28, ease: 'easeOut' }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="anatomie-welcome-title"
          className="fixed inset-0 z-[950] flex items-center justify-center p-3 sm:p-6 bg-[#0b2545]/75 backdrop-blur-md overflow-y-auto"
        >
          <motion.div
            key="anatomie-welcome-card"
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 24, scale: 0.96 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 16, scale: 0.97 }
            }
            transition={{
              duration: prefersReducedMotion ? 0.14 : 0.42,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative w-full max-w-3xl rounded-3xl bg-white border border-[#d8e6df] shadow-[0_28px_70px_rgba(11,37,69,0.42)] overflow-hidden my-auto"
          >
            {/* Oberer Willkommens-Bühnenbereich mit Charakter im Hintergrund bei „Willkommen bei 3BT1“ */}
            <div className="relative overflow-hidden bg-gradient-to-br from-[#ffffff] via-[#f4faf7] to-[#e4f6ee] border-b border-[#d8e6df] px-5 pt-6 pb-7 sm:px-9 sm:pt-8 sm:pb-9">
              {/* Weicher Charakter-Hintergrund direkt hinter „Willkommen bei 3BT1“ */}
              {!imgFailed && (
                <motion.div
                  aria-hidden="true"
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0.2 }
                      : { opacity: 0, scale: 1.06 }
                  }
                  animate={
                    prefersReducedMotion
                      ? { opacity: 0.22 }
                      : {
                          opacity: stepIndex === 0 ? 0.24 : 0.16,
                          scale: stepIndex === 0 ? 1 : 1.04,
                          y: [0, -6, 0],
                        }
                  }
                  transition={{
                    opacity: { duration: 0.5 },
                    scale: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
                    y: prefersReducedMotion
                      ? undefined
                      : { duration: 6, repeat: Infinity, ease: 'easeInOut' },
                  }}
                  className="pointer-events-none select-none absolute inset-y-0 right-[-4%] sm:right-[4%] w-[270px] sm:w-[360px] flex items-center justify-center"
                  style={{
                    WebkitMaskImage:
                      'radial-gradient(ellipse 72% 72% at 50% 48%, rgba(0,0,0,0.95) 32%, rgba(0,0,0,0) 76%)',
                    maskImage:
                      'radial-gradient(ellipse 72% 72% at 50% 48%, rgba(0,0,0,0.95) 32%, rgba(0,0,0,0) 76%)',
                  }}
                >
                  <img
                    src={ANATOMIE_CHARACTER_SRC}
                    alt=""
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="w-full h-full object-contain mix-blend-multiply"
                  />
                </motion.div>
              )}

              {/* Schließen-Button (min 44px Hit-Target) */}
              <button
                type="button"
                onClick={onClose}
                aria-label="Willkommensfenster schließen"
                className="absolute top-3.5 right-3.5 z-20 w-11 h-11 rounded-full bg-white/90 hover:bg-white border border-[#d8e6df] text-slate-600 hover:text-[#0b2545] flex items-center justify-center shadow-xs transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="relative z-10 flex flex-col sm:flex-row items-center gap-5 sm:gap-8">
                {/* Animiertes Charakter-Porträt im Vordergrund */}
                <motion.div
                  initial={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 0, scale: 0.84, y: 12 }
                  }
                  animate={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : {
                          opacity: 1,
                          scale: stepIndex === 2 ? 1.04 : 1,
                          y: [0, -5, 0],
                        }
                  }
                  transition={{
                    opacity: { duration: 0.45 },
                    scale: { type: 'spring', stiffness: 220, damping: 20 },
                    y: prefersReducedMotion
                      ? undefined
                      : { duration: 4.2, repeat: Infinity, ease: 'easeInOut' },
                  }}
                  className="relative shrink-0"
                >
                  {/* Sanfter Lichtkranz hinter dem Charakter */}
                  <div
                    aria-hidden="true"
                    className="absolute -inset-2 rounded-[2rem] bg-gradient-to-br from-[#0d9488]/20 via-[#16a34a]/15 to-[#0b2545]/10 blur-md"
                  />
                  <div className="relative w-36 h-36 sm:w-44 sm:h-44 rounded-[1.75rem] bg-white border-2 border-emerald-200/90 shadow-lg overflow-hidden flex items-center justify-center">
                    {!imgFailed ? (
                      <img
                        src={ANATOMIE_CHARACTER_SRC}
                        alt="Anatomie-Charakter von Frau Thialer"
                        referrerPolicy="no-referrer"
                        onError={() => setImgFailed(true)}
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center text-[#0d9488] p-4 text-center">
                        <HeartPulse className="w-11 h-11 mb-1.5" />
                        <span className="text-xs font-extrabold tracking-wide uppercase">
                          Anatomie
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Schwebende Anatomie-Akzente rund um den Charakter */}
                  {!prefersReducedMotion && (
                    <>
                      <motion.div
                        aria-hidden="true"
                        animate={{ y: [0, -4, 0], rotate: [-4, 4, -4] }}
                        transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
                        className="absolute -top-2 -right-2 w-9 h-9 rounded-xl bg-white border border-emerald-200 shadow-md flex items-center justify-center text-rose-500"
                      >
                        <HeartPulse className="w-4 h-4" />
                      </motion.div>
                      <motion.div
                        aria-hidden="true"
                        animate={{ y: [0, 4, 0], rotate: [3, -3, 3] }}
                        transition={{
                          duration: 3.8,
                          repeat: Infinity,
                          ease: 'easeInOut',
                          delay: 0.4,
                        }}
                        className="absolute -bottom-2 -left-2 w-9 h-9 rounded-xl bg-white border border-teal-200 shadow-md flex items-center justify-center text-[#0d9488]"
                      >
                        <Brain className="w-4 h-4" />
                      </motion.div>
                    </>
                  )}
                </motion.div>

                {/* „Willkommen bei 3BT1“ + Animierte Schritt-Überschrift */}
                <div className="flex-1 min-w-0 text-center sm:text-left pr-0 sm:pr-8">
                  <p className="text-[11px] sm:text-xs font-bold tracking-[0.14em] uppercase text-[#0d9488] mb-2">
                    {activeStep.meta}
                  </p>

                  <div className="inline-block rounded-2xl bg-white/75 backdrop-blur-xs px-3 py-1.5 sm:px-0 sm:py-0 sm:bg-transparent sm:backdrop-blur-none">
                    <p className="font-display text-sm sm:text-base font-extrabold text-[#0f5c2b] tracking-tight mb-1 flex items-center justify-center sm:justify-start gap-1.5">
                      <Sparkles className="w-4 h-4 text-[#16a34a] shrink-0" />
                      <span>{activeStep.subline}</span>
                    </p>
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeStep.id}
                      initial={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, y: 10 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      exit={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, y: -8 }
                      }
                      transition={{
                        duration: prefersReducedMotion ? 0.12 : 0.26,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    >
                      <h2
                        id="anatomie-welcome-title"
                        className="font-display text-2xl sm:text-3xl font-extrabold text-[#0b2545] tracking-tight leading-tight text-balance mb-2.5"
                      >
                        {activeStep.headline}
                      </h2>
                      <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed max-w-xl mx-auto sm:mx-0">
                        {activeStep.description}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>

            {/* Mittlerer interaktiver Schritt-Inhalt */}
            <div className="px-5 py-5 sm:px-9 sm:py-6 bg-white">
              <AnimatePresence mode="wait">
                {stepIndex === 0 && (
                  <motion.div
                    key="step-0-body"
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
                    transition={{ duration: prefersReducedMotion ? 0.12 : 0.28 }}
                    className="grid grid-cols-1 sm:grid-cols-3 gap-3"
                  >
                    <div className="rounded-2xl border border-[#d8e6df] bg-[#f8fbfa] p-4">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#0d9488] mb-1">
                        Fachbereich
                      </p>
                      <p className="font-display font-bold text-[#0b2545] text-base">
                        Anatomie · 3BT1
                      </p>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        Alle Einheiten rund um Bewegungsapparat, Organe &amp; Gewebe.
                      </p>
                    </div>
                    <div className="rounded-2xl border border-[#d8e6df] bg-[#f8fbfa] p-4">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#16a34a] mb-1">
                        Lehrkraft
                      </p>
                      <p className="font-display font-bold text-[#0b2545] text-base">
                        {addressedName}
                      </p>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        Direkter Zugriff auf Lernstudios &amp; Unterrichtsmaterial.
                      </p>
                    </div>
                    <div className="rounded-2xl border border-[#d8e6df] bg-[#f8fbfa] p-4">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#0b2545] mb-1">
                        Status
                      </p>
                      <p className="font-display font-bold text-[#0b2545] text-base flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-[#16a34a] shrink-0" />
                        <span>Aktiv &amp; Bereit</span>
                      </p>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        Klicken Sie auf „Weiter“ für den kurzen Rundgang.
                      </p>
                    </div>
                  </motion.div>
                )}

                {stepIndex === 1 && (
                  <motion.div
                    key="step-1-body"
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: prefersReducedMotion ? 0.12 : 0.25 }}
                    className="grid grid-cols-1 sm:grid-cols-3 gap-3"
                  >
                    {overviewCards.map((card, idx) => {
                      const Icon = card.icon;
                      return (
                        <motion.div
                          key={card.title}
                          initial={
                            prefersReducedMotion
                              ? { opacity: 0 }
                              : { opacity: 0, y: 14, scale: 0.97 }
                          }
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          transition={{
                            duration: prefersReducedMotion ? 0.1 : 0.32,
                            delay: prefersReducedMotion ? 0 : idx * 0.08,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="rounded-2xl border border-[#d8e6df] bg-white p-4 shadow-xs"
                        >
                          <div
                            className={`w-10 h-10 rounded-xl border flex items-center justify-center mb-3 ${card.accent}`}
                          >
                            <Icon className="w-5 h-5" />
                          </div>
                          <h3 className="font-display font-bold text-[#0b2545] text-sm mb-1">
                            {card.title}
                          </h3>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            {card.text}
                          </p>
                        </motion.div>
                      );
                    })}
                  </motion.div>
                )}

                {stepIndex === 2 && (
                  <motion.div
                    key="step-2-body"
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
                    transition={{ duration: prefersReducedMotion ? 0.12 : 0.28 }}
                    className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50/75 via-teal-50/60 to-white p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                  >
                    <div>
                      <p className="font-display font-bold text-[#0b2545] text-base mb-1">
                        Womit möchten Sie direkt loslegen?
                      </p>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        Öffnen Sie direkt die Anatomie-Einheiten oder laden Sie neue MP3s und Arbeitsmaterialien für die 3BT1 hoch.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onOpenUpload}
                      className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl border border-[#d8e6df] bg-white hover:border-[#0d9488] text-[#0b2545] text-xs sm:text-sm font-bold transition-colors cursor-pointer shrink-0 shadow-xs"
                    >
                      <Upload className="w-4 h-4 text-[#0d9488]" />
                      <span>MP3 &amp; Material hochladen</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Footer-Navigation mit Fortschrittsindikator & Weiter-Button */}
              <div className="mt-6 pt-4 border-t border-[#e7f0eb] flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-3">
                  <div
                    className="flex items-center gap-1.5"
                    aria-label={`Schritt ${stepIndex + 1} von ${totalSteps}`}
                  >
                    {steps.map((s, idx) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setStepIndex(idx)}
                        aria-label={`Zu Schritt ${idx + 1} wechseln`}
                        className="p-1.5 cursor-pointer group"
                      >
                        <span
                          className={`block h-2 rounded-full transition-all duration-300 ${
                            idx === stepIndex
                              ? 'w-7 bg-gradient-to-r from-[#0b2545] via-[#0d9488] to-[#16a34a]'
                              : idx < stepIndex
                              ? 'w-2.5 bg-[#0d9488]/60 group-hover:bg-[#0d9488]'
                              : 'w-2.5 bg-slate-200 group-hover:bg-slate-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    className="min-h-[44px] px-2 text-xs sm:text-sm font-semibold text-slate-500 hover:text-[#0b2545] transition-colors cursor-pointer"
                  >
                    Überspringen
                  </button>
                </div>

                <div className="flex items-center gap-2.5">
                  {!isFirst && (
                    <button
                      type="button"
                      onClick={handleBack}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 rounded-xl border border-[#d8e6df] bg-[#f4f7f6] hover:bg-slate-100 text-[#0b2545] text-sm font-bold transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Zurück</span>
                    </button>
                  )}

                  <motion.button
                    type="button"
                    whileHover={prefersReducedMotion ? undefined : { scale: 1.02 }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                    onClick={handleNext}
                    className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 sm:px-6 rounded-xl bg-gradient-to-r from-[#0b2545] via-[#0d9488] to-[#16a34a] text-white text-sm font-bold shadow-md hover:opacity-95 transition-opacity cursor-pointer"
                  >
                    <span>{activeStep.ctaLabel}</span>
                    {!isLast && <ArrowRight className="w-4 h-4" />}
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
