import type {
  AlgorithmDefinition,
  ArrayElement,
  CodeImplementation,
  HighlightTone,
  PointerMarker,
  SortStep,
  WatchVariable,
} from '../types/visualizer';

const GO_SOURCE_LINES = [
  'func shakerSort(arr []int) {',
  '    left, right := 0, len(arr)-1',
  '',
  '    for left < right {',
  '        swapped := false',
  '        for i := left; i < right; i++ {',
  '            if arr[i] > arr[i+1] {',
  '                arr[i], arr[i+1] = arr[i+1], arr[i]',
  '                swapped = true',
  '            }',
  '        }',
  '        right--',
  '        if !swapped {',
  '            break',
  '        }',
  '        for i := right; i > left; i-- {',
  '            if arr[i-1] > arr[i] {',
  '                arr[i-1], arr[i] = arr[i], arr[i-1]',
  '                swapped = true',
  '            }',
  '        }',
  '        left++',
  '    }',
  '}',
];

const GO_LINE_MAP: Record<string, number> = {
  signature: 1,
  init_bounds: 2,
  outer_loop: 4,
  reset_swapped: 5,
  fwd_loop: 6,
  fwd_compare: 7,
  fwd_swap: 8,
  dec_right: 12,
  check_swapped: 13,
  break_early: 14,
  bwd_loop: 16,
  bwd_compare: 17,
  bwd_swap: 18,
  inc_left: 22,
  done: 24,
};

function getGoInlineAnnotations(step: SortStep): Record<number, string> {
  const annotations: Record<number, string> = {};
  const data = step.inlineData ?? {};

  if (data.left !== undefined && data.right !== undefined && step.lineKey !== 'signature') {
    annotations[2] = `left = ${data.left}, right = ${data.right}`;
    annotations[4] = `${data.left} < ${data.right}`;
  }
  if (data.swapped !== null && data.swapped !== undefined) {
    annotations[5] = `swapped = ${data.swapped}`;
  }
  if (step.lineKey === 'fwd_loop' && data.i !== undefined) {
    annotations[6] = `i = ${data.i}`;
  }
  if (step.lineKey === 'fwd_compare' && data.compareText) {
    annotations[7] = String(data.compareText);
  }
  if (step.lineKey === 'fwd_swap' && data.swapText) {
    annotations[8] = String(data.swapText);
  }
  if (step.lineKey === 'dec_right' && data.right !== undefined) {
    annotations[12] = `right = ${data.right}`;
  }
  if (step.lineKey === 'check_swapped' && data.checkText) {
    annotations[13] = String(data.checkText);
  }
  if (step.lineKey === 'break_early') {
    annotations[14] = 'early exit';
  }
  if (step.lineKey === 'bwd_loop' && data.i !== undefined) {
    annotations[16] = `i = ${data.i}`;
  }
  if (step.lineKey === 'bwd_compare' && data.compareText) {
    annotations[17] = String(data.compareText);
  }
  if (step.lineKey === 'bwd_swap' && data.swapText) {
    annotations[18] = String(data.swapText);
  }
  if (step.lineKey === 'inc_left' && data.left !== undefined) {
    annotations[22] = `left = ${data.left}`;
  }
  if (step.lineKey === 'done') {
    annotations[24] = 'sorted';
  }

  return annotations;
}

const goImplementation: CodeImplementation = {
  language: 'go',
  filename: 'shaker_sort.go',
  lines: GO_SOURCE_LINES,
  lineMap: GO_LINE_MAP,
  getInlineAnnotations: getGoInlineAnnotations,
};

function cloneArray(items: ArrayElement[]): ArrayElement[] {
  return items.map((item) => ({ ...item }));
}

function buildVariables(
  left: number | null,
  right: number | null,
  i: number | null,
  swapped: boolean | null,
  leftName: string,
  leftSub: string | undefined,
  leftVal: number | null,
  rightName: string,
  rightSub: string | undefined,
  rightVal: number | null,
  highlight: HighlightTone = 'none',
): WatchVariable[] {
  return [
    { name: 'left', value: left },
    { name: 'right', value: right },
    { name: 'i', value: i },
    { name: 'swapped', value: swapped },
    { name: leftName, subtitle: leftSub, value: leftVal, highlight },
    { name: rightName, subtitle: rightSub, value: rightVal, highlight },
  ];
}

function buildPointers(
  left: number | null,
  right: number | null,
  activeA: number | null,
  labelA: string,
  activeB: number | null,
  labelB: string,
  pairTone: HighlightTone = 'none',
): PointerMarker[] {
  const markers: PointerMarker[] = [];
  if (left !== null) {
    markers.push({ index: left, label: 'L', tone: 'none' });
  }
  if (right !== null) {
    markers.push({ index: right, label: 'R', tone: 'none' });
  }
  if (activeA !== null) {
    markers.push({ index: activeA, label: labelA, tone: pairTone });
  }
  if (activeB !== null) {
    markers.push({ index: activeB, label: labelB, tone: pairTone });
  }
  return markers;
}

export function generateShakerSortSteps(values: number[]): SortStep[] {
  const work: ArrayElement[] = values.map((value, idx) => ({ id: idx, value }));
  const n = work.length;
  const sortedSet = new Set<number>();
  const steps: SortStep[] = [];
  let comparisonsCount = 0;
  let swapsCount = 0;

  const pushStep = (
    partial: Omit<
      SortStep,
      'stepNumber' | 'array' | 'sortedIndices' | 'comparisonsCount' | 'swapsCount'
    >,
  ) => {
    steps.push({
      ...partial,
      stepNumber: steps.length + 1,
      array: cloneArray(work),
      sortedIndices: Array.from(sortedSet),
      comparisonsCount,
      swapsCount,
    });
  };

  pushStep({
    action: 'start',
    lineKey: 'signature',
    comparing: null,
    swapping: null,
    accentIndices: [],
    flipRange: null,
    variables: buildVariables(
      null,
      null,
      null,
      null,
      'arr[i]',
      undefined,
      null,
      'arr[i+1]',
      undefined,
      null,
    ),
    pointers: [],
    expression: 'Waiting for step execution',
    expressionTone: 'default',
    description: `Enter shakerSort with ${n} elements`,
    inlineData: {},
  });

  let left = 0;
  let right = n - 1;

  pushStep({
    action: 'init',
    lineKey: 'init_bounds',
    comparing: null,
    swapping: null,
    accentIndices: [],
    flipRange: null,
    variables: buildVariables(
      left,
      right,
      null,
      null,
      'arr[i]',
      undefined,
      null,
      'arr[i+1]',
      undefined,
      null,
    ),
    pointers: n > 1 ? buildPointers(left, right, null, '', null, '') : [],
    expression: `left := 0, right := ${right}`,
    expressionTone: 'default',
    description: `Initialize window bounds left = 0, right = ${right}`,
    inlineData: { left, right },
  });

  while (left < right) {
    pushStep({
      action: 'outer-loop',
      lineKey: 'outer_loop',
      comparing: null,
      swapping: null,
      accentIndices: [],
      flipRange: null,
      variables: buildVariables(
        left,
        right,
        null,
        null,
        'arr[i]',
        undefined,
        null,
        'arr[i+1]',
        undefined,
        null,
      ),
      pointers: buildPointers(left, right, null, '', null, ''),
      expression: `left < right  ⇒  ${left} < ${right}  ⇒  true`,
      expressionTone: 'default',
      description: `Active window [${left}..${right}]`,
      inlineData: { left, right },
    });

    let swapped = false;

    pushStep({
      action: 'init',
      lineKey: 'reset_swapped',
      comparing: null,
      swapping: null,
      accentIndices: [],
      flipRange: null,
      variables: buildVariables(
        left,
        right,
        null,
        swapped,
        'arr[i]',
        undefined,
        null,
        'arr[i+1]',
        undefined,
        null,
      ),
      pointers: buildPointers(left, right, null, '', null, ''),
      expression: 'swapped := false',
      expressionTone: 'default',
      description: 'Reset swapped = false before forward sweep',
      inlineData: { left, right, swapped },
    });

    for (let i = left; i < right; i++) {
      const valA = work[i].value;
      const valB = work[i + 1].value;

      pushStep({
        action: 'inner-loop',
        lineKey: 'fwd_loop',
        comparing: null,
        swapping: null,
        accentIndices: [],
        flipRange: null,
        variables: buildVariables(
          left,
          right,
          i,
          swapped,
          'arr[i]',
          `arr[${i}]`,
          valA,
          'arr[i+1]',
          `arr[${i + 1}]`,
          valB,
        ),
        pointers: buildPointers(left, right, i, 'i', i + 1, 'i+1'),
        expression: `Forward pass: i = ${i} (${left} → ${right})`,
        expressionTone: 'default',
        description: `Forward sweep at i = ${i}: compare arr[${i}] (${valA}) and arr[${i + 1}] (${valB})`,
        inlineData: { left, right, i, swapped },
      });

      const shouldSwap = valA > valB;
      comparisonsCount += 1;

      pushStep({
        action: 'compare',
        lineKey: 'fwd_compare',
        comparing: [i, i + 1],
        swapping: null,
        accentIndices: [],
        flipRange: null,
        variables: buildVariables(
          left,
          right,
          i,
          swapped,
          'arr[i]',
          `arr[${i}]`,
          valA,
          'arr[i+1]',
          `arr[${i + 1}]`,
          valB,
          'compare',
        ),
        pointers: buildPointers(left, right, i, 'i', i + 1, 'i+1', 'compare'),
        expression: `arr[${i}] > arr[${i + 1}]  ⇒  ${valA} > ${valB}  ⇒  ${shouldSwap ? 'true (swap)' : 'false'}`,
        expressionTone: shouldSwap ? 'compare' : 'default',
        description: `arr[${i}] (${valA}) > arr[${i + 1}] (${valB}) → ${shouldSwap ? 'true, swap' : 'false, keep'}`,
        inlineData: {
          left,
          right,
          i,
          swapped,
          compareText: `${valA} > ${valB} → ${shouldSwap ? 'true' : 'false'}`,
        },
      });

      if (shouldSwap) {
        const temp = work[i];
        work[i] = work[i + 1];
        work[i + 1] = temp;
        swapped = true;
        swapsCount += 1;

        pushStep({
          action: 'swap',
          lineKey: 'fwd_swap',
          comparing: null,
          swapping: [i, i + 1],
          accentIndices: [],
          flipRange: null,
          variables: buildVariables(
            left,
            right,
            i,
            swapped,
            'arr[i]',
            `arr[${i}]`,
            work[i].value,
            'arr[i+1]',
            `arr[${i + 1}]`,
            work[i + 1].value,
            'swap',
          ),
          pointers: buildPointers(left, right, i, 'i', i + 1, 'i+1', 'swap'),
          expression: `arr[${i}] ↔ arr[${i + 1}]  ⇒  ${valA} ↔ ${valB} (swapped = true)`,
          expressionTone: 'swap',
          description: `Swap arr[${i}] and arr[${i + 1}] (${valA} ↔ ${valB})`,
          inlineData: {
            left,
            right,
            i,
            swapped,
            swapText: `${valA} ↔ ${valB}`,
          },
        });
      }
    }

    sortedSet.add(right);
    right -= 1;

    pushStep({
      action: 'init',
      lineKey: 'dec_right',
      comparing: null,
      swapping: null,
      accentIndices: [],
      flipRange: null,
      variables: buildVariables(
        left,
        right,
        null,
        swapped,
        'arr[i-1]',
        undefined,
        null,
        'arr[i]',
        undefined,
        null,
      ),
      pointers: buildPointers(left, right, null, '', null, ''),
      expression: `right--  ⇒  right = ${right} (locked index ${right + 1})`,
      expressionTone: 'default',
      description: `Lock index ${right + 1} and shrink right bound to ${right}`,
      inlineData: { left, right, swapped },
    });

    pushStep({
      action: 'compare',
      lineKey: 'check_swapped',
      comparing: null,
      swapping: null,
      accentIndices: [],
      flipRange: null,
      variables: buildVariables(
        left,
        right,
        null,
        swapped,
        'arr[i-1]',
        undefined,
        null,
        'arr[i]',
        undefined,
        null,
      ),
      pointers: buildPointers(left, right, null, '', null, ''),
      expression: `!swapped  ⇒  ${!swapped ? 'true (array sorted, break)' : 'false (continue backward)'}`,
      expressionTone: !swapped ? 'done' : 'default',
      description: !swapped
        ? 'No swaps occurred during forward sweep — exit early'
        : 'Swaps occurred — proceed with backward sweep',
      inlineData: {
        left,
        right,
        swapped,
        checkText: `!swapped → ${!swapped ? 'true' : 'false'}`,
      },
    });

    if (!swapped) {
      pushStep({
        action: 'done',
        lineKey: 'break_early',
        comparing: null,
        swapping: null,
        accentIndices: [],
        flipRange: null,
        variables: buildVariables(
          left,
          right,
          null,
          swapped,
          'arr[i-1]',
          undefined,
          null,
          'arr[i]',
          undefined,
          null,
        ),
        pointers: [],
        expression: 'break  ⇒  early exit because array is already sorted',
        expressionTone: 'done',
        description: 'Break out of loop early',
        inlineData: { left, right, swapped },
      });
      break;
    }

    for (let i = right; i > left; i--) {
      const valLeft = work[i - 1].value;
      const valRight = work[i].value;

      pushStep({
        action: 'inner-loop',
        lineKey: 'bwd_loop',
        comparing: null,
        swapping: null,
        accentIndices: [],
        flipRange: null,
        variables: buildVariables(
          left,
          right,
          i,
          swapped,
          'arr[i-1]',
          `arr[${i - 1}]`,
          valLeft,
          'arr[i]',
          `arr[${i}]`,
          valRight,
        ),
        pointers: buildPointers(left, right, i - 1, 'i-1', i, 'i'),
        expression: `Backward pass: i = ${i} (${right} → ${left})`,
        expressionTone: 'default',
        description: `Backward sweep at i = ${i}: compare arr[${i - 1}] (${valLeft}) and arr[${i}] (${valRight})`,
        inlineData: { left, right, i, swapped },
      });

      const shouldSwap = valLeft > valRight;
      comparisonsCount += 1;

      pushStep({
        action: 'compare',
        lineKey: 'bwd_compare',
        comparing: [i - 1, i],
        swapping: null,
        accentIndices: [],
        flipRange: null,
        variables: buildVariables(
          left,
          right,
          i,
          swapped,
          'arr[i-1]',
          `arr[${i - 1}]`,
          valLeft,
          'arr[i]',
          `arr[${i}]`,
          valRight,
          'compare',
        ),
        pointers: buildPointers(left, right, i - 1, 'i-1', i, 'i', 'compare'),
        expression: `arr[${i - 1}] > arr[${i}]  ⇒  ${valLeft} > ${valRight}  ⇒  ${shouldSwap ? 'true (swap)' : 'false'}`,
        expressionTone: shouldSwap ? 'compare' : 'default',
        description: `arr[${i - 1}] (${valLeft}) > arr[${i}] (${valRight}) → ${shouldSwap ? 'true, swap' : 'false, keep'}`,
        inlineData: {
          left,
          right,
          i,
          swapped,
          compareText: `${valLeft} > ${valRight} → ${shouldSwap ? 'true' : 'false'}`,
        },
      });

      if (shouldSwap) {
        const temp = work[i - 1];
        work[i - 1] = work[i];
        work[i] = temp;
        swapped = true;
        swapsCount += 1;

        pushStep({
          action: 'swap',
          lineKey: 'bwd_swap',
          comparing: null,
          swapping: [i - 1, i],
          accentIndices: [],
          flipRange: null,
          variables: buildVariables(
            left,
            right,
            i,
            swapped,
            'arr[i-1]',
            `arr[${i - 1}]`,
            work[i - 1].value,
            'arr[i]',
            `arr[${i}]`,
            work[i].value,
            'swap',
          ),
          pointers: buildPointers(left, right, i - 1, 'i-1', i, 'i', 'swap'),
          expression: `arr[${i - 1}] ↔ arr[${i}]  ⇒  ${valLeft} ↔ ${valRight} (swapped = true)`,
          expressionTone: 'swap',
          description: `Swap arr[${i - 1}] and arr[${i}] (${valLeft} ↔ ${valRight})`,
          inlineData: {
            left,
            right,
            i,
            swapped,
            swapText: `${valLeft} ↔ ${valRight}`,
          },
        });
      }
    }

    sortedSet.add(left);
    left += 1;

    pushStep({
      action: 'init',
      lineKey: 'inc_left',
      comparing: null,
      swapping: null,
      accentIndices: [],
      flipRange: null,
      variables: buildVariables(
        left,
        right,
        null,
        swapped,
        'arr[i]',
        undefined,
        null,
        'arr[i+1]',
        undefined,
        null,
      ),
      pointers: left <= right ? buildPointers(left, right, null, '', null, '') : [],
      expression: `left++  ⇒  left = ${left} (locked index ${left - 1})`,
      expressionTone: 'default',
      description: `Lock index ${left - 1} and advance left bound to ${left}`,
      inlineData: { left, right, swapped },
    });
  }

  for (let idx = 0; idx < n; idx++) {
    sortedSet.add(idx);
  }

  pushStep({
    action: 'done',
    lineKey: 'done',
    comparing: null,
    swapping: null,
    accentIndices: [],
    flipRange: null,
    variables: buildVariables(
      left,
      right,
      null,
      null,
      'arr[i]',
      undefined,
      null,
      'arr[i+1]',
      undefined,
      null,
    ),
    pointers: [],
    expression: `Sorted ${n} elements`,
    expressionTone: 'done',
    description: `Array sorted in ${comparisonsCount} comparisons and ${swapsCount} swaps`,
    inlineData: { left, right },
  });

  return steps;
}

export const shakerSortAlgorithm: AlgorithmDefinition = {
  id: 'shaker-sort',
  name: 'Shaker Sort',
  timeComplexity: 'O(n²)',
  spaceComplexity: 'O(1)',
  secondaryStatLabel: 'Swaps',
  generateSteps: generateShakerSortSteps,
  implementations: {
    go: goImplementation,
  },
  explanation: {
    tagline:
      'Variasi Bubble Sort dua arah (kiri ke kanan, lalu kanan ke kiri) untuk menyempitkan batas dari kedua ujung.',
    overview:
      'Shaker Sort (atau Cocktail Shaker Sort) mengatasi kelemahan klasik Bubble Sort ketika elemen kecil berada di ujung kanan ("turtles"). Dalam setiap putaran, Shaker Sort menyapu dari kiri ke kanan untuk mengapungkan elemen terbesar ke right, lalu langsung menyapu balik dari kanan ke kiri untuk membawa elemen terkecil ke left.',
    howItWorks: [
      {
        title: 'Tetapkan jendela aktif [left..right]',
        detail:
          'Batas kiri dimulai dari 0 dan batas kanan dari n - 1. Keduanya akan menyempit menuju tengah di tiap putaran.',
      },
      {
        title: 'Sapuan maju (left → right)',
        detail:
          'Membandingkan pasangan bersebelahan ke kanan. Nilai terbesar di jendela bergerak ke right, lalu right dikurangi 1.',
      },
      {
        title: 'Cek early-exit (!swapped)',
        detail:
          'Jika tidak ada satupun pertukaran pada sapuan maju, array sudah terurut penuh dan loop berhenti lebih awal.',
      },
      {
        title: 'Sapuan mundur (right → left)',
        detail:
          'Membandingkan pasangan bersebelahan ke kiri sehingga nilai terkecil bergerak ke left, lalu left ditambah 1.',
      },
    ],
    complexity: {
      best: 'O(n)',
      average: 'O(n²)',
      worst: 'O(n²)',
      space: 'O(1)',
      stable: true,
      inPlace: true,
    },
    notes: [
      'Menyelesaikan masalah "turtles" (nilai kecil di ujung belakang yang lambat berpindah di Bubble Sort standar).',
      'Dilengkapi flag swapped sehingga langsung berhenti dalam 1 sapuan O(n) jika array sudah terurut.',
      'Secara asimtotik masih O(n²), namun di praktik sering lebih cepat hingga ~2× dibanding Bubble Sort tanpa early-exit.',
    ],
    bigO: {
      summary:
        'Sapuan dua arah memangkas jumlah putaran pada data dengan nilai kecil di akhir array, sambil memberi best-case linear O(n) berkat flag swapped.',
      timeFormula: 'Best: n - 1  →  O(n)  |  Worst: n(n - 1) / 2  →  O(n²)',
      timeDerivation:
        'Setiap pasangan sapuan maju dan mundur mengunci dua posisi sekaligus (left dan right), sehingga hanya perlu maksimal n / 2 iterasi luar. Namun jumlah total perbandingan di dalamnya tetap (n - 1) + (n - 2) + ... + 1 = n(n - 1) / 2 → O(n²).',
      cases: [
        {
          label: 'Best',
          notation: 'O(n)',
          condition: 'Array sudah terurut menaik',
          explanation:
            'Sapuan maju pertama memeriksa n - 1 pasangan dengan 0 swap, sehingga flag swapped tetap false dan loop langsung break.',
        },
        {
          label: 'Average',
          notation: 'O(n²)',
          condition: 'Urutan elemen acak',
          explanation:
            'Elemen besar dan kecil bergerak cepat ke kedua ujung, tetapi total perbandingan tetap tumbuh kuadratik O(n²).',
        },
        {
          label: 'Worst',
          notation: 'O(n²)',
          condition: 'Array terurut menurun (terbalik)',
          explanation:
            'Setiap perbandingan di sapuan maju maupun mundur menghasilkan swap, mencapai n(n - 1) / 2 perbandingan dan swap.',
        },
      ],
      spaceExplanation:
        'Hanya memakai variabel batas left, right, indeks i, dan boolean swapped secara in-place, sehingga memori tambahan selalu O(1).',
      growthLabel:
        'Linear O(n) saat data hampir rapi (seperti [2, 3, 4, 5, 1]), namun tetap kuadratik O(n²) untuk data acak besar.',
      growthPoints: [
        { n: 10, operations: '9 – 45', note: 'Sangat responsif untuk data hampir terurut' },
        { n: 100, operations: '99 – 4.950', note: 'Mengatasi elemen kecil di ujung kanan dalam 1 pass balik' },
        { n: 1000, operations: '999 – 499.500', note: 'Masih kalah dari Merge/Quick Sort untuk data acak' },
        { n: 10000, operations: '9.999 – 49.995.000', note: 'Tidak efisien untuk skala besar' },
      ],
      describeCurrentRun: (n, comparisons, swaps) =>
        `Array saat ini (n = ${n}): selesai dalam ${comparisons} perbandingan dan ${swaps} swap dengan sapuan dua arah.`,
    },
  },
};
