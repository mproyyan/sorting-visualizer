import type { ExpressionTone, HighlightTone, SortStep, WatchVariable } from '../types/visualizer';

interface VariableWatchProps {
  step: SortStep;
  secondaryStatLabel?: string;
}

const EXPRESSION_TONE_CLASSES: Record<ExpressionTone, string> = {
  default: 'border-[#E5E7EB] bg-[#FAFAFB] text-[#334155]',
  compare: 'border-[#F59E0B]/50 bg-[#FEF3C7]/60 text-[#B45309]',
  swap: 'border-[#2563EB]/40 bg-[#EFF6FF] text-[#1D4ED8]',
  accent: 'border-[#4F46E5]/35 bg-[#EEF2FF] text-[#4338CA]',
  done: 'border-[#059669]/30 bg-[#ECFDF5] text-[#065F46]',
};

function formatVariableValue(value: WatchVariable['value']): string {
  if (value === null) return '—';
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  return String(value);
}

function WatchCell({
  name,
  subtitle,
  value,
  highlight = 'none',
}: {
  name: string;
  subtitle?: string;
  value: WatchVariable['value'];
  highlight?: HighlightTone;
}) {
  let containerClass = 'border-[#E5E7EB] bg-[#FAFAFB]';
  let valueClass = value === null ? 'text-[#9CA3AF]' : 'text-[#111827]';

  if (highlight === 'compare') {
    containerClass = 'border-[#F59E0B]/50 bg-[#FEF3C7]/60';
    valueClass = 'text-[#B45309]';
  } else if (highlight === 'swap') {
    containerClass = 'border-[#2563EB]/40 bg-[#EFF6FF]';
    valueClass = 'text-[#1D4ED8]';
  } else if (highlight === 'accent') {
    containerClass = 'border-[#4F46E5]/35 bg-[#EEF2FF]';
    valueClass = 'text-[#4338CA]';
  }

  return (
    <div className={`flex flex-col justify-between rounded-md border px-3 py-2 ${containerClass}`}>
      <div className="flex items-baseline justify-between gap-1">
        <span className="truncate font-mono text-xs text-[#6B7280]">{name}</span>
        {subtitle ? (
          <span className="shrink-0 font-mono text-[11px] tabular-nums text-[#6B7280]">
            {subtitle}
          </span>
        ) : null}
      </div>
      <span className={`mt-1 font-mono text-sm font-semibold tabular-nums ${valueClass}`}>
        {formatVariableValue(value)}
      </span>
    </div>
  );
}

export function VariableWatch({
  step,
  secondaryStatLabel = 'Swaps',
}: VariableWatchProps) {
  const { variables, expression, expressionTone, comparisonsCount, swapsCount } = step;

  return (
    <section aria-label="Variables and live state" className="shrink-0 bg-white px-4 py-3.5">
      <div className="mb-2.5 flex items-center justify-between">
        <h2 className="text-xs font-medium text-[#111827]">Variables in scope</h2>
        <div className="flex items-center gap-3 font-mono text-xs tabular-nums text-[#6B7280]">
          <span>
            Comparisons <strong className="font-semibold text-[#111827]">{comparisonsCount}</strong>
          </span>
          <span>
            {secondaryStatLabel}{' '}
            <strong className="font-semibold text-[#111827]">{swapsCount}</strong>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-3">
        {variables.map((variable) => (
          <WatchCell
            key={variable.name}
            name={variable.name}
            subtitle={variable.subtitle}
            value={variable.value}
            highlight={variable.highlight}
          />
        ))}
      </div>

      <div
        className={`mt-2.5 rounded-md border px-3 py-2 font-mono text-xs tabular-nums ${EXPRESSION_TONE_CLASSES[expressionTone]}`}
      >
        {expression}
      </div>
    </section>
  );
}
