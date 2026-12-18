import React, { useMemo } from 'react';
import { Calculator, CheckCircle2, Compass } from 'lucide-react';
import type { WorkedExampleBlock } from '../../types';
import { parseRichMathSegments, renderKatexToHtml } from '../../utils/richMathParser';

export function InlineMath({
  latex,
  className = '',
}: {
  latex: string;
  className?: string;
}) {
  const html = useMemo(() => renderKatexToHtml(latex, false), [latex]);
  return (
    <span
      className={`inline-block align-baseline mx-0.5 ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export function BlockMath({
  latex,
  className = '',
}: {
  latex: string;
  className?: string;
}) {
  const html = useMemo(() => renderKatexToHtml(latex, true), [latex]);
  return (
    <div
      className={`math-school-block overflow-x-auto max-w-full ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export function RichMathText({
  text,
  className = '',
}: {
  text: string;
  className?: string;
}) {
  const segments = useMemo(() => parseRichMathSegments(text), [text]);

  // Fast path if there is no math markup at all
  if (segments.length === 1 && segments[0].type === 'text') {
    return <span className={className}>{segments[0].content}</span>;
  }

  return (
    <span className={className}>
      {segments.map((seg, idx) => {
        if (seg.type === 'text') {
          return (
            <React.Fragment key={idx}>
              {seg.content.split('\n').map((line, lineIdx) => (
                <React.Fragment key={lineIdx}>
                  {lineIdx > 0 && <br />}
                  {line}
                </React.Fragment>
              ))}
            </React.Fragment>
          );
        }
        if (seg.type === 'inline-math') {
          return <InlineMath key={idx} latex={seg.content} />;
        }
        return (
          <div
            key={idx}
            className="my-2.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-2xs"
          >
            <BlockMath latex={seg.content} />
          </div>
        );
      })}
    </span>
  );
}

export function WorkedExampleCard({ example }: { example: WorkedExampleBlock }) {
  return (
    <div
      data-testid={`worked-example-${example.id}`}
      className="rounded-2xl border border-[#d8e6df] bg-[#f8fbfa] p-4 sm:p-5 space-y-4"
    >
      {/* Header + Aufgabenstellung */}
      <div className="space-y-2 border-b border-slate-200/80 pb-3.5">
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#0d9488]">
          <Calculator className="w-4 h-4 shrink-0" />
          <span>{example.label}</span>
        </div>
        <h5 className="font-display text-base sm:text-lg font-bold text-[#0b2545]">
          {example.title}
        </h5>
        <div className="rounded-xl bg-white border border-slate-200 px-3.5 py-2.5">
          <BlockMath latex={example.problemLatex} />
        </div>
        {example.idea && (
          <div className="flex items-start gap-2 rounded-xl bg-teal-50/75 border border-teal-200/80 px-3.5 py-2.5 text-xs sm:text-sm text-[#0b2545]">
            <Compass className="w-4 h-4 text-[#0d9488] shrink-0 mt-0.5" />
            <div>
              <strong className="font-semibold text-[#0f766e]">Idee &amp; Regel: </strong>
              <RichMathText text={example.idea} />
            </div>
          </div>
        )}
      </div>

      {/* Schul-Rechenweg Zeile für Zeile */}
      <div className="space-y-2.5">
        {example.steps.map((step, sIdx) => (
          <div
            key={sIdx}
            className="rounded-xl bg-white border border-slate-200/90 px-3.5 py-2.5 space-y-1.5"
          >
            {step.explanation && (
              <div className="text-xs sm:text-sm font-medium text-slate-700">
                <span className="font-mono font-bold text-[#0d9488] mr-1.5">
                  {sIdx + 1}.
                </span>
                <RichMathText text={step.explanation} />
              </div>
            )}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="min-w-0 flex-1 overflow-x-auto">
                <BlockMath latex={step.mathLatex} />
              </div>
              {step.sideNote && (
                <div className="shrink-0 sm:border-l sm:border-slate-200 sm:pl-3 text-xs sm:text-sm text-[#0f766e] font-medium">
                  <InlineMath latex={step.sideNote} />
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Lösungsmenge / Ergebnis */}
      {example.finalAnswerLatex && (
        <div className="rounded-xl border border-emerald-300 bg-emerald-50/80 px-4 py-3 flex items-start gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-1" />
          <div className="min-w-0 flex-1 overflow-x-auto text-[#0b2545]">
            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 mb-0.5">
              Endergebnis / Lösungsmenge
            </div>
            <BlockMath latex={example.finalAnswerLatex} />
          </div>
        </div>
      )}
    </div>
  );
}
