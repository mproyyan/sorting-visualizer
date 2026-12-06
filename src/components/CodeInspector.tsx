import { useEffect, useMemo, useRef } from 'react';
import { ChevronRight } from 'lucide-react';
import type {
  CodeImplementation,
  SortStep,
  StepAction,
} from '../types/visualizer';
import { tokenizeLine, type TokenType } from '../utils/syntaxHighlight';

interface CodeInspectorProps {
  implementation: CodeImplementation;
  timeComplexity: string;
  spaceComplexity: string;
  step: SortStep;
}

const TOKEN_CLASSES: Record<TokenType, string> = {
  keyword: 'text-[#7C3AED] font-medium',
  type: 'text-[#0284C7]',
  builtin: 'text-[#0D9488]',
  function: 'text-[#1D4ED8]',
  number: 'text-[#B45309]',
  operator: 'text-[#4B5563]',
  plain: 'text-[#111827]',
};

function getActiveRowTheme(action: StepAction): {
  rowBg: string;
  accentBar: string;
  chevronColor: string;
  annotationClass: string;
} {
  if (action === 'compare') {
    return {
      rowBg: 'bg-[#FEF3C7]/85',
      accentBar: 'border-l-2 border-l-[#D97706]',
      chevronColor: 'text-[#D97706]',
      annotationClass: 'bg-[#FEF3C7] text-[#B45309] border-[#F59E0B]/40',
    };
  }
  if (action === 'swap' || action === 'write' || action === 'flip') {
    return {
      rowBg: 'bg-[#EFF6FF]',
      accentBar: 'border-l-2 border-l-[#2563EB]',
      chevronColor: 'text-[#2563EB]',
      annotationClass: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#2563EB]/30',
    };
  }
  if (action === 'select') {
    return {
      rowBg: 'bg-[#EEF2FF]',
      accentBar: 'border-l-2 border-l-[#4F46E5]',
      chevronColor: 'text-[#4F46E5]',
      annotationClass: 'bg-[#EEF2FF] text-[#4338CA] border-[#4F46E5]/30',
    };
  }
  if (action === 'done') {
    return {
      rowBg: 'bg-[#ECFDF5]',
      accentBar: 'border-l-2 border-l-[#059669]',
      chevronColor: 'text-[#059669]',
      annotationClass: 'bg-[#D1FAE5] text-[#065F46] border-[#059669]/30',
    };
  }
  return {
    rowBg: 'bg-[#F1F5F9]',
    accentBar: 'border-l-2 border-l-[#475569]',
    chevronColor: 'text-[#475569]',
    annotationClass: 'bg-[#F1F5F9] text-[#334155] border-[#CBD5E1]',
  };
}

export function CodeInspector({
  implementation,
  timeComplexity,
  spaceComplexity,
  step,
}: CodeInspectorProps) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const activeLine = implementation.lineMap[step.lineKey] ?? -1;
  const annotations = implementation.getInlineAnnotations(step);
  const activeTheme = getActiveRowTheme(step.action);

  const tokenizedLines = useMemo(
    () =>
      implementation.lines.map((line) =>
        tokenizeLine(line, implementation.language),
      ),
    [implementation],
  );

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const activeRow = container.querySelector<HTMLElement>('[data-active-line="true"]');
    if (!activeRow) return;

    const rowTop = activeRow.offsetTop;
    const rowBottom = rowTop + activeRow.offsetHeight;
    const viewTop = container.scrollTop;
    const viewBottom = viewTop + container.clientHeight;

    if (rowTop < viewTop + 16) {
      container.scrollTop = Math.max(0, rowTop - 16);
    } else if (rowBottom > viewBottom - 16) {
      container.scrollTop = rowBottom - container.clientHeight + 16;
    }
  }, [activeLine, implementation]);

  return (
    <section
      aria-label="Code inspector"
      className="flex min-h-0 flex-1 flex-col border-b border-[#E5E7EB] bg-white"
    >
      <div className="flex items-center justify-between border-b border-[#E5E7EB] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-medium text-[#111827]">
            {implementation.filename}
          </span>
        </div>
        <span className="font-mono text-[11px] tabular-nums text-[#6B7280]">
          {timeComplexity} time, {spaceComplexity} space
        </span>
      </div>

      <div ref={scrollContainerRef} className="relative min-h-0 flex-1 overflow-auto py-2">
        <div className="min-w-max font-mono text-[13px] leading-6">
          {tokenizedLines.map((tokens, idx) => {
            const lineNumber = idx + 1;
            const isActive = lineNumber === activeLine;
            const annotation = annotations[lineNumber];

            return (
              <div
                key={lineNumber}
                data-active-line={isActive ? 'true' : undefined}
                className={`flex items-center justify-between gap-4 px-3 py-0.5 transition-colors duration-150 ${
                  isActive
                    ? `${activeTheme.rowBg} ${activeTheme.accentBar}`
                    : 'border-l-2 border-l-transparent'
                }`}
              >
                <div className="flex items-center">
                  <span className="flex w-4 shrink-0 items-center justify-center">
                    {isActive ? (
                      <ChevronRight
                        className={`h-3.5 w-3.5 ${activeTheme.chevronColor}`}
                        aria-hidden="true"
                      />
                    ) : null}
                  </span>
                  <span
                    className={`w-7 shrink-0 select-none pr-2 text-right text-xs tabular-nums ${
                      isActive ? 'font-medium text-[#111827]' : 'text-[#9CA3AF]'
                    }`}
                  >
                    {lineNumber}
                  </span>
                  <pre className="whitespace-pre font-mono text-[13px]">
                    {tokens.length === 1 && tokens[0].text === '' ? (
                      <span>&nbsp;</span>
                    ) : (
                      tokens.map((token, tokenIdx) => (
                        <span key={tokenIdx} className={TOKEN_CLASSES[token.type]}>
                          {token.text}
                        </span>
                      ))
                    )}
                  </pre>
                </div>

                {annotation ? (
                  <span
                    className={`shrink-0 rounded border px-1.5 py-0.5 font-mono text-[11px] leading-none tabular-nums ${
                      isActive
                        ? activeTheme.annotationClass
                        : 'border-[#E5E7EB] bg-[#FAFAFB] text-[#6B7280]'
                    }`}
                  >
                    {annotation}
                  </span>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
