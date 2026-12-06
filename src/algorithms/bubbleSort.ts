import type {
  AlgorithmDefinition,
  ArrayElement,
  CodeImplementation,
  SortStep,
} from '../types/visualizer';

const GO_SOURCE_LINES = [
  'func bubbleSort(arr []int) {',
  '    n := len(arr)',
  '',
  '    for i := 0; i < n; i++ {',
  '        for j := 0; j < n-i-1; j++ {',
  '            if arr[j] > arr[j+1] {',
  '                arr[j], arr[j+1] = arr[j+1], arr[j]',
  '            }',
  '        }',
  '    }',
  '}',
];

const GO_LINE_MAP: Record<string, number> = {
  signature: 1,
  init_n: 2,
  outer_loop: 4,
  inner_loop: 5,
  compare: 6,
  swap: 7,
  done: 11,
};

function getGoInlineAnnotations(step: SortStep): Record<number, string> {
  const annotations: Record<number, string> = {};
  const { n, i, j, limit } = step.variables;

  if (n !== null && step.lineKey !== 'signature') {
    annotations[2] = `n = ${n}`;
  }
  if (i !== null) {
    annotations[4] = `i = ${i}`;
  }
  if (j !== null && limit !== null) {
    annotations[5] = `j = ${j}, limit = ${limit}`;
  }
  if (step.lineKey === 'compare' && step.comparison) {
    const { leftValue, rightValue, result } = step.comparison;
    annotations[6] = `${leftValue} > ${rightValue} → ${result ? 'true' : 'false'}`;
  }
  if (step.lineKey === 'swap' && step.swap) {
    const { beforeLeft, beforeRight } = step.swap;
    annotations[7] = `${beforeLeft} ↔ ${beforeRight}`;
  }
  if (step.lineKey === 'done') {
    annotations[11] = 'sorted';
  }

  return annotations;
}

const goImplementation: CodeImplementation = {
  language: 'go',
  filename: 'bubble_sort.go',
  lines: GO_SOURCE_LINES,
  lineMap: GO_LINE_MAP,
  getInlineAnnotations: getGoInlineAnnotations,
};

function cloneArray(items: ArrayElement[]): ArrayElement[] {
  return items.map((item) => ({ ...item }));
}

export function generateBubbleSortSteps(values: number[]): SortStep[] {
  const work: ArrayElement[] = values.map((value, idx) => ({ id: idx, value }));
  const n = work.length;
  const sortedSet: number[] = [];
  const steps: SortStep[] = [];
  let comparisonsCount = 0;
  let swapsCount = 0;

  const pushStep = (partial: Omit<SortStep, 'stepNumber' | 'array' | 'sortedIndices' | 'comparisonsCount' | 'swapsCount'>) => {
    steps.push({
      ...partial,
      stepNumber: steps.length + 1,
      array: cloneArray(work),
      sortedIndices: [...sortedSet],
      comparisonsCount,
      swapsCount,
    });
  };

  pushStep({
    action: 'start',
    lineKey: 'signature',
    comparing: null,
    swapping: null,
    variables: {
      n: null,
      i: null,
      j: null,
      limit: null,
      leftVal: null,
      rightVal: null,
    },
    pointers: {},
    comparison: null,
    swap: null,
    description: `Enter bubbleSort with ${n} elements`,
  });

  pushStep({
    action: 'init',
    lineKey: 'init_n',
    comparing: null,
    swapping: null,
    variables: {
      n,
      i: null,
      j: null,
      limit: null,
      leftVal: null,
      rightVal: null,
    },
    pointers: {},
    comparison: null,
    swap: null,
    description: `Initialize array length n = ${n}`,
  });

  for (let i = 0; i < n; i++) {
    const limit = n - i - 1;

    pushStep({
      action: 'outer-loop',
      lineKey: 'outer_loop',
      comparing: null,
      swapping: null,
      variables: {
        n,
        i,
        j: null,
        limit,
        leftVal: null,
        rightVal: null,
      },
      pointers: { i, boundary: limit },
      comparison: null,
      swap: null,
      description: `Pass i = ${i}: compare adjacent pairs up to index ${limit}`,
    });

    for (let j = 0; j < limit; j++) {
      pushStep({
        action: 'inner-loop',
        lineKey: 'inner_loop',
        comparing: null,
        swapping: null,
        variables: {
          n,
          i,
          j,
          limit,
          leftVal: work[j].value,
          rightVal: work[j + 1].value,
        },
        pointers: { i, j, jNext: j + 1, boundary: limit },
        comparison: null,
        swap: null,
        description: `Select window j = ${j} (${work[j].value}) and j+1 = ${j + 1} (${work[j + 1].value})`,
      });

      const leftValue = work[j].value;
      const rightValue = work[j + 1].value;
      const shouldSwap = leftValue > rightValue;
      comparisonsCount += 1;

      pushStep({
        action: 'compare',
        lineKey: 'compare',
        comparing: [j, j + 1],
        swapping: null,
        variables: {
          n,
          i,
          j,
          limit,
          leftVal: leftValue,
          rightVal: rightValue,
        },
        pointers: { i, j, jNext: j + 1, boundary: limit },
        comparison: {
          leftIndex: j,
          rightIndex: j + 1,
          leftValue,
          rightValue,
          operator: '>',
          result: shouldSwap,
        },
        swap: null,
        description: `arr[${j}] (${leftValue}) > arr[${j + 1}] (${rightValue}) → ${shouldSwap ? 'true, swap' : 'false, keep order'}`,
      });

      if (shouldSwap) {
        const beforeLeft = work[j].value;
        const beforeRight = work[j + 1].value;
        const temp = work[j];
        work[j] = work[j + 1];
        work[j + 1] = temp;
        swapsCount += 1;

        pushStep({
          action: 'swap',
          lineKey: 'swap',
          comparing: null,
          swapping: [j, j + 1],
          variables: {
            n,
            i,
            j,
            limit,
            leftVal: work[j].value,
            rightVal: work[j + 1].value,
          },
          pointers: { i, j, jNext: j + 1, boundary: limit },
          comparison: null,
          swap: {
            leftIndex: j,
            rightIndex: j + 1,
            beforeLeft,
            beforeRight,
          },
          description: `Swap arr[${j}] and arr[${j + 1}] (${beforeLeft} ↔ ${beforeRight})`,
        });
      }
    }

    const lockedIndex = n - 1 - i;
    if (!sortedSet.includes(lockedIndex)) {
      sortedSet.push(lockedIndex);
    }
  }

  for (let idx = 0; idx < n; idx++) {
    if (!sortedSet.includes(idx)) {
      sortedSet.push(idx);
    }
  }

  pushStep({
    action: 'done',
    lineKey: 'done',
    comparing: null,
    swapping: null,
    variables: {
      n,
      i: n,
      j: null,
      limit: null,
      leftVal: null,
      rightVal: null,
    },
    pointers: {},
    comparison: null,
    swap: null,
    description: `Array sorted in ${comparisonsCount} comparisons and ${swapsCount} swaps`,
  });

  return steps;
}

export const bubbleSortAlgorithm: AlgorithmDefinition = {
  id: 'bubble-sort',
  name: 'Bubble Sort',
  timeComplexity: 'O(n²)',
  spaceComplexity: 'O(1)',
  generateSteps: generateBubbleSortSteps,
  implementations: {
    go: goImplementation,
  },
};
