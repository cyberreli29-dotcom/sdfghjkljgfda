import React, { useState } from 'react';
import { CornerDownLeft, Delete, Keyboard, Space, X } from 'lucide-react';
import {
  type FormulaKeyDef,
  type FormulaKeyboardPreset,
  getKeyboardGroupsForPreset,
} from '../../utils/formulaKeyboard';

interface FormulaKeyboardBarProps {
  preset: FormulaKeyboardPreset;
  questionNumberLabel: string;
  onInsert: (token: string, cursorOffset?: number) => void;
  onBackspace: () => void;
  onClose: () => void;
}

export function FormulaKeyboardBar({
  preset,
  questionNumberLabel,
  onInsert,
  onBackspace,
  onClose,
}: FormulaKeyboardBarProps) {
  const groups = getKeyboardGroupsForPreset(preset);
  const [activeGroupId, setActiveGroupId] = useState<string>('all');

  const visibleKeys: FormulaKeyDef[] =
    activeGroupId === 'all'
      ? groups.flatMap((g) => g.keys)
      : groups.find((g) => g.id === activeGroupId)?.keys || groups[0].keys;

  const titleLabel =
    preset === 'physics'
      ? 'Physik Formel- & Einheiten-Tastatur'
      : 'Mathe Trigonometrie-Tastatur';

  return (
    <div
      data-testid="formula-keyboard-bar"
      data-no-studio-swipe="true"
      className="rounded-xl border border-[#0d9488]/40 bg-slate-50 p-3 sm:p-3.5 space-y-2.5 shadow-xs"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-[#0b2545] min-w-0">
            <Keyboard className="w-4 h-4 text-[#0d9488] shrink-0" />
            <span className="truncate">{titleLabel}</span>
            <span className="text-slate-400 shrink-0" aria-hidden="true">
              ·
            </span>
            <span className="font-mono text-[#0d9488] shrink-0">{questionNumberLabel}</span>
          </div>

          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={onClose}
            aria-label="Formel-Tastatur schließen"
            className="sm:hidden w-8 h-8 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-1.5 min-w-0">
          <div
            className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg p-0.5 overflow-x-auto no-scrollbar max-w-full"
            role="tablist"
            aria-label="Tastatur-Kategorien"
          >
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setActiveGroupId('all')}
              role="tab"
              aria-selected={activeGroupId === 'all'}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                activeGroupId === 'all'
                  ? 'bg-[#0b2545] text-white'
                  : 'text-slate-600 hover:text-[#0b2545]'
              }`}
            >
              Alle
            </button>
            {groups.map((grp) => (
              <button
                key={grp.id}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setActiveGroupId(grp.id)}
                role="tab"
                aria-selected={activeGroupId === grp.id}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                  activeGroupId === grp.id
                    ? 'bg-[#0b2545] text-white'
                    : 'text-slate-600 hover:text-[#0b2545]'
                }`}
              >
                {grp.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={onClose}
            aria-label="Formel-Tastatur schließen"
            className="hidden sm:flex w-8 h-8 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 items-center justify-center text-slate-600 cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {visibleKeys.map((keyDef) => (
          <button
            key={keyDef.id}
            type="button"
            title={keyDef.title || keyDef.insertText.trim()}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onInsert(keyDef.insertText, keyDef.cursorOffset ?? 0)}
            className="px-2.5 min-h-[36px] rounded-lg border border-slate-200 bg-white hover:border-[#0d9488] hover:bg-emerald-50/70 active:scale-[0.97] text-xs font-mono font-semibold text-[#0b2545] cursor-pointer transition-colors whitespace-nowrap"
          >
            {keyDef.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-slate-200/80">
        <p className="text-[11px] text-slate-500">
          Tippe eine Taste an — wird direkt an der Cursor-Position eingefügt.
        </p>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onInsert(' ')}
            aria-label="Leerzeichen einfügen"
            className="inline-flex items-center gap-1 px-2.5 min-h-[34px] rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-[11px] font-semibold text-slate-700 cursor-pointer whitespace-nowrap"
          >
            <Space className="w-3.5 h-3.5" />
            <span>Leer</span>
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onInsert('\n')}
            aria-label="Neue Zeile einfügen"
            className="inline-flex items-center gap-1 px-2.5 min-h-[34px] rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-[11px] font-semibold text-slate-700 cursor-pointer whitespace-nowrap"
          >
            <CornerDownLeft className="w-3.5 h-3.5" />
            <span>Zeile</span>
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={onBackspace}
            aria-label="Zeichen löschen"
            className="inline-flex items-center gap-1 px-2.5 min-h-[34px] rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-[11px] font-semibold text-rose-800 cursor-pointer whitespace-nowrap"
          >
            <Delete className="w-3.5 h-3.5" />
            <span>Löschen</span>
          </button>
        </div>
      </div>
    </div>
  );
}
