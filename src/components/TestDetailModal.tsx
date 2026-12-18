import React, { useState } from 'react';
import { BookOpen, CheckSquare, Network, X } from 'lucide-react';
import { SUBJECT_MAP } from '../constants/subjects';
import type { TestItem } from '../types';
import type { AdminMaterialItem } from '../utils/adminMaterialsStore';
import { LearningUnitStudio, type StudioStepId } from './studio/LearningUnitStudio';
import {
  WorksheetAnnotatorModule,
  type WorksheetStudioMode,
} from './studio/WorksheetAnnotatorModule';

interface TestDetailModalProps {
  test: TestItem | null;
  allTests?: TestItem[];
  sharedMaterials?: AdminMaterialItem[];
  initialStep?: StudioStepId;
  isAdmin?: boolean;
  onClose: () => void;
  onLaunchGame?: (unitId: string) => void;
}

type DetailTab = 'summary' | 'tasks' | 'mindmap';

export function TestDetailModal({
  test,
  allTests,
  sharedMaterials = [],
  initialStep,
  isAdmin = false,
  onClose,
  onLaunchGame,
}: TestDetailModalProps) {
  const [activeTab, setActiveTab] = useState<DetailTab>('summary');

  if (!test) return null;

  if (test.worksheet) {
    const initialMode: WorksheetStudioMode =
      initialStep === 'practice'
        ? 'exercises'
        : initialStep === 'mindmap'
        ? 'extra'
        : 'sheet';
    return (
      <WorksheetAnnotatorModule
        test={test}
        initialMode={initialMode}
        onClose={onClose}
      />
    );
  }

  if (test.unit) {
    return (
      <LearningUnitStudio
        test={test}
        allTests={allTests}
        sharedMaterials={sharedMaterials}
        initialStep={initialStep}
        isAdmin={isAdmin}
        onClose={onClose}
        onLaunchGame={onLaunchGame}
      />
    );
  }

  const meta = SUBJECT_MAP[test.subject];
  const content =
    activeTab === 'summary'
      ? test.summary || 'Noch keine Zusammenfassung hinterlegt.'
      : activeTab === 'tasks'
      ? test.tasks || 'Noch keine Aufgaben hinterlegt.'
      : test.mindmap || 'Noch keine Mindmap hinterlegt.';

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0b2545]/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
    >
      <div className="bg-white w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl p-5 sm:p-7 shadow-xl border border-[#d8e6df]">
        <div className="w-10 h-1.5 bg-slate-200 rounded-full mx-auto mb-4 sm:hidden" />

        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-1">
              <span className="text-[#0d9488] uppercase tracking-wide">
                {meta?.label || test.subject}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{test.date}</span>
            </div>
            <h2
              id="detail-modal-title"
              className="font-display text-xl sm:text-2xl font-bold text-[#0b2545]"
            >
              {test.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Details schließen"
            className="w-11 h-11 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div
          role="tablist"
          aria-label="Lernmaterial"
          className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-xl mb-4"
        >
          {(
            [
              { id: 'summary', label: 'Wissen', icon: BookOpen },
              { id: 'tasks', label: 'Aufgaben', icon: CheckSquare },
              { id: 'mindmap', label: 'Mindmap', icon: Network },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center justify-center gap-1.5 px-2.5 min-h-[44px] rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-white text-[#0b2545] shadow-xs'
                    : 'text-slate-600 hover:text-[#0b2545]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="bg-[#f4f7f6] rounded-2xl p-4 sm:p-5 text-sm sm:text-base text-slate-800 leading-relaxed whitespace-pre-line min-h-[160px]">
          {content}
        </div>
      </div>
    </div>
  );
}
