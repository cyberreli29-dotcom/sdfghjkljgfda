import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import {
  BC1_EX1_ITEMS,
  BC1_EX2_ITEMS,
  BC1_EX2_KEYWORD_POOL,
  BC1_EX4_CORRECT_INDEX,
  BC1_EX4_OPTIONS,
  BC2_EX3_CHIPS,
  BC2_EX4_TABLE,
} from '../../constants/englishBarChartsUnitData';
import type { InteractiveWorksheetContent } from '../../types';
import { safeGetLocal, safeSetLocal } from '../../utils/storage';
import {
  isBarChart2OrderCorrect,
  isWorksheetAnswerMatch,
} from '../../utils/worksheetEngine';

export interface WorksheetSavedAnswers {
  bc1Ex1: Record<string, string>;
  bc1Ex2Keyword: Record<string, string>;
  bc1Ex2Sentence: Record<string, string>;
  bc1Ex3: {
    beef: string;
    tomatoes: string;
    totalFoods: string;
    meatCount: string;
  };
  bc1Ex4Index: number | null;
  bc1Ex5: {
    fourth: string;
    fruit: string;
    vegetables: string;
    meat: string;
    inexpensive: string;
  };
  bc1Step3Opinion: string;
  bc2Ex1: {
    title: string;
    type: string;
    source: string;
    surveyed: string;
    topic: string;
  };
  bc2Ex2Vertical: string;
  bc2Ex2Horizontal: string;
  bc2Ex3OrderIds: string[];
  bc2Ex3Written: string;
  bc2Ex4Table: Record<number, string>;
  bc2Step3Opinion: string;
  bc3SeparateSheetText: string;
}

const DEFAULT_ANSWERS: WorksheetSavedAnswers = {
  bc1Ex1: {},
  bc1Ex2Keyword: {},
  bc1Ex2Sentence: {},
  bc1Ex3: { beef: '', tomatoes: '', totalFoods: '', meatCount: '' },
  bc1Ex4Index: null,
  bc1Ex5: { fourth: '', fruit: '', vegetables: '', meat: '', inexpensive: '' },
  bc1Step3Opinion: '',
  bc2Ex1: { title: '', type: '', source: '', surveyed: '', topic: '' },
  bc2Ex2Vertical: '',
  bc2Ex2Horizontal: '',
  bc2Ex3OrderIds: [],
  bc2Ex3Written: '',
  bc2Ex4Table: {},
  bc2Step3Opinion: '',
  bc3SeparateSheetText: '',
};

interface WorksheetMobileExercisesProps {
  testId: string;
  worksheet: InteractiveWorksheetContent;
  focusSection?: 'all' | 'bc1' | 'bc2' | 'bc3';
  onOpenPageInAnnotator: (pageNumber: number) => void;
}

function loadAnswers(key: string): WorksheetSavedAnswers {
  const raw = safeGetLocal(key);
  if (!raw) return DEFAULT_ANSWERS;
  try {
    const parsed = JSON.parse(raw) as Partial<WorksheetSavedAnswers>;
    return {
      ...DEFAULT_ANSWERS,
      ...parsed,
      bc1Ex3: { ...DEFAULT_ANSWERS.bc1Ex3, ...(parsed.bc1Ex3 || {}) },
      bc1Ex5: { ...DEFAULT_ANSWERS.bc1Ex5, ...(parsed.bc1Ex5 || {}) },
      bc2Ex1: { ...DEFAULT_ANSWERS.bc2Ex1, ...(parsed.bc2Ex1 || {}) },
    };
  } catch {
    return DEFAULT_ANSWERS;
  }
}

export function WorksheetMobileExercises({
  testId,
  worksheet,
  focusSection = 'all',
  onOpenPageInAnnotator,
}: WorksheetMobileExercisesProps) {
  const storageKey = `3bt1_ws_answers_${testId}`;
  const [answers, setAnswers] = useState<WorksheetSavedAnswers>(() => loadAnswers(storageKey));
  const [checked, setChecked] = useState(false);
  const [showSolutions, setShowSolutions] = useState(false);
  const [activeChartSection, setActiveChartSection] = useState<'bc1' | 'bc2' | 'bc3'>(
    focusSection === 'bc2' ? 'bc2' : focusSection === 'bc3' ? 'bc3' : 'bc1'
  );
  const [showRefImage, setShowRefImage] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 640 : true
  );

  useEffect(() => {
    if (focusSection === 'bc1' || focusSection === 'bc2' || focusSection === 'bc3') {
      setActiveChartSection(focusSection);
    }
  }, [focusSection]);

  useEffect(() => {
    safeSetLocal(storageKey, JSON.stringify(answers));
  }, [answers, storageKey]);

  const refPageNumber =
    activeChartSection === 'bc1' ? 2 : activeChartSection === 'bc2' ? 5 : 8;
  const refPage = worksheet.pages.find((p) => p.pageNumber === refPageNumber);

  const toggleOrderChip = (id: string) => {
    setAnswers((prev) => {
      const exists = prev.bc2Ex3OrderIds.includes(id);
      return {
        ...prev,
        bc2Ex3OrderIds: exists
          ? prev.bc2Ex3OrderIds.filter((item) => item !== id)
          : [...prev.bc2Ex3OrderIds, id],
      };
    });
  };

  const resetAllAnswers = () => {
    setAnswers(DEFAULT_ANSWERS);
    setChecked(false);
    setShowSolutions(false);
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Section Switcher: Bar Chart 1 / Bar Chart 2 / Bar Chart 3 */}
      <div className="bg-white border border-slate-200 rounded-2xl p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Bar Charts Aufgabenbereiche"
          className="grid grid-cols-3 gap-1.5 w-full sm:w-auto"
        >
          {(
            [
              { id: 'bc1', label: 'Bar Chart 1', sub: 'S. 6–7' },
              { id: 'bc2', label: 'Bar Chart 2', sub: 'S. 9–10' },
              { id: 'bc3', label: 'Bar Chart 3', sub: 'S. 11' },
            ] as const
          ).map((sec) => (
            <button
              key={sec.id}
              type="button"
              role="tab"
              aria-selected={activeChartSection === sec.id}
              onClick={() => setActiveChartSection(sec.id)}
              className={`px-3 py-2 min-h-[44px] rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer text-center ${
                activeChartSection === sec.id
                  ? 'bg-[#0b2545] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <span className="block leading-tight">{sec.label}</span>
              <span className="block text-[10px] font-mono opacity-80">{sec.sub}</span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setChecked(true);
              setShowSolutions((prev) => !prev);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 min-h-[44px] rounded-xl bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs sm:text-sm font-bold cursor-pointer transition-colors"
          >
            {showSolutions ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            <span>{showSolutions ? 'Lösungen ausblenden' : 'Prüfen & Lösungen'}</span>
          </button>

          <button
            type="button"
            onClick={resetAllAnswers}
            className="inline-flex items-center gap-1.5 px-3 min-h-[44px] rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Zurücksetzen</span>
          </button>
        </div>
      </div>

      {/* Collapsible Reference Chart (so mobile users see the exact PDF chart while typing) */}
      {refPage && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <button
            type="button"
            onClick={() => setShowRefImage((v) => !v)}
            className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left bg-slate-50/80 hover:bg-slate-100/80 cursor-pointer"
          >
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#0d9488]">
                Diagramm-Vorlage (PDF Seite {refPage.pageNumber})
              </p>
              <p className="text-sm font-bold text-[#0b2545] truncate">{refPage.title}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs font-semibold text-slate-600">
                {showRefImage ? 'Einklappen' : 'Anzeigen'}
              </span>
              {showRefImage ? (
                <ChevronUp className="w-4 h-4 text-slate-600" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-600" />
              )}
            </div>
          </button>
          {showRefImage && (
            <div className="p-3 sm:p-4 bg-white border-t border-slate-100 flex flex-col items-center gap-2">
              <img
                src={refPage.imageUrl}
                alt={refPage.title}
                className="w-full max-w-xl rounded-xl border border-slate-200 object-contain"
              />
              <button
                type="button"
                onClick={() => onOpenPageInAnnotator(refPage.pageNumber)}
                className="text-xs font-bold text-[#0d9488] hover:underline cursor-pointer min-h-[36px]"
              >
                Seite {refPage.pageNumber} direkt mit Stift/Notizen öffnen →
              </button>
            </div>
          )}
        </div>
      )}

      {/* ================= BAR CHART 1 ================= */}
      {activeChartSection === 'bc1' && (
        <div className="space-y-5">
          {/* Step 1 - Exercise 1 */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-mono font-bold text-[#0d9488]">
                  PDF Seite 3 (Buch S. 6) · Step 1 Basic information
                </p>
                <h3 className="font-display text-lg font-bold text-[#0b2545]">
                  1. Fill in the missing information
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onOpenPageInAnnotator(3)}
                className="px-3 min-h-[38px] rounded-xl border border-slate-200 text-xs font-bold text-[#0b2545] hover:bg-slate-50 cursor-pointer"
              >
                Auf 1:1 Blatt schreiben
              </button>
            </div>

            <div className="space-y-3">
              {BC1_EX1_ITEMS.map((item) => {
                const val = answers.bc1Ex1[item.id] || '';
                const matched = checked && isWorksheetAnswerMatch(val, item.accepted);
                return (
                  <div key={item.id} className="p-3 rounded-xl bg-slate-50/70 border border-slate-200 space-y-1.5">
                    <label
                      htmlFor={item.id}
                      className="block text-sm font-semibold text-[#0b2545]"
                    >
                      <span className="font-mono text-[#0d9488] mr-1.5">{item.letter}</span>
                      {item.question}
                    </label>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                      {item.prefix && (
                        <span className="text-sm font-medium text-slate-700 italic shrink-0">
                          {item.prefix}
                        </span>
                      )}
                      <input
                        id={item.id}
                        type="text"
                        value={val}
                        onChange={(e) =>
                          setAnswers((prev) => ({
                            ...prev,
                            bc1Ex1: { ...prev.bc1Ex1, [item.id]: e.target.value },
                          }))
                        }
                        placeholder="Deine Antwort auf Englisch..."
                        className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm text-[#0b2545] focus:outline-none focus:border-[#0d9488]"
                      />
                    </div>
                    {checked && val.trim() && (
                      <div className="flex items-center gap-1.5 text-xs font-semibold">
                        {matched ? (
                          <span className="text-emerald-700 inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Richtig / Schlüsselwort erkannt
                          </span>
                        ) : (
                          <span className="text-amber-700 inline-flex items-center gap-1">
                            <XCircle className="w-3.5 h-3.5" /> Prüfe mit Musterlösung
                          </span>
                        )}
                      </div>
                    )}
                    {showSolutions && (
                      <p className="text-xs text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5">
                        <strong>Musterlösung:</strong> {item.sample}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Step 1 - Exercise 2 */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-4">
            <div>
              <h3 className="font-display text-lg font-bold text-[#0b2545]">
                2. Fill in the spaces using the keywords, then complete the sentences
              </h3>
              <p className="text-xs text-slate-600 mt-1">
                Keywords:{' '}
                <span className="font-semibold text-[#0b2545]">
                  {BC1_EX2_KEYWORD_POOL.join(' · ')}
                </span>
              </p>
            </div>

            <div className="space-y-3">
              {BC1_EX2_ITEMS.map((item) => {
                const kw = answers.bc1Ex2Keyword[item.id] || '';
                const rest = answers.bc1Ex2Sentence[item.id] || '';
                const kwOk = checked && kw.toLowerCase() === item.correctKeyword.toLowerCase();
                const isItemC = item.id === 'bc1-ex2-c';

                return (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-xl bg-slate-50/70 border border-slate-200 space-y-2"
                  >
                    <div className="flex flex-wrap items-center gap-2 text-sm text-[#0b2545]">
                      <span className="font-mono font-bold text-[#0d9488]">{item.letter}</span>
                      <span>{item.beforeKeyword}</span>
                      {isItemC ? (
                        <>
                          <input
                            type="text"
                            aria-label={`${item.letter} Satzteil vor type of`}
                            value={rest}
                            onChange={(e) =>
                              setAnswers((prev) => ({
                                ...prev,
                                bc1Ex2Sentence: {
                                  ...prev.bc1Ex2Sentence,
                                  [item.id]: e.target.value,
                                },
                              }))
                            }
                            placeholder="simple horizontal..."
                            className="min-h-[40px] px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-sm flex-1 min-w-[160px]"
                          />
                          <span>type of</span>
                          <select
                            aria-label={`${item.letter} Keyword`}
                            value={kw}
                            onChange={(e) =>
                              setAnswers((prev) => ({
                                ...prev,
                                bc1Ex2Keyword: {
                                  ...prev.bc1Ex2Keyword,
                                  [item.id]: e.target.value,
                                },
                              }))
                            }
                            className="min-h-[40px] px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-sm font-semibold"
                          >
                            <option value="">Keyword...</option>
                            {BC1_EX2_KEYWORD_POOL.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </>
                      ) : (
                        <>
                          <select
                            aria-label={`${item.letter} Keyword`}
                            value={kw}
                            onChange={(e) =>
                              setAnswers((prev) => ({
                                ...prev,
                                bc1Ex2Keyword: {
                                  ...prev.bc1Ex2Keyword,
                                  [item.id]: e.target.value,
                                },
                              }))
                            }
                            className="min-h-[40px] px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-sm font-semibold"
                          >
                            <option value="">Keyword...</option>
                            {BC1_EX2_KEYWORD_POOL.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                          <span>{item.betweenText}</span>
                          <input
                            type="text"
                            aria-label={`${item.letter} Satz vervollständigen`}
                            value={rest}
                            onChange={(e) =>
                              setAnswers((prev) => ({
                                ...prev,
                                bc1Ex2Sentence: {
                                  ...prev.bc1Ex2Sentence,
                                  [item.id]: e.target.value,
                                },
                              }))
                            }
                            placeholder="Satz vervollständigen..."
                            className="min-h-[40px] px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-sm flex-1 min-w-[190px]"
                          />
                        </>
                      )}
                    </div>
                    {checked && kw && (
                      <p className={`text-xs font-semibold ${kwOk ? 'text-emerald-700' : 'text-red-600'}`}>
                        {kwOk
                          ? `Keyword „${item.correctKeyword}“ passt!`
                          : `Keyword prüfen (gesucht: ${item.correctKeyword})`}
                      </p>
                    )}
                    {showSolutions && (
                      <p className="text-xs text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5">
                        <strong>Musterlösung:</strong>{' '}
                        {isItemC
                          ? `It is a simple horizontal type of bar chart.`
                          : `${item.beforeKeyword} ${item.correctKeyword} ${item.betweenText} ${item.afterSentenceSample}`}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Step 2 & 3 - Exercises 3, 4, 5 & Opinion */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-mono font-bold text-[#0d9488]">
                  PDF Seite 4 (Buch S. 7) · Step 2 &amp; Step 3
                </p>
                <h3 className="font-display text-lg font-bold text-[#0b2545]">
                  3. Complete the description with the missing numbers
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onOpenPageInAnnotator(4)}
                className="px-3 min-h-[38px] rounded-xl border border-slate-200 text-xs font-bold text-[#0b2545] hover:bg-slate-50 cursor-pointer"
              >
                Auf 1:1 Blatt schreiben
              </button>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm leading-loose text-[#0b2545]">
              The data shows that beef had the highest ($
              <input
                type="text"
                aria-label="Beef sales in millions"
                value={answers.bc1Ex3.beef}
                onChange={(e) =>
                  setAnswers((p) => ({ ...p, bc1Ex3: { ...p.bc1Ex3, beef: e.target.value } }))
                }
                placeholder="803.9"
                className="mx-1.5 w-24 px-2 py-1 rounded-lg border border-slate-300 bg-white text-center font-mono text-sm"
              />
              m) amount in sales. It sold more than twice as much as chicken, which is the next food
              on the list. Americans paid less ($
              <input
                type="text"
                aria-label="Tomatoes sales in millions"
                value={answers.bc1Ex3.tomatoes}
                onChange={(e) =>
                  setAnswers((p) => ({
                    ...p,
                    bc1Ex3: { ...p.bc1Ex3, tomatoes: e.target.value },
                  }))
                }
                placeholder="114.7"
                className="mx-1.5 w-24 px-2 py-1 rounded-lg border border-slate-300 bg-white text-center font-mono text-sm"
              />
              m) for tomatoes than any other food on the list. Of the
              <input
                type="text"
                aria-label="Total number of foods"
                value={answers.bc1Ex3.totalFoods}
                onChange={(e) =>
                  setAnswers((p) => ({
                    ...p,
                    bc1Ex3: { ...p.bc1Ex3, totalFoods: e.target.value },
                  }))
                }
                placeholder="10"
                className="mx-1.5 w-20 px-2 py-1 rounded-lg border border-slate-300 bg-white text-center font-mono text-sm"
              />
              foods,
              <input
                type="text"
                aria-label="Number of meat types"
                value={answers.bc1Ex3.meatCount}
                onChange={(e) =>
                  setAnswers((p) => ({
                    ...p,
                    bc1Ex3: { ...p.bc1Ex3, meatCount: e.target.value },
                  }))
                }
                placeholder="7"
                className="mx-1.5 w-20 px-2 py-1 rounded-lg border border-slate-300 bg-white text-center font-mono text-sm"
              />
              are types of meat.
            </div>
            {showSolutions && (
              <p className="text-xs text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                <strong>Musterlösung Nr. 3:</strong> $<strong>803.9</strong>m · $
                <strong>114.7</strong>m · Of the <strong>10 / ten</strong> foods,{' '}
                <strong>7 / seven</strong> are types of meat (Beef, Chicken, Pork, Processed Lunch
                Meat, Bacon, Dinner Sausages, Franks).
              </p>
            )}

            {/* Exercise 4 */}
            <div className="space-y-2.5 pt-2 border-t border-slate-100">
              <h4 className="font-display text-base font-bold text-[#0b2545]">
                4. What does the bar chart tell you? Mark the correct answer.
              </h4>
              <div className="space-y-2">
                {BC1_EX4_OPTIONS.map((opt, idx) => {
                  const selected = answers.bc1Ex4Index === idx;
                  const isCorrect = idx === BC1_EX4_CORRECT_INDEX;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setAnswers((p) => ({ ...p, bc1Ex4Index: idx }))}
                      className={`w-full text-left px-4 py-3 min-h-[44px] rounded-xl border text-sm font-medium transition-colors cursor-pointer flex items-center gap-3 ${
                        selected
                          ? checked
                            ? isCorrect
                              ? 'bg-emerald-50 border-emerald-500 text-emerald-950 font-semibold'
                              : 'bg-red-50 border-red-400 text-red-900'
                            : 'bg-[#0b2545] text-white border-[#0b2545]'
                          : showSolutions && isCorrect
                          ? 'bg-emerald-50/70 border-emerald-300 text-emerald-950'
                          : 'bg-white border-slate-200 text-slate-800 hover:border-[#0d9488]'
                      }`}
                    >
                      <span
                        className={`w-4 h-4 rounded-full border-2 shrink-0 ${
                          selected ? 'border-current bg-current/30' : 'border-slate-400'
                        }`}
                      />
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Exercise 5 */}
            <div className="space-y-2.5 pt-2 border-t border-slate-100">
              <h4 className="font-display text-base font-bold text-[#0b2545]">
                5. Complete the sentences (first letters given)
              </h4>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm leading-loose text-[#0b2545]">
                Americans obviously eat a lot of meat on the{' '}
                <input
                  type="text"
                  aria-label="Fourth of July"
                  value={answers.bc1Ex5.fourth}
                  onChange={(e) =>
                    setAnswers((p) => ({ ...p, bc1Ex5: { ...p.bc1Ex5, fourth: e.target.value } }))
                  }
                  placeholder="Fourth of July"
                  className="mx-1 w-40 px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-sm"
                />
                . However, meat is usually more expensive than{' '}
                <input
                  type="text"
                  aria-label="fruit"
                  value={answers.bc1Ex5.fruit}
                  onChange={(e) =>
                    setAnswers((p) => ({ ...p, bc1Ex5: { ...p.bc1Ex5, fruit: e.target.value } }))
                  }
                  placeholder="fruit"
                  className="mx-1 w-28 px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-sm"
                />{' '}
                and{' '}
                <input
                  type="text"
                  aria-label="vegetables"
                  value={answers.bc1Ex5.vegetables}
                  onChange={(e) =>
                    setAnswers((p) => ({
                      ...p,
                      bc1Ex5: { ...p.bc1Ex5, vegetables: e.target.value },
                    }))
                  }
                  placeholder="vegetables"
                  className="mx-1 w-32 px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-sm"
                />
                . It is possible that Americans just spend more money on expensive{' '}
                <input
                  type="text"
                  aria-label="meat"
                  value={answers.bc1Ex5.meat}
                  onChange={(e) =>
                    setAnswers((p) => ({ ...p, bc1Ex5: { ...p.bc1Ex5, meat: e.target.value } }))
                  }
                  placeholder="meat"
                  className="mx-1 w-28 px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-sm"
                />{' '}
                than on{' '}
                <input
                  type="text"
                  aria-label="inexpensive"
                  value={answers.bc1Ex5.inexpensive}
                  onChange={(e) =>
                    setAnswers((p) => ({
                      ...p,
                      bc1Ex5: { ...p.bc1Ex5, inexpensive: e.target.value },
                    }))
                  }
                  placeholder="inexpensive"
                  className="mx-1 w-36 px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-sm"
                />{' '}
                fruit and vegetables.
              </div>
              {showSolutions && (
                <p className="text-xs text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                  <strong>Musterlösung Nr. 5:</strong> <strong>Fourth of July</strong> ·{' '}
                  <strong>fruit</strong> · <strong>vegetables</strong> · <strong>meat</strong> ·{' '}
                  <strong>inexpensive</strong>
                </p>
              )}
            </div>

            {/* Step 3 Opinion */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <h4 className="font-display text-base font-bold text-[#0b2545]">
                Step 3 · Evaluation: Your opinion
              </h4>
              <p className="text-xs text-slate-600">
                What did you find especially interesting or surprising about the data?
              </p>
              <textarea
                rows={3}
                value={answers.bc1Step3Opinion}
                onChange={(e) =>
                  setAnswers((p) => ({ ...p, bc1Step3Opinion: e.target.value }))
                }
                placeholder="Write your opinion in English..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-[#0b2545] focus:outline-none focus:border-[#0d9488]"
              />
              {showSolutions && (
                <p className="text-xs text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                  <strong>Beispielantwort:</strong> It is surprising that beef sales ($803.9m) are
                  more than twice as high as chicken ($371.0m), and that seven out of the top ten
                  items are meat products, showing how strongly BBQ traditions dominate the Fourth of
                  July.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================= BAR CHART 2 ================= */}
      {activeChartSection === 'bc2' && (
        <div className="space-y-5">
          {/* Page 6 (Book p. 9) */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-mono font-bold text-[#0d9488]">
                  PDF Seite 6 (Buch S. 9) · Step 1 Basic information
                </p>
                <h3 className="font-display text-lg font-bold text-[#0b2545]">
                  1. Complete the sentences
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onOpenPageInAnnotator(6)}
                className="px-3 min-h-[38px] rounded-xl border border-slate-200 text-xs font-bold text-[#0b2545] hover:bg-slate-50 cursor-pointer"
              >
                Auf 1:1 Blatt schreiben
              </button>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm leading-loose text-[#0b2545] space-y-2">
              <div>
                The title of these two bar charts is{' '}
                <input
                  type="text"
                  aria-label="Title of Bar Chart 2"
                  value={answers.bc2Ex1.title}
                  onChange={(e) =>
                    setAnswers((p) => ({ ...p, bc2Ex1: { ...p.bc2Ex1, title: e.target.value } }))
                  }
                  placeholder="The UK's housework gender roles"
                  className="w-full sm:w-80 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-sm"
                />
                .
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span>They are</span>
                <select
                  aria-label="Simple or multiple bar charts"
                  value={answers.bc2Ex1.type}
                  onChange={(e) =>
                    setAnswers((p) => ({ ...p, bc2Ex1: { ...p.bc2Ex1, type: e.target.value } }))
                  }
                  className="px-2.5 py-1.5 min-h-[40px] rounded-lg border border-slate-300 bg-white text-sm font-semibold"
                >
                  <option value="">auswählen...</option>
                  <option value="simple">simple</option>
                  <option value="multiple">multiple</option>
                </select>
                <span>bar charts. The source is</span>
                <input
                  type="text"
                  aria-label="Source of Bar Chart 2"
                  value={answers.bc2Ex1.source}
                  onChange={(e) =>
                    setAnswers((p) => ({ ...p, bc2Ex1: { ...p.bc2Ex1, source: e.target.value } }))
                  }
                  placeholder="YouGov / Statista"
                  className="w-44 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-sm"
                />
                <span>, which surveyed</span>
                <input
                  type="text"
                  aria-label="Who was surveyed"
                  value={answers.bc2Ex1.surveyed}
                  onChange={(e) =>
                    setAnswers((p) => ({
                      ...p,
                      bc2Ex1: { ...p.bc2Ex1, surveyed: e.target.value },
                    }))
                  }
                  placeholder="1,314 UK adults living with a partner"
                  className="w-full sm:w-72 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-sm"
                />
                <span>on</span>
                <input
                  type="text"
                  aria-label="Survey topic"
                  value={answers.bc2Ex1.topic}
                  onChange={(e) =>
                    setAnswers((p) => ({ ...p, bc2Ex1: { ...p.bc2Ex1, topic: e.target.value } }))
                  }
                  placeholder="14-15 November 2019 / housework tasks"
                  className="w-full sm:w-72 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-sm"
                />
                .
              </div>
            </div>
            {showSolutions && (
              <p className="text-xs text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                <strong>Musterlösung Nr. 1:</strong> Title: <em>The UK&apos;s housework gender roles</em> · They are{' '}
                <strong>simple</strong> bar charts. · Source: <strong>YouGov (Statista)</strong>, which
                surveyed <strong>1,314 UK adults currently living with a partner</strong> on{' '}
                <strong>14–15 November 2019 (about housework tasks)</strong>.
              </p>
            )}

            {/* Exercise 2 */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <h4 className="font-display text-base font-bold text-[#0b2545]">
                2. Use the correct forms of the words to write a sentence describing each axis
              </h4>
              <div className="space-y-1.5">
                <p className="text-xs italic text-slate-600">
                  vertical axis · of each chart · show · five · different · housework task
                </p>
                <input
                  type="text"
                  value={answers.bc2Ex2Vertical}
                  onChange={(e) =>
                    setAnswers((p) => ({ ...p, bc2Ex2Vertical: e.target.value }))
                  }
                  placeholder="The vertical axis of each chart shows..."
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <p className="text-xs italic text-slate-600">
                  horizontal axis · show · men/women · percentage
                </p>
                <input
                  type="text"
                  value={answers.bc2Ex2Horizontal}
                  onChange={(e) =>
                    setAnswers((p) => ({ ...p, bc2Ex2Horizontal: e.target.value }))
                  }
                  placeholder="The horizontal axis shows..."
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                />
              </div>
              {showSolutions && (
                <div className="text-xs text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 space-y-1">
                  <p>
                    <strong>1:</strong> The vertical axis of each chart shows five different
                    housework tasks.
                  </p>
                  <p>
                    <strong>2:</strong> The horizontal axis shows the percentage of men/women.
                  </p>
                </div>
              )}
            </div>

            {/* Exercise 3 */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <h4 className="font-display text-base font-bold text-[#0b2545]">
                3. Put the parts of the two sentences in the correct order, then write the sentences
              </h4>
              <p className="text-xs text-slate-600">
                Tippe die Satzbausteine in der richtigen Reihenfolge (1 bis 8) an:
              </p>
              <div className="flex flex-wrap gap-2">
                {BC2_EX3_CHIPS.map((chip) => {
                  const orderIdx = answers.bc2Ex3OrderIds.indexOf(chip.id);
                  return (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => toggleOrderChip(chip.id)}
                      className={`px-3 py-2 min-h-[40px] rounded-xl border text-xs sm:text-sm font-semibold cursor-pointer transition-colors flex items-center gap-2 ${
                        orderIdx >= 0
                          ? 'bg-[#0b2545] text-white border-[#0b2545]'
                          : 'bg-slate-50 text-[#0b2545] border-slate-300 hover:border-[#0d9488]'
                      }`}
                    >
                      {orderIdx >= 0 && (
                        <span className="w-5 h-5 rounded-full bg-[#0d9488] text-white text-[11px] font-bold flex items-center justify-center">
                          {orderIdx + 1}
                        </span>
                      )}
                      <span>{chip.text}</span>
                    </button>
                  );
                })}
              </div>
              {answers.bc2Ex3OrderIds.length > 0 && (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-[#0b2545] flex items-center justify-between gap-2">
                  <span>
                    {answers.bc2Ex3OrderIds
                      .map((id) => BC2_EX3_CHIPS.find((c) => c.id === id)?.text || '')
                      .join(' ')
                      .replace('(1) ', '')}
                  </span>
                  <button
                    type="button"
                    onClick={() => setAnswers((p) => ({ ...p, bc2Ex3OrderIds: [] }))}
                    className="text-xs font-bold text-slate-500 hover:text-red-600 shrink-0 cursor-pointer"
                  >
                    Leeren
                  </button>
                </div>
              )}
              {checked && answers.bc2Ex3OrderIds.length > 0 && (
                <p
                  className={`text-xs font-bold ${
                    isBarChart2OrderCorrect(answers.bc2Ex3OrderIds)
                      ? 'text-emerald-700'
                      : 'text-amber-700'
                  }`}
                >
                  {isBarChart2OrderCorrect(answers.bc2Ex3OrderIds)
                    ? 'Perfekt geordnet!'
                    : 'Reihenfolge noch nicht ganz richtig — vergleiche mit der Lösung.'}
                </p>
              )}
              <textarea
                rows={2}
                value={answers.bc2Ex3Written}
                onChange={(e) => setAnswers((p) => ({ ...p, bc2Ex3Written: e.target.value }))}
                placeholder="Write the two complete sentences here..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
              />
              {showSolutions && (
                <p className="text-xs text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                  <strong>Musterlösung Nr. 3:</strong> The bars for women are yellow and the bars
                  for men are orange. Each bar shows the percentage of women/men who do that task
                  solely.
                </p>
              )}
            </div>
          </div>

          {/* Page 7 (Book p. 10) */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-mono font-bold text-[#0d9488]">
                  PDF Seite 7 (Buch S. 10) · Step 2 &amp; Step 3
                </p>
                <h3 className="font-display text-lg font-bold text-[#0b2545]">
                  4. Complete the text with the right words from the table (1–7)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onOpenPageInAnnotator(7)}
                className="px-3 min-h-[38px] rounded-xl border border-slate-200 text-xs font-bold text-[#0b2545] hover:bg-slate-50 cursor-pointer"
              >
                Auf 1:1 Blatt schreiben
              </button>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm leading-relaxed text-[#0b2545] space-y-2">
              <p>
                The data shows that women solely do a{' '}
                <strong className="text-[#0d9488]">
                  (1) {answers.bc2Ex4Table[1] || '________'}
                </strong>{' '}
                percentage of housework tasks than men. Women do{' '}
                <strong className="text-[#0d9488]">
                  (2) {answers.bc2Ex4Table[2] || '________'}
                </strong>{' '}
                54% (cleaning the bathroom) and 47% (oven cleaning) of these housework tasks by
                themselves.
              </p>
              <p>
                The greatest{' '}
                <strong className="text-[#0d9488]">
                  (3) {answers.bc2Ex4Table[3] || '________'}
                </strong>{' '}
                in the tasks done solely by men is 46% (putting the bins out); the smallest is{' '}
                <strong className="text-[#0d9488]">
                  (4) {answers.bc2Ex4Table[4] || '________'}
                </strong>{' '}
                11% (washing up).
              </p>
              <p>
                <strong className="text-[#0d9488]">
                  (5) {answers.bc2Ex4Table[5] || '________'}
                </strong>{' '}
                all of the tasks done only by women are in the{' '}
                <strong className="text-[#0d9488]">
                  (6) {answers.bc2Ex4Table[6] || '________'}
                </strong>
                , three out of the five tasks only done by men take place outside the house (putting
                the bins out,{' '}
                <strong className="text-[#0d9488]">
                  (7) {answers.bc2Ex4Table[7] || '________'}
                </strong>
                , and food shopping).
              </p>
            </div>

            <div className="space-y-2">
              {BC2_EX4_TABLE.map((row) => {
                const chosen = answers.bc2Ex4Table[row.number] || '';
                return (
                  <div
                    key={row.number}
                    className="grid grid-cols-1 sm:grid-cols-12 items-center gap-2 p-2.5 rounded-xl border border-slate-200 bg-white"
                  >
                    <span className="sm:col-span-2 font-mono font-bold text-xs text-[#0b2545]">
                      Lücke ({row.number})
                    </span>
                    <div className="sm:col-span-10 grid grid-cols-3 gap-1.5">
                      {row.options.map((opt) => {
                        const isSelected = chosen === opt;
                        const isRight = opt === row.correct;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() =>
                              setAnswers((p) => ({
                                ...p,
                                bc2Ex4Table: { ...p.bc2Ex4Table, [row.number]: opt },
                              }))
                            }
                            className={`px-2 py-2 min-h-[42px] rounded-lg border text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
                              isSelected
                                ? checked
                                  ? isRight
                                    ? 'bg-emerald-600 text-white border-emerald-600'
                                    : 'bg-red-600 text-white border-red-600'
                                  : 'bg-[#0b2545] text-white border-[#0b2545]'
                                : showSolutions && isRight
                                ? 'bg-emerald-50 text-emerald-900 border-emerald-400'
                                : 'bg-slate-50 text-slate-800 border-slate-200 hover:border-[#0d9488]'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100">
              <h4 className="font-display text-base font-bold text-[#0b2545]">
                Step 3 · Evaluation: Your opinion
              </h4>
              <p className="text-xs text-slate-600">
                — Does the data surprise you? · — What do you think the data says about gender
                equality?
              </p>
              <textarea
                rows={4}
                value={answers.bc2Step3Opinion}
                onChange={(e) =>
                  setAnswers((p) => ({ ...p, bc2Step3Opinion: e.target.value }))
                }
                placeholder="Write your evaluation in English..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-[#0b2545]"
              />
              {showSolutions && (
                <p className="text-xs text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                  <strong>Beispielantwort:</strong> Although many people expect chores to be shared
                  equally today, the chart shows traditional gender roles still exist in UK
                  households: women handle regular indoor cleaning (around 50%), whereas men mainly
                  do occasional or outdoor tasks such as putting the bins out or gardening.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================= BAR CHART 3 (YOUR TURN / SEPARATE SHEET) ================= */}
      {activeChartSection === 'bc3' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-mono font-bold text-[#0d9488]">
                PDF Seite 8 (Buch S. 11) · Your turn
              </p>
              <h3 className="font-display text-lg font-bold text-[#0b2545]">
                BAR CHART 3: 7 in 10 American Teens Use TikTok
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onOpenPageInAnnotator(8)}
              className="px-3 min-h-[38px] rounded-xl border border-slate-200 text-xs font-bold text-[#0b2545] hover:bg-slate-50 cursor-pointer"
            >
              Auf 1:1 Blatt zeichnen / notieren
            </button>
          </div>

          <div className="p-3.5 rounded-xl bg-amber-50/80 border border-amber-200 text-xs sm:text-sm text-amber-950 space-y-1">
            <p className="font-bold">Aufgabe (1:1 aus dem PDF): {worksheet.separateSheetPrompt}</p>
            <p>
              <strong>TIP:</strong> {worksheet.separateSheetTip}
            </p>
          </div>

          <div>
            <label
              htmlFor="bc3-separate-sheet"
              className="block text-sm font-bold text-[#0b2545] mb-1.5"
            >
              Dein Zusatzblatt (Step 1 Basic information · Step 2 Description &amp; analysis · Step
              3 Evaluation):
            </label>
            <textarea
              id="bc3-separate-sheet"
              rows={9}
              value={answers.bc3SeparateSheetText}
              onChange={(e) =>
                setAnswers((p) => ({ ...p, bc3SeparateSheetText: e.target.value }))
              }
              placeholder={`Step 1: The title of this bar chart is...\n\nStep 2: Instagram has the highest percentage (84%)...\n\nStep 3: Compared with my own use of social media...`}
              className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-sm text-[#0b2545] leading-relaxed focus:outline-none focus:border-[#0d9488]"
            />
          </div>

          {showSolutions && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-950 whitespace-pre-line leading-relaxed">
              <strong className="block mb-1">Musterlösung (Bar Chart 3 complete text):</strong>
              {worksheet.separateSheetSampleAnswer}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
