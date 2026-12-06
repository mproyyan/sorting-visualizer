import type { SortStep } from '../types/visualizer';

interface VariableWatchProps {
  step: SortStep;
}

interface WatchCellProps {
  name: string;
  subtitle?: string;
  value: number | null;
  highlight?: 'compare' | 'swap' | 'none';
}

function WatchCell({ name, subtitle, value, highlight = 'none' }: WatchCellProps) {
  let containerClass = 'border-[#E5E7EB] bg-[#FAFAFB]';
  let valueClass = value === null ? 'text-[#9CA3AF]' : 'text-[#111827]';

  if (highlight === 'compare') {
    containerClass = 'border-[#F59E0B]/50 bg-[#FEF3C7]/60';
    valueClass = 'text-[#B45309]';
  } else if (highlight === 'swap') {
    containerClass = 'border-[#2563EB]/40 bg-[#EFF6FF]';
    valueClass = 'text-[#1D4ED8]';
  }

  return (
    <div className={`flex flex-col justify-between rounded-md border px-3 py-2 ${containerClass}`}>
      <div className="flex items-baseline justify-between gap-1">
        <span className="font-mono text-xs text-[#6B7280]">{name}</span>
        {subtitle ? (
          <span className="font-mono text-[11px] tabular-nums text-[#6B7280]">{subtitle}</span>
        ) : null}
      </div>
      <span className={`mt-1 font-mono text-sm font-semibold tabular-nums ${valueClass}`}>
        {value === null ? '—' : value}
      </span>
    </div>
  );
}

export function VariableWatch({ step }: VariableWatchProps) {
  const { variables, comparison, swap, action, comparisonsCount, swapsCount } = step;

  const activeHighlight =
    action === 'swap' ? 'swap' : action === 'compare' ? 'compare' : 'none';

  const leftIndexLabel = variables.j !== null ? `arr[${variables.j}]` : undefined;
  const rightIndexLabel = variables.j !== null ? `arr[${variables.j + 1}]` : undefined;

  let expressionContent = 'Waiting for step execution';
  let expressionTone = 'border-[#E5E7EB] bg-[#FAFAFB] text-[#6B7280]';

  if (comparison) {
    expressionContent = `arr[${comparison.leftIndex}] > arr[${comparison.rightIndex}]  ⇒  ${comparison.leftValue} > ${comparison.rightValue}  ⇒  ${comparison.result ? 'true (swap)' : 'false (keep)'}`;
    expressionTone = comparison.result
      ? 'border-[#F59E0B]/50 bg-[#FEF3C7]/60 text-[#B45309]'
      : 'border-[#E5E7EB] bg-[#FAFAFB] text-[#334155]';
  } else if (swap) {
    expressionContent = `arr[${swap.leftIndex}] ↔ arr[${swap.rightIndex}]  ⇒  ${swap.beforeLeft} ↔ ${swap.beforeRight}`;
    expressionTone = 'border-[#2563EB]/40 bg-[#EFF6FF] text-[#1D4ED8]';
  } else if (action === 'outer-loop' && variables.i !== null && variables.limit !== null) {
    expressionContent = `Pass i = ${variables.i}: inner loop runs for j < ${variables.limit}`;
    expressionTone = 'border-[#E5E7EB] bg-[#FAFAFB] text-[#334155]';
  } else if (action === 'inner-loop' && variables.j !== null) {
    expressionContent = `Inspecting pair arr[${variables.j}] (${variables.leftVal}) and arr[${variables.j + 1}] (${variables.rightVal})`;
    expressionTone = 'border-[#E5E7EB] bg-[#FAFAFB] text-[#334155]';
  } else if (action === 'init' && variables.n !== null) {
    expressionContent = `n := len(arr)  ⇒  ${variables.n}`;
    expressionTone = 'border-[#E5E7EB] bg-[#FAFAFB] text-[#334155]';
  } else if (action === 'done') {
    expressionContent = `Sorted ${variables.n ?? 0} elements`;
    expressionTone = 'border-[#059669]/30 bg-[#ECFDF5] text-[#065F46]';
  }

  return (
    <section aria-label="Variables and live state" className="shrink-0 bg-white px-4 py-3.5">
      <div className="mb-2.5 flex items-center justify-between">
        <h2 className="text-xs font-medium text-[#111827]">Variables in scope</h2>
        <div className="flex items-center gap-3 font-mono text-xs tabular-nums text-[#6B7280]">
          <span>
            Comparisons <strong className="font-semibold text-[#111827]">{comparisonsCount}</strong>
          </span>
          <span>
            Swaps <strong className="font-semibold text-[#111827]">{swapsCount}</strong>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-3">
        <WatchCell name="n" value={variables.n} />
        <WatchCell name="i" value={variables.i} />
        <WatchCell name="j" value={variables.j} />
        <WatchCell name="n - i - 1" value={variables.limit} />
        <WatchCell
          name="arr[j]"
          subtitle={leftIndexLabel}
          value={variables.leftVal}
          highlight={activeHighlight}
        />
        <WatchCell
          name="arr[j+1]"
          subtitle={rightIndexLabel}
          value={variables.rightVal}
          highlight={activeHighlight}
        />
      </div>

      <div
        className={`mt-2.5 rounded-md border px-3 py-2 font-mono text-xs tabular-nums ${expressionTone}`}
      >
        {expressionContent}
      </div>
    </section>
  );
}
