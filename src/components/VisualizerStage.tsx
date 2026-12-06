import type { HighlightTone, PointerMarker, SortStep, StepAction } from '../types/visualizer';

interface VisualizerStageProps {
  step: SortStep;
}

const ACTION_BADGE_MAP: Record<StepAction, { label: string; className: string }> = {
  start: {
    label: 'Start',
    className: 'border-[#E5E7EB] bg-[#F8FAFC] text-[#475569]',
  },
  init: {
    label: 'Init',
    className: 'border-[#E5E7EB] bg-[#F8FAFC] text-[#334155]',
  },
  'outer-loop': {
    label: 'Outer loop',
    className: 'border-[#CBD5E1] bg-[#F1F5F9] text-[#1E293B]',
  },
  'inner-loop': {
    label: 'Inner loop',
    className: 'border-[#CBD5E1] bg-[#F1F5F9] text-[#1E293B]',
  },
  compare: {
    label: 'Compare',
    className: 'border-[#F59E0B]/40 bg-[#FEF3C7] text-[#B45309]',
  },
  swap: {
    label: 'Swap',
    className: 'border-[#2563EB]/30 bg-[#EFF6FF] text-[#1D4ED8]',
  },
  write: {
    label: 'Write',
    className: 'border-[#2563EB]/30 bg-[#EFF6FF] text-[#1D4ED8]',
  },
  select: {
    label: 'Select',
    className: 'border-[#4F46E5]/30 bg-[#EEF2FF] text-[#4338CA]',
  },
  flip: {
    label: 'Flip',
    className: 'border-[#2563EB]/30 bg-[#EFF6FF] text-[#1D4ED8]',
  },
  done: {
    label: 'Done',
    className: 'border-[#059669]/30 bg-[#D1FAE5] text-[#065F46]',
  },
};

function getPointerClass(tone: HighlightTone | undefined): string {
  if (tone === 'swap') {
    return 'bg-[#EFF6FF] text-[#1D4ED8] ring-1 ring-[#2563EB]/30';
  }
  if (tone === 'compare') {
    return 'bg-[#FEF3C7] text-[#B45309] ring-1 ring-[#F59E0B]/40';
  }
  if (tone === 'accent') {
    return 'bg-[#EEF2FF] text-[#4338CA] ring-1 ring-[#4F46E5]/30';
  }
  return 'bg-[#F1F5F9] text-[#334155] ring-1 ring-[#CBD5E1]';
}

function getRangeBracketClass(tone: HighlightTone | undefined): string {
  if (tone === 'swap') {
    return 'border-[#2563EB]/60 bg-[#EFF6FF]/60 text-[#1D4ED8]';
  }
  if (tone === 'accent') {
    return 'border-[#4F46E5]/50 bg-[#EEF2FF]/70 text-[#4338CA]';
  }
  if (tone === 'compare') {
    return 'border-[#F59E0B]/60 bg-[#FEF3C7]/60 text-[#B45309]';
  }
  return 'border-[#94A3B8]/60 bg-[#F8FAFC] text-[#475569]';
}

export function VisualizerStage({ step }: VisualizerStageProps) {
  const {
    array,
    comparing,
    swapping,
    accentIndices,
    flipRange,
    activeRange,
    sortedIndices,
    pointers,
    action,
    description,
  } = step;

  const count = array.length;
  const maxValue = Math.max(...array.map((item) => item.value), 1);
  const badge = ACTION_BADGE_MAP[action];

  const sortedSet = new Set(sortedIndices);
  const swapSet = new Set(swapping ?? []);
  const accentSet = new Set(accentIndices);

  const pointersByIndex = new Map<number, PointerMarker[]>();
  for (const pointer of pointers) {
    const existing = pointersByIndex.get(pointer.index);
    if (existing) {
      existing.push(pointer);
    } else {
      pointersByIndex.set(pointer.index, [pointer]);
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-white">
      {/* Status bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E7EB] px-4 py-3 lg:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className={`inline-flex shrink-0 items-center rounded border px-2 py-0.5 text-xs font-medium ${badge.className}`}
          >
            {badge.label}
          </span>
          <p className="truncate font-mono text-xs text-[#111827] sm:text-[13px]">
            {description}
          </p>
        </div>

        {/* Compact legend */}
        <div className="flex items-center gap-3 text-xs text-[#6B7280]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-[#CBD5E1]" aria-hidden="true" />
            Default
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-[#F59E0B]" aria-hidden="true" />
            Compare
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-[#2563EB]" aria-hidden="true" />
            Swap / Write
          </span>
          {accentIndices.length > 0 ? (
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#6366F1]" aria-hidden="true" />
              Focus
            </span>
          ) : null}
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-xs border border-[#059669] bg-[#D1FAE5]"
              aria-hidden="true"
            />
            Sorted
          </span>
        </div>
      </div>

      {/* Bar stage */}
      <div className="flex flex-1 flex-col justify-center px-4 py-6 lg:px-8">
        <div className="mx-auto w-full max-w-3xl">
          {/* Flip or active subarray bracket indicator */}
          <div className="relative mb-2 h-5">
            {flipRange !== null ? (
              <div
                className="absolute top-0 flex items-center justify-center border-t-2 border-x border-[#2563EB]/60 bg-[#EFF6FF]/60 pt-0.5 text-[11px] font-mono font-medium text-[#1D4ED8] transition-all duration-300"
                style={{
                  left: `${(flipRange[0] / count) * 100}%`,
                  width: `${((flipRange[1] - flipRange[0] + 1) / count) * 100}%`,
                }}
              >
                flip({flipRange[0]}..{flipRange[1]})
              </div>
            ) : activeRange ? (
              <div
                className={`absolute top-0 flex items-center justify-center truncate border-t-2 border-x pt-0.5 px-1 text-[11px] font-mono font-medium transition-all duration-300 ${getRangeBracketClass(
                  activeRange.tone,
                )}`}
                style={{
                  left: `${(activeRange.start / count) * 100}%`,
                  width: `${((activeRange.end - activeRange.start + 1) / count) * 100}%`,
                }}
              >
                {activeRange.label}
              </div>
            ) : null}
          </div>

          {/* Bars container */}
          <div className="relative h-56 w-full sm:h-64">
            {/* Baseline */}
            <div
              className="pointer-events-none absolute bottom-0 left-0 right-0 h-px bg-[#E5E7EB]"
              aria-hidden="true"
            />

            {array.map((element, index) => {
              const isSwapping = swapSet.has(index);
              const isComparing =
                !isSwapping &&
                comparing !== null &&
                (comparing[0] === index || comparing[1] === index);
              const isAccent = !isSwapping && !isComparing && accentSet.has(index);
              const isSorted = sortedSet.has(index);

              const heightPercent = Math.max(12, Math.round((element.value / maxValue) * 100));

              let barStyles = 'bg-[#CBD5E1] border-transparent';
              let valueColor = 'text-[#111827]';

              if (isSwapping) {
                barStyles = 'bg-[#2563EB] border-[#1D4ED8]';
                valueColor = 'text-[#2563EB] font-semibold';
              } else if (isComparing) {
                barStyles = 'bg-[#F59E0B] border-[#D97706]';
                valueColor = 'text-[#B45309] font-semibold';
              } else if (isAccent) {
                barStyles = 'bg-[#6366F1] border-[#4F46E5]';
                valueColor = 'text-[#4338CA] font-semibold';
              } else if (isSorted) {
                barStyles = 'bg-[#D1FAE5] border-t-2 border-x border-b border-[#059669]';
                valueColor = 'text-[#065F46] font-medium';
              }

              return (
                <div
                  key={element.id}
                  style={{
                    width: `${100 / count}%`,
                    transform: `translateX(${index * 100}%)`,
                  }}
                  className="absolute bottom-0 left-0 flex h-full flex-col justify-end px-1 transition-transform duration-300 ease-out sm:px-1.5"
                >
                  <div className="flex h-full flex-col items-center justify-end">
                    <span
                      className={`mb-1.5 font-mono text-xs tabular-nums transition-colors duration-200 sm:text-[13px] ${valueColor}`}
                    >
                      {element.value}
                    </span>
                    <div
                      style={{ height: `${heightPercent}%` }}
                      className={`w-full max-w-14 rounded-t-sm transition-all duration-300 ease-out ${barStyles}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Index strip & active pointers */}
          <div className="mt-2 grid" style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}>
            {array.map((_, index) => {
              const slotPointers = pointersByIndex.get(index) ?? [];
              const isActiveSlot = slotPointers.length > 0;

              return (
                <div key={index} className="flex flex-col items-center gap-1 pt-1">
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      isActiveSlot ? 'font-semibold text-[#111827]' : 'text-[#6B7280]'
                    }`}
                  >
                    {index}
                  </span>

                  <div className="flex min-h-6 flex-wrap items-center justify-center gap-0.5">
                    {slotPointers.map((pointer) => (
                      <span
                        key={`${pointer.index}-${pointer.label}`}
                        className={`rounded px-1.5 py-0.5 font-mono text-[11px] font-medium leading-none ${getPointerClass(
                          pointer.tone,
                        )}`}
                      >
                        {pointer.label}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
