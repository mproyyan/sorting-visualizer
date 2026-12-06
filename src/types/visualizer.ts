export type AlgorithmId = 'bubble-sort';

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
  | 'done';

export type BubbleSortLineKey =
  | 'signature'
  | 'init_n'
  | 'outer_loop'
  | 'inner_loop'
  | 'compare'
  | 'swap'
  | 'done';

export interface VariableSnapshot {
  n: number | null;
  i: number | null;
  j: number | null;
  limit: number | null;
  leftVal: number | null;
  rightVal: number | null;
}

export interface ComparisonInfo {
  leftIndex: number;
  rightIndex: number;
  leftValue: number;
  rightValue: number;
  operator: '>';
  result: boolean;
}

export interface SwapInfo {
  leftIndex: number;
  rightIndex: number;
  beforeLeft: number;
  beforeRight: number;
}

export interface PointerSnapshot {
  i?: number;
  j?: number;
  jNext?: number;
  boundary?: number;
}

export interface SortStep {
  stepNumber: number;
  action: StepAction;
  lineKey: string;
  array: ArrayElement[];
  comparing: [number, number] | null;
  swapping: [number, number] | null;
  sortedIndices: number[];
  variables: VariableSnapshot;
  pointers: PointerSnapshot;
  comparison: ComparisonInfo | null;
  swap: SwapInfo | null;
  comparisonsCount: number;
  swapsCount: number;
  description: string;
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
  generateSteps: (values: number[]) => SortStep[];
  implementations: Partial<Record<LanguageId, CodeImplementation>>;
  explanation: AlgorithmExplanation;
}
