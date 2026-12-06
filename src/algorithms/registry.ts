import type { AlgorithmDefinition, AlgorithmId, LanguageId } from '../types/visualizer';
import { bubbleSortAlgorithm } from './bubbleSort';
import { gnomeSortAlgorithm } from './gnomeSort';
import { insertionSortAlgorithm } from './insertionSort';
import { selectionSortAlgorithm } from './selectionSort';

export const ALGORITHMS: Record<AlgorithmId, AlgorithmDefinition> = {
  'bubble-sort': bubbleSortAlgorithm,
  'selection-sort': selectionSortAlgorithm,
  'insertion-sort': insertionSortAlgorithm,
  'gnome-sort': gnomeSortAlgorithm,
};

export const ALGORITHM_LIST: AlgorithmDefinition[] = [
  bubbleSortAlgorithm,
  selectionSortAlgorithm,
  insertionSortAlgorithm,
  gnomeSortAlgorithm,
];

export const LANGUAGE_LABELS: Record<LanguageId, string> = {
  go: 'Go',
};
