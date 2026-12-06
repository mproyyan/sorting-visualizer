import type { AlgorithmDefinition, AlgorithmId, LanguageId } from '../types/visualizer';
import { bubbleSortAlgorithm } from './bubbleSort';
import { gnomeSortAlgorithm } from './gnomeSort';
import { insertionSortAlgorithm } from './insertionSort';
import { oddEvenSortAlgorithm } from './oddEvenSort';
import { pancakeSortAlgorithm } from './pancakeSort';
import { selectionSortAlgorithm } from './selectionSort';
import { shakerSortAlgorithm } from './shakerSort';

export const ALGORITHMS: Record<AlgorithmId, AlgorithmDefinition> = {
  'bubble-sort': bubbleSortAlgorithm,
  'selection-sort': selectionSortAlgorithm,
  'insertion-sort': insertionSortAlgorithm,
  'gnome-sort': gnomeSortAlgorithm,
  'shaker-sort': shakerSortAlgorithm,
  'odd-even-sort': oddEvenSortAlgorithm,
  'pancake-sort': pancakeSortAlgorithm,
};

export const ALGORITHM_LIST: AlgorithmDefinition[] = [
  bubbleSortAlgorithm,
  selectionSortAlgorithm,
  insertionSortAlgorithm,
  gnomeSortAlgorithm,
  shakerSortAlgorithm,
  oddEvenSortAlgorithm,
  pancakeSortAlgorithm,
];

export const LANGUAGE_LABELS: Record<LanguageId, string> = {
  go: 'Go',
};
