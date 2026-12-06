import { useState } from 'react';
import { BookOpen, RotateCcw, Shuffle, SlidersHorizontal, X } from 'lucide-react';
import { ALGORITHM_LIST, LANGUAGE_LABELS } from '../algorithms/registry';
import type { AlgorithmId, LanguageId } from '../types/visualizer';
import { MAX_ARRAY_SIZE, MIN_ARRAY_SIZE, parseCustomArray } from '../utils/arrayHelpers';

interface TopBarProps {
  algorithmId: AlgorithmId;
  onAlgorithmChange: (id: AlgorithmId) => void;
  languageId: LanguageId;
  onLanguageChange: (id: LanguageId) => void;
  availableLanguages: LanguageId[];
  arraySize: number;
  currentValues: number[];
  onSizeChange: (size: number) => void;
  onShuffle: () => void;
  onApplyCustomArray: (values: number[]) => void;
  onReset: () => void;
  onJumpToGuide: () => void;
}

export function TopBar({
  algorithmId,
  onAlgorithmChange,
  languageId,
  onLanguageChange,
  availableLanguages,
  arraySize,
  currentValues,
  onSizeChange,
  onShuffle,
  onApplyCustomArray,
  onReset,
  onJumpToGuide,
}: TopBarProps) {
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [rawInput, setRawInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleToggleEditor = () => {
    if (!isEditorOpen) {
      setRawInput(currentValues.join(', '));
      setError(null);
      setIsEditorOpen(true);
    } else {
      setIsEditorOpen(false);
    }
  };

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    const result = parseCustomArray(rawInput);
    if ('error' in result) {
      setError(result.error);
      return;
    }
    setError(null);
    setIsEditorOpen(false);
    onApplyCustomArray(result.values);
  };

  return (
    <header className="relative z-20 shrink-0 border-b border-[#E5E7EB] bg-white px-4 py-2.5 lg:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 pr-2">
            <span className="inline-block h-2 w-2 rounded-xs bg-[#2563EB]" aria-hidden="true" />
            <h1 className="text-sm font-semibold tracking-tight text-[#111827]">
              Sorting Visualizer
            </h1>
          </div>

          <div className="h-4 w-px bg-[#E5E7EB] hidden sm:block" aria-hidden="true" />

          <div className="flex items-center gap-2">
            <label htmlFor="algorithm-select" className="text-xs text-[#6B7280]">
              Algorithm
            </label>
            <select
              id="algorithm-select"
              value={algorithmId}
              onChange={(e) => onAlgorithmChange(e.target.value as AlgorithmId)}
              className="h-8 rounded-md border border-[#E5E7EB] bg-[#FAFAFB] px-2.5 text-xs font-medium text-[#111827] outline-none transition-colors hover:border-[#CBD5E1] focus:border-[#2563EB]"
            >
              {ALGORITHM_LIST.map((algo) => (
                <option key={algo.id} value={algo.id}>
                  {algo.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="language-select" className="text-xs text-[#6B7280]">
              Language
            </label>
            <select
              id="language-select"
              value={languageId}
              onChange={(e) => onLanguageChange(e.target.value as LanguageId)}
              className="h-8 rounded-md border border-[#E5E7EB] bg-[#FAFAFB] px-2.5 text-xs font-medium text-[#111827] outline-none transition-colors hover:border-[#CBD5E1] focus:border-[#2563EB]"
            >
              {availableLanguages.map((lang) => (
                <option key={lang} value={lang}>
                  {LANGUAGE_LABELS[lang]}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={onJumpToGuide}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white px-2.5 text-xs font-medium text-[#4B5563] transition-colors hover:bg-[#FAFAFB] hover:text-[#111827] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
          >
            <BookOpen className="h-3.5 w-3.5 text-[#6B7280]" aria-hidden="true" />
            Cara kerja
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 rounded-md border border-[#E5E7EB] bg-[#FAFAFB] px-2.5 py-1">
            <label htmlFor="array-size" className="text-xs text-[#6B7280]">
              Size
            </label>
            <input
              id="array-size"
              type="range"
              min={MIN_ARRAY_SIZE}
              max={MAX_ARRAY_SIZE}
              value={Math.min(MAX_ARRAY_SIZE, Math.max(MIN_ARRAY_SIZE, arraySize))}
              onChange={(e) => onSizeChange(Number(e.target.value))}
              className="h-1.5 w-20 cursor-pointer accent-[#2563EB]"
            />
            <span className="w-5 text-right font-mono text-xs font-medium tabular-nums text-[#111827]">
              {arraySize}
            </span>
          </div>

          <button
            type="button"
            onClick={onShuffle}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white px-2.5 text-xs font-medium text-[#111827] transition-colors hover:bg-[#FAFAFB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
          >
            <Shuffle className="h-3.5 w-3.5 text-[#6B7280]" aria-hidden="true" />
            Shuffle
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={handleToggleEditor}
              aria-expanded={isEditorOpen}
              className={`inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
                isEditorOpen
                  ? 'border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]'
                  : 'border-[#E5E7EB] bg-white text-[#111827] hover:bg-[#FAFAFB]'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              Edit array
            </button>

            {isEditorOpen ? (
              <form
                onSubmit={handleApply}
                className="absolute right-0 top-10 z-30 w-72 rounded-md border border-[#E5E7EB] bg-white p-3 shadow-sm sm:w-80"
              >
                <div className="mb-2 flex items-center justify-between">
                  <label htmlFor="custom-array-input" className="text-xs font-medium text-[#111827]">
                    Custom values (2–14 integers, 1–99)
                  </label>
                  <button
                    type="button"
                    onClick={() => setIsEditorOpen(false)}
                    aria-label="Close array editor"
                    className="rounded p-0.5 text-[#6B7280] hover:bg-[#FAFAFB] hover:text-[#111827]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                <input
                  id="custom-array-input"
                  type="text"
                  value={rawInput}
                  onChange={(e) => {
                    setRawInput(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="38, 12, 47, 19, 25, 8, 31"
                  className="w-full rounded-md border border-[#E5E7EB] bg-[#FAFAFB] px-2.5 py-1.5 font-mono text-xs text-[#111827] outline-none focus:border-[#2563EB]"
                  autoFocus
                />

                {error ? (
                  <p className="mt-1.5 text-xs text-[#DC2626]" role="alert">
                    {error}
                  </p>
                ) : null}

                <div className="mt-2.5 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsEditorOpen(false)}
                    className="h-7 rounded-md border border-[#E5E7EB] bg-white px-2.5 text-xs font-medium text-[#6B7280] hover:text-[#111827]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="h-7 rounded-md bg-[#111827] px-2.5 text-xs font-medium text-white hover:bg-[#1F2937]"
                  >
                    Apply
                  </button>
                </div>
              </form>
            ) : null}
          </div>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white px-2.5 text-xs font-medium text-[#111827] transition-colors hover:bg-[#FAFAFB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#6B7280]" aria-hidden="true" />
            Reset
          </button>
        </div>
      </div>
    </header>
  );
}
