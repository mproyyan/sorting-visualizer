import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  SkipBack,
  SkipForward,
} from 'lucide-react';

export interface SpeedOption {
  label: string;
  ms: number;
}

export const SPEED_OPTIONS: SpeedOption[] = [
  { label: '0.5x', ms: 1100 },
  { label: '1x', ms: 600 },
  { label: '2x', ms: 300 },
  { label: '4x', ms: 140 },
];

interface PlaybackControlsProps {
  stepIndex: number;
  totalSteps: number;
  isPlaying: boolean;
  speedMs: number;
  onFirst: () => void;
  onPrev: () => void;
  onTogglePlay: () => void;
  onNext: () => void;
  onLast: () => void;
  onScrub: (index: number) => void;
  onSpeedChange: (ms: number) => void;
}

export function PlaybackControls({
  stepIndex,
  totalSteps,
  isPlaying,
  speedMs,
  onFirst,
  onPrev,
  onTogglePlay,
  onNext,
  onLast,
  onScrub,
  onSpeedChange,
}: PlaybackControlsProps) {
  const isFirst = stepIndex <= 0;
  const isLast = stepIndex >= totalSteps - 1;

  return (
    <div className="shrink-0 border-t border-[#E5E7EB] bg-[#FAFAFB] px-4 py-3 lg:px-6">
      <div className="flex flex-col gap-3">
        {/* Scrub slider + step counter */}
        <div className="flex items-center gap-3">
          <input
            type="range"
            aria-label="Step timeline"
            min={0}
            max={Math.max(0, totalSteps - 1)}
            value={stepIndex}
            onChange={(e) => onScrub(Number(e.target.value))}
            className="h-1.5 flex-1 cursor-pointer accent-[#111827]"
          />
          <span className="shrink-0 font-mono text-xs tabular-nums text-[#6B7280]">
            Step <span className="font-medium text-[#111827]">{stepIndex + 1}</span> / {totalSteps}
          </span>
        </div>

        {/* Transport + speed */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onFirst}
              disabled={isFirst}
              aria-label="First step"
              title="First step"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#111827] transition-colors hover:bg-[#F3F4F6] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <SkipBack className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onPrev}
              disabled={isFirst}
              aria-label="Previous step"
              title="Previous step (Left arrow)"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#111827] transition-colors hover:bg-[#F3F4F6] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              title="Play / Pause (Space)"
              className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#111827] px-3 text-xs font-medium text-white transition-colors hover:bg-[#1F2937]"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  {isLast ? 'Replay' : 'Play'}
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onNext}
              disabled={isLast}
              aria-label="Next step"
              title="Next step (Right arrow)"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#111827] transition-colors hover:bg-[#F3F4F6] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onLast}
              disabled={isLast}
              aria-label="Last step"
              title="Last step"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#111827] transition-colors hover:bg-[#F3F4F6] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <SkipForward className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-[11px] text-[#6B7280] xl:inline">
              Space play/pause, ← → step
            </span>
            <div
              className="inline-flex rounded-md border border-[#E5E7EB] bg-white p-0.5"
              role="group"
              aria-label="Playback speed"
            >
              {SPEED_OPTIONS.map((opt) => {
                const active = opt.ms === speedMs;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => onSpeedChange(opt.ms)}
                    className={`rounded px-2 py-1 font-mono text-[11px] font-medium transition-colors ${
                      active
                        ? 'bg-[#111827] text-white'
                        : 'text-[#6B7280] hover:text-[#111827]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
