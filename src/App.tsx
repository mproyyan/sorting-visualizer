import { useCallback, useEffect, useMemo, useState } from 'react';
import { ALGORITHMS } from './algorithms/registry';
import { AlgorithmGuide } from './components/AlgorithmGuide';
import { CodeInspector } from './components/CodeInspector';
import { PlaybackControls, SPEED_OPTIONS } from './components/PlaybackControls';
import { TopBar } from './components/TopBar';
import { VariableWatch } from './components/VariableWatch';
import { VisualizerStage } from './components/VisualizerStage';
import type { AlgorithmId, LanguageId } from './types/visualizer';
import { DEFAULT_ARRAY, generateRandomArray } from './utils/arrayHelpers';

const DEFAULT_SPEED_MS = SPEED_OPTIONS[1].ms;

export default function App() {
  const [algorithmId, setAlgorithmId] = useState<AlgorithmId>('bubble-sort');
  const [languageId, setLanguageId] = useState<LanguageId>('go');
  const [sourceValues, setSourceValues] = useState<number[]>(DEFAULT_ARRAY);
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(DEFAULT_SPEED_MS);

  const algorithm = ALGORITHMS[algorithmId];
  const availableLanguages = useMemo(
    () => Object.keys(algorithm.implementations) as LanguageId[],
    [algorithm],
  );
  const activeLanguage = algorithm.implementations[languageId]
    ? languageId
    : availableLanguages[0];
  const implementation = algorithm.implementations[activeLanguage]!;

  const steps = useMemo(
    () => algorithm.generateSteps(sourceValues),
    [algorithm, sourceValues],
  );

  const clampedStepIndex = Math.min(stepIndex, Math.max(0, steps.length - 1));
  const currentStep = steps[clampedStepIndex];
  const finalStep = steps[steps.length - 1];
  const isLastStep = clampedStepIndex >= steps.length - 1;

  useEffect(() => {
    if (!isPlaying) return;
    if (isLastStep) {
      setIsPlaying(false);
      return;
    }

    const timer = window.setTimeout(() => {
      setStepIndex((prev) => {
        const next = prev + 1;
        if (next >= steps.length - 1) {
          setIsPlaying(false);
          return steps.length - 1;
        }
        return next;
      });
    }, speedMs);

    return () => window.clearTimeout(timer);
  }, [isPlaying, isLastStep, clampedStepIndex, speedMs, steps.length]);

  const handleTogglePlay = useCallback(() => {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (clampedStepIndex >= steps.length - 1) {
      setStepIndex(0);
    }
    setIsPlaying(true);
  }, [isPlaying, clampedStepIndex, steps.length]);

  const handleFirst = useCallback(() => {
    setIsPlaying(false);
    setStepIndex(0);
  }, []);

  const handlePrev = useCallback(() => {
    setIsPlaying(false);
    setStepIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const handleNext = useCallback(() => {
    setIsPlaying(false);
    setStepIndex((prev) => Math.min(steps.length - 1, prev + 1));
  }, [steps.length]);

  const handleLast = useCallback(() => {
    setIsPlaying(false);
    setStepIndex(steps.length - 1);
  }, [steps.length]);

  const handleScrub = useCallback((index: number) => {
    setIsPlaying(false);
    setStepIndex(index);
  }, []);

  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setStepIndex(0);
  }, []);

  const handleShuffle = useCallback(() => {
    setIsPlaying(false);
    setStepIndex(0);
    setSourceValues((prev) => generateRandomArray(prev.length));
  }, []);

  const handleSizeChange = useCallback((size: number) => {
    setIsPlaying(false);
    setStepIndex(0);
    setSourceValues(generateRandomArray(size));
  }, []);

  const handleApplyCustomArray = useCallback((values: number[]) => {
    setIsPlaying(false);
    setStepIndex(0);
    setSourceValues(values);
  }, []);

  const handleAlgorithmChange = useCallback((id: AlgorithmId) => {
    setIsPlaying(false);
    setStepIndex(0);
    setAlgorithmId(id);
  }, []);

  const handleJumpToGuide = useCallback(() => {
    document.getElementById('algorithm-guide')?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.code === 'Space') {
        event.preventDefault();
        handleTogglePlay();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        handleNext();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handlePrev();
      } else if (event.key === 'r' || event.key === 'R') {
        event.preventDefault();
        handleReset();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNext, handlePrev, handleReset, handleTogglePlay]);

  return (
    <div className="flex min-h-screen flex-col bg-[#FAFAFB] text-[#111827]">
      <TopBar
        algorithmId={algorithmId}
        onAlgorithmChange={handleAlgorithmChange}
        languageId={activeLanguage}
        onLanguageChange={setLanguageId}
        availableLanguages={availableLanguages}
        arraySize={sourceValues.length}
        currentValues={sourceValues}
        onSizeChange={handleSizeChange}
        onShuffle={handleShuffle}
        onApplyCustomArray={handleApplyCustomArray}
        onReset={handleReset}
        onJumpToGuide={handleJumpToGuide}
      />

      <main className="grid min-h-0 grid-cols-1 lg:h-[calc(100vh-53px)] lg:min-h-[560px] lg:grid-cols-[1.15fr_0.85fr]">
        {/* Left pane: Visual Stage + Playback Controls */}
        <section
          aria-label="Sorting visualization"
          className="flex min-h-[420px] flex-col border-b border-[#E5E7EB] lg:min-h-0 lg:border-b-0 lg:border-r"
        >
          <VisualizerStage step={currentStep} />
          <PlaybackControls
            stepIndex={clampedStepIndex}
            totalSteps={steps.length}
            isPlaying={isPlaying}
            speedMs={speedMs}
            onFirst={handleFirst}
            onPrev={handlePrev}
            onTogglePlay={handleTogglePlay}
            onNext={handleNext}
            onLast={handleLast}
            onScrub={handleScrub}
            onSpeedChange={setSpeedMs}
          />
        </section>

        {/* Right pane: Code Inspector + Live Variable Watch */}
        <aside
          aria-label="Code and variable state"
          className="flex min-h-0 flex-col bg-white"
        >
          <CodeInspector
            implementation={implementation}
            timeComplexity={algorithm.timeComplexity}
            spaceComplexity={algorithm.spaceComplexity}
            step={currentStep}
          />
          <VariableWatch
            step={currentStep}
            secondaryStatLabel={algorithm.secondaryStatLabel}
          />
        </aside>
      </main>

      <AlgorithmGuide
        algorithm={algorithm}
        arraySize={sourceValues.length}
        totalComparisons={finalStep.comparisonsCount}
        totalSwaps={finalStep.swapsCount}
      />
    </div>
  );
}
