import type { AlgorithmDefinition, AlgorithmId, LanguageId } from '../types/visualizer';
import { bubbleSortAlgorithm } from './bubbleSort';
import { gnomeSortAlgorithm } from './gnomeSort';
import { heapSortAlgorithm } from './heapSort';
import { insertionSortAlgorithm } from './insertionSort';
import { mergeSortAlgorithm } from './mergeSort';
import { oddEvenSortAlgorithm } from './oddEvenSort';
import { pancakeSortAlgorithm } from './pancakeSort';
import { quickSortAlgorithm } from './quickSort';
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
  'quick-sort': quickSortAlgorithm,
  'heap-sort': heapSortAlgorithm,
  'merge-sort': mergeSortAlgorithm,
};

export const ALGORITHM_LIST: AlgorithmDefinition[] = [
  bubbleSortAlgorithm,
  selectionSortAlgorithm,
  insertionSortAlgorithm,
  gnomeSortAlgorithm,
  shakerSortAlgorithm,
  oddEvenSortAlgorithm,
  pancakeSortAlgorithm,
  quickSortAlgorithm,
  heapSortAlgorithm,
  mergeSortAlgorithm,
];

export const LANGUAGE_LABELS: Record<LanguageId, string> = {
  go: 'Go',
};
