import type { AlgorithmDefinition, AlgorithmId, LanguageId } from '../types/visualizer';
import { bubbleSortAlgorithm } from './bubbleSort';
import { gnomeSortAlgorithm } from './gnomeSort';
import { insertionSortAlgorithm } from './insertionSort';
import { selectionSortAlgorithm } from './selectionSort';
import { shakerSortAlgorithm } from './shakerSort';

export const ALGORITHMS: Record<AlgorithmId, AlgorithmDefinition> = {
  'bubble-sort': bubbleSortAlgorithm,
  'selection-sort': selectionSortAlgorithm,
  'insertion-sort': insertionSortAlgorithm,
  'gnome-sort': gnomeSortAlgorithm,
  'shaker-sort': shakerSortAlgorithm,
};

export const ALGORITHM_LIST: AlgorithmDefinition[] = [
  bubbleSortAlgorithm,
  selectionSortAlgorithm,
  insertionSortAlgorithm,
  gnomeSortAlgorithm,
  shakerSortAlgorithm,
];

export const LANGUAGE_LABELS: Record<LanguageId, string> = {
  go: 'Go',
};
