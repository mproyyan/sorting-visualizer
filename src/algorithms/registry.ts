import type { AlgorithmDefinition, AlgorithmId, LanguageId } from '../types/visualizer';
import { bubbleSortAlgorithm } from './bubbleSort';

export const ALGORITHMS: Record<AlgorithmId, AlgorithmDefinition> = {
  'bubble-sort': bubbleSortAlgorithm,
};

export const ALGORITHM_LIST: AlgorithmDefinition[] = [bubbleSortAlgorithm];

export const LANGUAGE_LABELS: Record<LanguageId, string> = {
  go: 'Go',
};
