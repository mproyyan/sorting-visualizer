export type AlgorithmId =
  | 'bubble-sort'
  | 'selection-sort'
  | 'insertion-sort'
  | 'gnome-sort'
  | 'shaker-sort'
  | 'odd-even-sort'
  | 'pancake-sort'
  | 'quick-sort'
  | 'heap-sort'
  | 'merge-sort';

export type LanguageId = 'go';

export interface ArrayElement {
  id: number;
  value: number;
}

export type StepAction =
  | 'start'
  | 'init'
  | 'outer-loop'
  | 'inner-loop'
  | 'compare'
  | 'swap'
  | 'write'
  | 'select'
  | 'flip'
  | 'done';

export type HighlightTone = 'none' | 'compare' | 'swap' | 'accent';

export interface WatchVariable {
  name: string;
  value: string | number | boolean | null;
  subtitle?: string;
  highlight?: HighlightTone;
}

export interface PointerMarker {
  index: number;
  label: string;
  tone?: HighlightTone;
}

export type ExpressionTone = 'default' | 'compare' | 'swap' | 'accent' | 'done';

export interface ActiveRange {
  start: number;
  end: number;
  label: string;
  tone?: HighlightTone;
}

export interface SortStep {
  stepNumber: number;
  action: StepAction;
  lineKey: string;
  array: ArrayElement[];
  comparing: [number, number] | null;
  swapping: number[] | null;
  accentIndices: number[];
  flipRange: [number, number] | null;
  activeRange?: ActiveRange | null;
  sortedIndices: number[];
  variables: WatchVariable[];
  pointers: PointerMarker[];
  expression: string;
  expressionTone: ExpressionTone;
  comparisonsCount: number;
  swapsCount: number;
  description: string;
  inlineData?: Record<string, string | number | boolean | null>;
}

export interface CodeImplementation {
  language: LanguageId;
  filename: string;
  lines: string[];
  lineMap: Record<string, number>;
  getInlineAnnotations: (step: SortStep) => Record<number, string>;
}

export interface AlgorithmComplexity {
  best: string;
  average: string;
  worst: string;
  space: string;
  stable: boolean;
  inPlace: boolean;
}

export interface AlgorithmGuideStep {
  title: string;
  detail: string;
}

export interface ComplexityCaseDetail {
  label: 'Best' | 'Average' | 'Worst';
  notation: string;
  condition: string;
  explanation: string;
}

export interface ComplexityScalePoint {
  n: number;
  operations: string;
  note: string;
}

export interface BigOAnalysis {
  summary: string;
  timeFormula: string;
  timeDerivation: string;
  cases: ComplexityCaseDetail[];
  spaceExplanation: string;
  growthLabel: string;
  growthPoints: ComplexityScalePoint[];
  describeCurrentRun?: (n: number, comparisons: number, swaps: number) => string;
}

export interface AlgorithmExplanation {
  tagline: string;
  overview: string;
  howItWorks: AlgorithmGuideStep[];
  complexity: AlgorithmComplexity;
  notes: string[];
  bigO: BigOAnalysis;
}

export interface AlgorithmDefinition {
  id: AlgorithmId;
  name: string;
  timeComplexity: string;
  spaceComplexity: string;
  secondaryStatLabel?: string;
  generateSteps: (values: number[]) => SortStep[];
  implementations: Partial<Record<LanguageId, CodeImplementation>>;
  explanation: AlgorithmExplanation;
}
