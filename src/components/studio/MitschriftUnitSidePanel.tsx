import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Download,
  GripVertical,
  Image as ImageIcon,
  Layers,
  Plus,
  Presentation,
  X,
} from 'lucide-react';
import { SUBJECTS, SUBJECT_MAP } from '../../constants/subjects';
import type { SubjectId, TestItem } from '../../types';
import {
  attachDraggedAssetToEvent,
  type MitschriftDraggedAsset,
} from '../../utils/assetDragDrop';
import { exportSlidesAsPptx } from '../../utils/slideExporter';
import {
  extractUnitSummaryImages,
  resolveUnitPowerPointSlides,
} from '../../utils/unitSlides';
import { SlideStageContent } from './PowerPointModule';

interface MitschriftUnitSidePanelProps {
  noteSubject: SubjectId;
  tests: TestItem[];
  readOnly?: boolean;
  onInsertAsset: (asset: MitschriftDraggedAsset) => void;
  onClose: () => void;
}

export function MitschriftUnitSidePanel({
  noteSubject,
  tests,
  readOnly = false,
  onInsertAsset,
  onClose,
}: MitschriftUnitSidePanelProps) {
  const [selectedSubject, setSelectedSubject] = useState<SubjectId | 'all'>(noteSubject);
  const availableUnits = useMemo(() => {
    const filtered =
      selectedSubject === 'all'
        ? tests
        : tests.filter((t) => t.subject === selectedSubject);
    return filtered.length > 0 ? filtered : tests;
  }, [tests, selectedSubject]);

  const [selectedUnitId, setSelectedUnitId] = useState<string>(
    () => availableUnits[0]?.id || ''
  );
  const [activeTab, setActiveTab] = useState<'slides' | 'summary'>('slides');
  const [exportingPptx, setExportingPptx] = useState(false);

  const selectedUnit = useMemo(
    () =>
      availableUnits.find((t) => t.id === selectedUnitId) ||
      availableUnits[0] ||
      null,
    [availableUnits, selectedUnitId]
  );

  const slides = useMemo(
    () => (selectedUnit ? resolveUnitPowerPointSlides(selectedUnit) : []),
    [selectedUnit]
  );

  const summaryImages = useMemo(
    () => (selectedUnit ? extractUnitSummaryImages(selectedUnit) : []),
    [selectedUnit]
  );

  const subjectLabel = selectedUnit
    ? SUBJECT_MAP[selectedUnit.subject]?.label || selectedUnit.subject
    : SUBJECT_MAP[noteSubject]?.label || noteSubject;

  const handleExportPptx = async () => {
    if (!selectedUnit || slides.length === 0 || exportingPptx) return;
    setExportingPptx(true);
    try {
      await exportSlidesAsPptx(slides, selectedUnit.title, subjectLabel);
    } finally {
      setExportingPptx(false);
    }
  };

  return (
    <aside
      aria-label="Lerneinheiten zum Fach neben der Mitschrift"
      data-testid="mitschrift-unit-side-panel"
      className="w-full h-full flex flex-col bg-white border border-slate-200 rounded-2xl shadow-md overflow-hidden"
    >
      {/* Panel Header */}
      <div className="px-3.5 py-2.5 border-b border-slate-200 bg-[#0b2545] text-white flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <BookOpen className="w-4 h-4 text-emerald-300 shrink-0" />
          <div className="min-w-0">
            <h3 className="font-display text-xs sm:text-sm font-bold truncate">
              Lerneinheiten &amp; Folien
            </h3>
            <p className="text-[10px] text-emerald-200 truncate">
              Ansehen oder per Drag &amp; Drop auf das Blatt ziehen
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Lerneinheiten-Seitenleiste schließen"
          className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Subject & Unit Switcher */}
      <div className="p-3 border-b border-slate-100 bg-slate-50/80 space-y-2 shrink-0">
        <div className="flex items-center gap-1.5">
          <label htmlFor="sidepanel-subject-select" className="sr-only">
            Fach wählen
          </label>
          <select
            id="sidepanel-subject-select"
            value={selectedSubject}
            onChange={(e) => {
              const nextSubj = e.target.value as SubjectId | 'all';
              setSelectedSubject(nextSubj);
              const nextList =
                nextSubj === 'all'
                  ? tests
                  : tests.filter((t) => t.subject === nextSubj);
              if (nextList[0]) {
                setSelectedUnitId(nextList[0].id);
              }
            }}
            className="w-[125px] px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-bold text-[#0b2545] focus:outline-none focus:border-[#0d9488]"
          >
            {SUBJECTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
            <option value="all">Alle Fächer</option>
          </select>

          <label htmlFor="sidepanel-unit-select" className="sr-only">
            Lerneinheit wählen
          </label>
          <select
            id="sidepanel-unit-select"
            value={selectedUnit?.id || ''}
            onChange={(e) => setSelectedUnitId(e.target.value)}
            className="flex-1 min-w-0 px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-bold text-[#0b2545] focus:outline-none focus:border-[#0d9488]"
          >
            {availableUnits.map((u) => (
              <option key={u.id} value={u.id}>
                {u.title}
              </option>
            ))}
          </select>
        </div>

        {/* Section Tabs */}
        <div
          role="tablist"
          aria-label="Bereich der Lerneinheit"
          className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-200/70"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'slides'}
            onClick={() => setActiveTab('slides')}
            className={`inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
              activeTab === 'slides'
                ? 'bg-white text-[#0b2545] shadow-2xs'
                : 'text-slate-600 hover:text-[#0b2545]'
            }`}
          >
            <Presentation className="w-3.5 h-3.5 text-[#0d9488]" />
            <span>PowerPoint ({slides.length})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'summary'}
            onClick={() => setActiveTab('summary')}
            className={`inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
              activeTab === 'summary'
                ? 'bg-white text-[#0b2545] shadow-2xs'
                : 'text-slate-600 hover:text-[#0b2545]'
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-[#0d9488]" />
            <span>Wissen &amp; Fotos</span>
          </button>
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-3">
        {!selectedUnit ? (
          <div className="py-8 text-center text-xs text-slate-500">
            Für dieses Fach ist noch keine Lerneinheit hinterlegt.
          </div>
        ) : activeTab === 'slides' ? (
          <>
            {slides.length > 0 && (
              <div className="flex items-center justify-between gap-2 pb-1">
                <span className="text-[11px] font-semibold text-slate-500">
                  Auf die Seite ziehen oder „+ Seite“
                </span>
                <button
                  type="button"
                  disabled={exportingPptx}
                  onClick={() => void handleExportPptx()}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 hover:border-[#0d9488] text-[11px] font-bold text-[#0b2545] cursor-pointer disabled:opacity-50"
                >
                  <Download className="w-3 h-3 text-[#0d9488]" />
                  <span>{exportingPptx ? 'Exportiert...' : '.pptx'}</span>
                </button>
              </div>
            )}

            {slides.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">
                Keine Folien in dieser Einheit vorhanden.
              </p>
            ) : (
              slides.map((slide) => {
                const dragAsset: MitschriftDraggedAsset = {
                  kind: 'slide',
                  title: slide.title,
                  imageUrl: slide.imageUrl,
                  slide,
                  unitTitle: selectedUnit.title,
                  subjectLabel,
                };
                return (
                  <article
                    key={slide.id}
                    data-testid={`sidepanel-slide-${slide.slideNumber}`}
                    draggable={!readOnly}
                    onDragStart={(e) => attachDraggedAssetToEvent(e, dragAsset)}
                    className="rounded-xl border border-slate-200 bg-white overflow-hidden hover:border-[#0d9488] transition-colors shadow-2xs"
                  >
                    <div className="relative aspect-[16/9] bg-slate-50 overflow-hidden">
                      <SlideStageContent
                        slide={slide}
                        unitTitle={selectedUnit.title}
                        subjectLabel={subjectLabel}
                        compact
                      />
                      <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-[#0b2545]/85 text-white font-mono text-[10px] font-bold">
                        Folie {slide.slideNumber}
                      </span>
                    </div>
                    <div className="px-2.5 py-2 flex items-center justify-between gap-2 border-t border-slate-100">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <GripVertical className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                        <p className="text-xs font-bold text-[#0b2545] truncate">
                          {slide.title}
                        </p>
                      </div>
                      {!readOnly && (
                        <button
                          type="button"
                          onClick={() => onInsertAsset(dragAsset)}
                          title="Folie in aktuelle Mitschrift-Seite einfügen"
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#0d9488] hover:bg-[#0f766e] text-white text-[11px] font-bold cursor-pointer shrink-0"
                        >
                          <Plus className="w-3 h-3" />
                          <span>Einfügen</span>
                        </button>
                      )}
                    </div>
                  </article>
                );
              })
            )}
          </>
        ) : (
          <div className="space-y-4">
            {/* Draggable Images Gallery */}
            {summaryImages.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#0b2545]">
                  <ImageIcon className="w-3.5 h-3.5 text-[#0d9488]" />
                  <span>Abbildungen &amp; Diagramme ({summaryImages.length})</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {summaryImages.map((imgAsset) => {
                    const dragAsset: MitschriftDraggedAsset = {
                      kind: 'image',
                      title: imgAsset.title,
                      imageUrl: imgAsset.imageUrl,
                      unitTitle: selectedUnit.title,
                      subjectLabel,
                    };
                    return (
                      <div
                        key={imgAsset.id}
                        draggable={!readOnly}
                        onDragStart={(e) => attachDraggedAssetToEvent(e, dragAsset)}
                        className="rounded-xl border border-slate-200 bg-slate-50 overflow-hidden hover:border-[#0d9488] flex flex-col"
                      >
                        <img
                          src={imgAsset.imageUrl}
                          alt={imgAsset.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-20 object-cover bg-white"
                        />
                        <div className="p-1.5 space-y-1">
                          <p className="text-[10px] font-bold text-[#0b2545] line-clamp-1">
                            {imgAsset.title}
                          </p>
                          {!readOnly && (
                            <button
                              type="button"
                              onClick={() => onInsertAsset(dragAsset)}
                              className="w-full py-1 rounded-md bg-white border border-slate-200 hover:border-[#0d9488] text-[10px] font-bold text-[#0d9488] cursor-pointer"
                            >
                              + Einfügen
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Structured Chapter Summary Notes */}
            {selectedUnit.unit ? (
              <div className="space-y-2.5">
                <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 rounded-xl p-2.5 border border-slate-200/80">
                  {selectedUnit.unit.summaryIntro}
                </p>
                {selectedUnit.unit.summarySections.map((sec, idx) => {
                  const firstImg = sec.images?.[0];
                  return (
                    <details
                      key={sec.id}
                      open={idx === 0}
                      className="rounded-xl border border-slate-200 bg-white overflow-hidden"
                    >
                      <summary className="px-3 py-2 text-xs font-bold text-[#0b2545] cursor-pointer hover:bg-slate-50 flex items-center justify-between gap-2">
                        <span>{sec.title}</span>
                      </summary>
                      <div className="px-3 pb-3 pt-1 space-y-2 border-t border-slate-100 text-xs text-slate-700">
                        <p className="text-[11px] font-semibold text-[#0d9488]">
                          {sec.lead}
                        </p>
                        <ul className="space-y-1 list-disc pl-4">
                          {sec.keyPoints.map((kp, bi) => (
                            <li key={bi} className="leading-snug">
                              <span className="font-semibold text-[#0b2545]">{kp.term}:</span>{' '}
                              <span>{kp.detail}</span>
                            </li>
                          ))}
                        </ul>
                        {sec.examTip && (
                          <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 text-[11px] font-semibold text-[#0f766e]">
                            Merksatz: {sec.examTip}
                          </div>
                        )}
                        {firstImg && !readOnly && (
                          <button
                            type="button"
                            onClick={() =>
                              onInsertAsset({
                                kind: 'image',
                                title: firstImg.caption || sec.title,
                                imageUrl: firstImg.url,
                                unitTitle: selectedUnit.title,
                                subjectLabel,
                              })
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0b2545] text-white text-[11px] font-bold cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                            <span>Kapitelbild einfügen</span>
                          </button>
                        )}
                      </div>
                    </details>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700 whitespace-pre-line leading-relaxed">
                {selectedUnit.summary || selectedUnit.desc}
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
