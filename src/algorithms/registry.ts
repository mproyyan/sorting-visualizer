import type { AlgorithmDefinition, AlgorithmId, LanguageId } from '../types/visualizer';
import { bubbleSortAlgorithm } from './bubbleSort';
import { selectionSortAlgorithm } from './selectionSort';

export const ALGORITHMS: Record<AlgorithmId, AlgorithmDefinition> = {
  'bubble-sort': bubbleSortAlgorithm,
  'selection-sort': selectionSortAlgorithm,
};

export const ALGORITHM_LIST: AlgorithmDefinition[] = [
  bubbleSortAlgorithm,
  selectionSortAlgorithm,
];

export const LANGUAGE_LABELS: Record<LanguageId, string> = {
  go: 'Go',
};
