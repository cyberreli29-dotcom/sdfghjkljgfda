import React, { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Edit3,
  HelpCircle,
  RotateCcw,
  Save,
  Trophy,
  X,
  XCircle,
} from 'lucide-react';
import type { LessonSlideQuestion } from '../../types';
import type { ResolvedPowerPointSlide } from '../../utils/unitSlides';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

interface SlideQuestionsPanelProps {
  deckId: string;
  slide: ResolvedPowerPointSlide;
  questions: [LessonSlideQuestion, LessonSlideQuestion, LessonSlideQuestion];
  answersByQuestionId: Record<string, number>;
  deckProgress: { solved: number; total: number };
  isTeacherOrAdmin: boolean;
  onSelectOption: (questionId: string, optionIndex: number) => void;
  onResetSlideAnswers: (slideNumber: number) => void;
  onSaveCustomQuestions: (
    slideNumber: number,
    edited: [LessonSlideQuestion, LessonSlideQuestion, LessonSlideQuestion]
  ) => Promise<void>;
  onOpenLiveQuiz?: () => void;
}

export function SlideQuestionsPanel({
  deckId,
  slide,
  questions,
  answersByQuestionId,
  deckProgress,
  isTeacherOrAdmin,
  onSelectOption,
  onResetSlideAnswers,
  onSaveCustomQuestions,
  onOpenLiveQuiz,
}: SlideQuestionsPanelProps) {
  const [editing, setEditing] = useState(false);
  const [draftQuestions, setDraftQuestions] = useState<
    [LessonSlideQuestion, LessonSlideQuestion, LessonSlideQuestion]
  >(questions);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  useEffect(() => {
    setDraftQuestions(questions);
    setEditing(false);
    setEditError(null);
  }, [deckId, slide.slideNumber, questions]);

  const slideSolvedCount = questions.filter(
    (q) => answersByQuestionId[q.id] === q.correctIndex
  ).length;
  const slideAnsweredCount = questions.filter(
    (q) => typeof answersByQuestionId[q.id] === 'number'
  ).length;

  const handleSaveEditor = async () => {
    for (let i = 0; i < 3; i += 1) {
      const q = draftQuestions[i];
      if (!q.prompt.trim()) {
        setEditError(`Bitte Fragetext für Frage ${i + 1} eingeben.`);
        return;
      }
      if (q.options.some((o) => !o.trim())) {
        setEditError(`Bitte alle 4 Antwortoptionen bei Frage ${i + 1} ausfüllen.`);
        return;
      }
    }
    setSavingEdit(true);
    setEditError(null);
    try {
      await onSaveCustomQuestions(slide.slideNumber, draftQuestions);
      setEditing(false);
    } catch (err) {
      setEditError(
        err instanceof Error ? err.message : 'Speichern der Fragen fehlgeschlagen.'
      );
    } finally {
      setSavingEdit(false);
    }
  };

  return (
    <section
      aria-label={`3 Fragen zu Folie ${slide.slideNumber}`}
      data-testid="slide-questions-panel"
      className="bg-white border border-[#d8e6df] rounded-2xl shadow-xs overflow-hidden flex flex-col"
    >
      {/* Crisp Navy Header synced to active slide */}
      <div className="bg-[#0b2545] text-white px-4 py-3 flex items-center justify-between gap-2 flex-wrap">
        <div className="min-w-0">
          <div className="text-[11px] font-bold uppercase tracking-wider text-teal-300">
            Folie {slide.slideNumber} · Verständnis-Check
          </div>
          <h3 className="font-display text-sm sm:text-base font-bold truncate mt-0.5">
            {slide.title}
          </h3>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span
            data-testid="slide-questions-score"
            className="px-2.5 py-1 rounded-lg bg-white/10 font-mono text-xs font-bold tabular-nums text-white"
          >
            {slideSolvedCount} / 3 richtig
          </span>
          {isTeacherOrAdmin && (
            <button
              type="button"
              onClick={() => {
                setDraftQuestions(questions);
                setEditing((v) => !v);
                setEditError(null);
              }}
              className="inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-lg bg-white/12 hover:bg-white/20 text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
            >
              <Edit3 className="w-3.5 h-3.5 text-teal-300" />
              <span>{editing ? 'Abbrechen' : 'Bearbeiten'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Progress & Quick Actions Bar */}
      <div className="px-4 py-2.5 bg-[#f8fbfa] border-b border-[#d8e6df] flex items-center justify-between gap-2 flex-wrap text-xs">
        <span className="font-medium text-slate-600">
          Gesamtfortschritt:{' '}
          <strong className="font-mono text-[#0b2545] tabular-nums">
            {deckProgress.solved} / {deckProgress.total}
          </strong>
        </span>

        <div className="flex items-center gap-2">
          {slideAnsweredCount > 0 && !editing && (
            <button
              type="button"
              onClick={() => onResetSlideAnswers(slide.slideNumber)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:border-[#0d9488] text-slate-700 font-semibold cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3 h-3 text-[#0d9488]" />
              <span>Zurücksetzen</span>
            </button>
          )}
          {onOpenLiveQuiz && (
            <button
              type="button"
              onClick={onOpenLiveQuiz}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 border border-[#0d9488]/30 hover:bg-emerald-100 text-[#0f766e] font-bold cursor-pointer whitespace-nowrap"
            >
              <Trophy className="w-3 h-3" />
              <span>Als Live-Quiz starten</span>
            </button>
          )}
        </div>
      </div>

      {/* Editor Mode for Teachers */}
      {editing ? (
        <div className="p-4 space-y-4 max-h-[620px] overflow-y-auto">
          {editError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
              {editError}
            </div>
          )}

          {draftQuestions.map((q, qIdx) => (
            <div
              key={q.id}
              className="p-3.5 rounded-2xl border border-[#d8e6df] bg-[#f8fbfa] space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-[#0d9488]">
                  FRAGE 0{qIdx + 1} · Folie {slide.slideNumber}
                </span>
              </div>
              <input
                type="text"
                value={q.prompt}
                onChange={(e) => {
                  const next = [...draftQuestions] as [
                    LessonSlideQuestion,
                    LessonSlideQuestion,
                    LessonSlideQuestion
                  ];
                  next[qIdx] = { ...q, prompt: e.target.value };
                  setDraftQuestions(next);
                }}
                placeholder="Fragetext eingeben…"
                className="w-full min-h-[38px] px-3 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-semibold text-[#0b2545]"
              />

              <div className="space-y-1.5">
                {q.options.map((opt, optIdx) => {
                  const isCorrect = q.correctIndex === optIdx;
                  return (
                    <div key={optIdx} className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const next = [...draftQuestions] as [
                            LessonSlideQuestion,
                            LessonSlideQuestion,
                            LessonSlideQuestion
                          ];
                          next[qIdx] = { ...q, correctIndex: optIdx };
                          setDraftQuestions(next);
                        }}
                        aria-label={`Option ${OPTION_LETTERS[optIdx]} als richtig markieren`}
                        className={`w-7 h-7 rounded-lg font-mono text-xs font-bold flex items-center justify-center shrink-0 cursor-pointer border ${
                          isCorrect
                            ? 'bg-[#0d9488] text-white border-[#0d9488]'
                            : 'bg-white text-slate-600 border-slate-200'
                        }`}
                      >
                        {isCorrect ? <Check className="w-3.5 h-3.5" /> : OPTION_LETTERS[optIdx]}
                      </button>
                      <input
                        type="text"
                        value={opt}
                        onChange={(e) => {
                          const next = [...draftQuestions] as [
                            LessonSlideQuestion,
                            LessonSlideQuestion,
                            LessonSlideQuestion
                          ];
                          const nextOpts = [...q.options] as [string, string, string, string];
                          nextOpts[optIdx] = e.target.value;
                          next[qIdx] = { ...q, options: nextOpts };
                          setDraftQuestions(next);
                        }}
                        className="flex-1 min-h-[34px] px-2.5 rounded-lg border border-slate-200 bg-white text-xs text-[#0b2545]"
                      />
                    </div>
                  );
                })}
              </div>

              <input
                type="text"
                value={q.explanation}
                onChange={(e) => {
                  const next = [...draftQuestions] as [
                    LessonSlideQuestion,
                    LessonSlideQuestion,
                    LessonSlideQuestion
                  ];
                  next[qIdx] = { ...q, explanation: e.target.value };
                  setDraftQuestions(next);
                }}
                placeholder="Kurze Erklärung nach Antwort…"
                className="w-full min-h-[34px] px-2.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-700"
              />
            </div>
          ))}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="inline-flex items-center gap-1 min-h-[40px] px-3.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Abbrechen</span>
            </button>
            <button
              type="button"
              disabled={savingEdit}
              onClick={() => void handleSaveEditor()}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-xl bg-[#0b2545] hover:bg-[#133868] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5 text-teal-300" />
              <span>{savingEdit ? 'Speichere…' : 'Folien-Fragen speichern'}</span>
            </button>
          </div>
        </div>
      ) : (
        /* 3 Interactive Questions */
        <div className="p-3.5 space-y-3.5 max-h-[640px] overflow-y-auto">
          {questions.map((q, qIdx) => {
            const selectedIdx = answersByQuestionId[q.id];
            const isAnswered = typeof selectedIdx === 'number';
            const isCorrect = isAnswered && selectedIdx === q.correctIndex;

            return (
              <article
                key={q.id}
                data-testid={`slide-question-card-${qIdx + 1}`}
                className="p-3.5 rounded-2xl border border-[#d8e6df] bg-[#f8fbfa]/70 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span className="w-7 h-7 rounded-lg bg-[#0b2545] text-white font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      0{qIdx + 1}
                    </span>
                    <h4 className="font-display text-xs sm:text-sm font-bold text-[#0b2545] leading-snug">
                      {q.prompt}
                    </h4>
                  </div>

                  {isAnswered && (
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-bold shrink-0 ${
                        isCorrect ? 'text-[#0f766e]' : 'text-rose-700'
                      }`}
                    >
                      {isCorrect ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Richtig</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4" />
                          <span>Falsch</span>
                        </>
                      )}
                    </span>
                  )}
                </div>

                <div className="space-y-1.5">
                  {q.options.map((opt, optIdx) => {
                    const isThisSelected = isAnswered && selectedIdx === optIdx;
                    const isThisCorrect = q.correctIndex === optIdx;

                    let rowStyle =
                      'bg-white border-[#d8e6df] text-[#0b2545] hover:border-[#0d9488] hover:bg-emerald-50/40';
                    if (isAnswered) {
                      if (isThisCorrect) {
                        rowStyle =
                          'bg-emerald-50 border-[#0d9488] text-[#0b2545] font-semibold';
                      } else if (isThisSelected) {
                        rowStyle = 'bg-rose-50 border-rose-300 text-rose-900';
                      } else {
                        rowStyle = 'bg-white/70 border-slate-200 text-slate-500';
                      }
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        data-testid={`slide-q-${qIdx + 1}-opt-${optIdx}`}
                        onClick={() => onSelectOption(q.id, optIdx)}
                        className={`w-full min-h-[40px] px-3 py-2 rounded-xl border text-left text-xs leading-snug flex items-center gap-2.5 cursor-pointer transition-colors ${rowStyle}`}
                      >
                        <span
                          className={`w-6 h-6 rounded-md font-mono text-[11px] font-bold flex items-center justify-center shrink-0 ${
                            isAnswered && isThisCorrect
                              ? 'bg-[#0d9488] text-white'
                              : isAnswered && isThisSelected
                              ? 'bg-rose-600 text-white'
                              : 'bg-slate-100 text-[#0b2545]'
                          }`}
                        >
                          {OPTION_LETTERS[optIdx]}
                        </span>
                        <span className="flex-1">{opt}</span>
                        {isAnswered && isThisCorrect && (
                          <CheckCircle2 className="w-4 h-4 text-[#0d9488] shrink-0" />
                        )}
                        {isAnswered && isThisSelected && !isThisCorrect && (
                          <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {isAnswered && q.explanation && (
                  <div className="rounded-xl bg-white border border-slate-200 px-3 py-2 text-xs text-slate-700 leading-relaxed flex items-start gap-2">
                    <HelpCircle className="w-3.5 h-3.5 text-[#0d9488] shrink-0 mt-0.5" />
                    <span>{q.explanation}</span>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
