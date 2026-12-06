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
  'func selectionSort(arr []int) {',
  '    n := len(arr)',
  '',
  '    for i := 0; i < n-1; i++ {',
  '        minIdx := i',
  '        for j := i + 1; j < n; j++ {',
  '            if arr[j] < arr[minIdx] {',
  '                minIdx = j',
  '            }',
  '        }',
  '        if minIdx != i {',
  '            arr[i], arr[minIdx] = arr[minIdx], arr[i]',
  '        }',
  '    }',
  '}',
];

const GO_LINE_MAP: Record<string, number> = {
  signature: 1,
  init_n: 2,
  outer_loop: 4,
  init_min: 5,
  inner_loop: 6,
  compare: 7,
  update_min: 8,
  check_swap: 11,
  swap: 12,
  done: 15,
};

function getGoInlineAnnotations(step: SortStep): Record<number, string> {
  const annotations: Record<number, string> = {};
  const data = step.inlineData ?? {};

  if (data.n !== null && data.n !== undefined && step.lineKey !== 'signature') {
    annotations[2] = `n = ${data.n}`;
  }
  if (data.i !== null && data.i !== undefined) {
    annotations[4] = `i = ${data.i}`;
  }
  if (data.minIdx !== null && data.minIdx !== undefined) {
    annotations[5] = `minIdx = ${data.minIdx}`;
  }
  if (data.j !== null && data.j !== undefined) {
    annotations[6] = `j = ${data.j}`;
  }
  if (step.lineKey === 'compare' && data.compareText) {
    annotations[7] = String(data.compareText);
  }
  if (step.lineKey === 'update_min' && data.minIdx !== undefined) {
    annotations[8] = `minIdx ← ${data.minIdx}`;
  }
  if (step.lineKey === 'check_swap' && data.checkText) {
    annotations[11] = String(data.checkText);
  }
  if (step.lineKey === 'swap' && data.swapText) {
    annotations[12] = String(data.swapText);
  }
  if (step.lineKey === 'done') {
    annotations[15] = 'sorted';
  }

  return annotations;
}

const goImplementation: CodeImplementation = {
  language: 'go',
  filename: 'selection_sort.go',
  lines: GO_SOURCE_LINES,
  lineMap: GO_LINE_MAP,
  getInlineAnnotations: getGoInlineAnnotations,
};

function cloneArray(items: ArrayElement[]): ArrayElement[] {
  return items.map((item) => ({ ...item }));
}

function buildVariables(
  n: number | null,
  i: number | null,
  minIdx: number | null,
  j: number | null,
  minVal: number | null,
  jVal: number | null,
  minHighlight: HighlightTone = 'none',
  jHighlight: HighlightTone = 'none',
): WatchVariable[] {
  return [
    { name: 'n', value: n },
    { name: 'i', value: i },
    { name: 'minIdx', value: minIdx, highlight: minHighlight },
    { name: 'j', value: j },
    {
      name: 'arr[minIdx]',
      subtitle: minIdx !== null ? `arr[${minIdx}]` : undefined,
      value: minVal,
      highlight: minHighlight,
    },
    {
      name: 'arr[j]',
      subtitle: j !== null ? `arr[${j}]` : undefined,
      value: jVal,
      highlight: jHighlight,
    },
  ];
}

function buildPointers(
  i: number | null,
  minIdx: number | null,
  j: number | null,
  jTone: HighlightTone = 'none',
  minTone: HighlightTone = 'accent',
): PointerMarker[] {
  const markers: PointerMarker[] = [];
  if (i !== null) {
    markers.push({ index: i, label: 'i', tone: i === minIdx && minTone === 'swap' ? 'swap' : 'none' });
  }
  if (minIdx !== null) {
    markers.push({ index: minIdx, label: 'min', tone: minTone });
  }
  if (j !== null) {
    markers.push({ index: j, label: 'j', tone: jTone });
  }
  return markers;
}

export function generateSelectionSortSteps(values: number[]): SortStep[] {
  const work: ArrayElement[] = values.map((value, idx) => ({ id: idx, value }));
  const n = work.length;
  const sortedSet: number[] = [];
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
    accentIndices: [],
    flipRange: null,
    variables: buildVariables(null, null, null, null, null, null),
    pointers: [],
    expression: 'Waiting for step execution',
    expressionTone: 'default',
    description: `Enter selectionSort with ${n} elements`,
    inlineData: {},
  });

  pushStep({
    action: 'init',
    lineKey: 'init_n',
    comparing: null,
    swapping: null,
    accentIndices: [],
    flipRange: null,
    variables: buildVariables(n, null, null, null, null, null),
    pointers: [],
    expression: `n := len(arr)  ⇒  ${n}`,
    expressionTone: 'default',
    description: `Initialize array length n = ${n}`,
    inlineData: { n },
  });

  for (let i = 0; i < n - 1; i++) {
    pushStep({
      action: 'outer-loop',
      lineKey: 'outer_loop',
      comparing: null,
      swapping: null,
      accentIndices: [],
      flipRange: null,
      variables: buildVariables(n, i, null, null, null, null),
      pointers: buildPointers(i, null, null),
      expression: `Pass i = ${i}: find minimum in arr[${i}..${n - 1}]`,
      expressionTone: 'default',
      description: `Pass i = ${i}: scan unsorted suffix [${i}..${n - 1}]`,
      inlineData: { n, i },
    });

    let minIdx = i;

    pushStep({
      action: 'select',
      lineKey: 'init_min',
      comparing: null,
      swapping: null,
      accentIndices: [minIdx],
      flipRange: null,
      variables: buildVariables(n, i, minIdx, null, work[minIdx].value, null, 'accent'),
      pointers: buildPointers(i, minIdx, null),
      expression: `minIdx := ${i}  ⇒  arr[${minIdx}] = ${work[minIdx].value}`,
      expressionTone: 'accent',
      description: `Assume arr[${i}] (${work[i].value}) is the current minimum`,
      inlineData: { n, i, minIdx },
    });

    for (let j = i + 1; j < n; j++) {
      pushStep({
        action: 'inner-loop',
        lineKey: 'inner_loop',
        comparing: null,
        swapping: null,
        accentIndices: [minIdx],
        flipRange: null,
        variables: buildVariables(
          n,
          i,
          minIdx,
          j,
          work[minIdx].value,
          work[j].value,
          'accent',
          'none',
        ),
        pointers: buildPointers(i, minIdx, j),
        expression: `Advance j = ${j} (arr[${j}] = ${work[j].value})`,
        expressionTone: 'default',
        description: `Check candidate j = ${j} (${work[j].value}) against minIdx = ${minIdx} (${work[minIdx].value})`,
        inlineData: { n, i, minIdx, j },
      });

      const minVal = work[minIdx].value;
      const jVal = work[j].value;
      const isSmaller = jVal < minVal;
      comparisonsCount += 1;

      pushStep({
        action: 'compare',
        lineKey: 'compare',
        comparing: [j, minIdx],
        swapping: null,
        accentIndices: [minIdx],
        flipRange: null,
        variables: buildVariables(n, i, minIdx, j, minVal, jVal, 'compare', 'compare'),
        pointers: buildPointers(i, minIdx, j, 'compare', 'compare'),
        expression: `arr[${j}] < arr[${minIdx}]  ⇒  ${jVal} < ${minVal}  ⇒  ${isSmaller ? 'true' : 'false'}`,
        expressionTone: isSmaller ? 'compare' : 'default',
        description: `arr[${j}] (${jVal}) < arr[${minIdx}] (${minVal}) → ${isSmaller ? 'new minimum found' : 'keep minIdx'}`,
        inlineData: {
          n,
          i,
          minIdx,
          j,
          compareText: `${jVal} < ${minVal} → ${isSmaller ? 'true' : 'false'}`,
        },
      });

      if (isSmaller) {
        minIdx = j;
        pushStep({
          action: 'select',
          lineKey: 'update_min',
          comparing: null,
          swapping: null,
          accentIndices: [minIdx],
          flipRange: null,
          variables: buildVariables(
            n,
            i,
            minIdx,
            j,
            work[minIdx].value,
            work[j].value,
            'accent',
            'accent',
          ),
          pointers: buildPointers(i, minIdx, j, 'accent', 'accent'),
          expression: `minIdx = ${minIdx}  ⇒  new min is arr[${minIdx}] (${work[minIdx].value})`,
          expressionTone: 'accent',
          description: `Update minIdx to ${minIdx} (value ${work[minIdx].value})`,
          inlineData: { n, i, minIdx, j },
        });
      }
    }

    const needsSwap = minIdx !== i;

    pushStep({
      action: 'compare',
      lineKey: 'check_swap',
      comparing: needsSwap ? [i, minIdx] : null,
      swapping: null,
      accentIndices: [minIdx],
      flipRange: null,
      variables: buildVariables(n, i, minIdx, null, work[minIdx].value, null, 'accent'),
      pointers: buildPointers(i, minIdx, null),
      expression: `minIdx != i  ⇒  ${minIdx} != ${i}  ⇒  ${needsSwap ? 'true (swap)' : 'false (already in place)'}`,
      expressionTone: needsSwap ? 'compare' : 'default',
      description: needsSwap
        ? `minIdx (${minIdx}) != i (${i}), swap arr[${i}] and arr[${minIdx}]`
        : `minIdx == i (${i}), arr[${i}] is already the minimum`,
      inlineData: {
        n,
        i,
        minIdx,
        checkText: `${minIdx} != ${i} → ${needsSwap ? 'true' : 'false'}`,
      },
    });

    if (needsSwap) {
      const beforeI = work[i].value;
      const beforeMin = work[minIdx].value;
      const temp = work[i];
      work[i] = work[minIdx];
      work[minIdx] = temp;
      swapsCount += 1;

      pushStep({
        action: 'swap',
        lineKey: 'swap',
        comparing: null,
        swapping: [i, minIdx],
        accentIndices: [],
        flipRange: null,
        variables: buildVariables(n, i, minIdx, null, work[minIdx].value, null, 'swap'),
        pointers: buildPointers(i, minIdx, null, 'none', 'swap'),
        expression: `arr[${i}] ↔ arr[${minIdx}]  ⇒  ${beforeI} ↔ ${beforeMin}`,
        expressionTone: 'swap',
        description: `Swap arr[${i}] and arr[${minIdx}] (${beforeI} ↔ ${beforeMin})`,
        inlineData: {
          n,
          i,
          minIdx,
          swapText: `${beforeI} ↔ ${beforeMin}`,
        },
      });
    }

    sortedSet.push(i);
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
    accentIndices: [],
    flipRange: null,
    variables: buildVariables(n, n - 1, null, null, null, null),
    pointers: [],
    expression: `Sorted ${n} elements`,
    expressionTone: 'done',
    description: `Array sorted in ${comparisonsCount} comparisons and ${swapsCount} swaps`,
    inlineData: { n },
  });

  return steps;
}

export const selectionSortAlgorithm: AlgorithmDefinition = {
  id: 'selection-sort',
  name: 'Selection Sort',
  timeComplexity: 'O(n²)',
  spaceComplexity: 'O(1)',
  secondaryStatLabel: 'Swaps',
  generateSteps: generateSelectionSortSteps,
  implementations: {
    go: goImplementation,
  },
  explanation: {
    tagline:
      'Mencari nilai terkecil dari bagian yang belum terurut lalu menempatkannya langsung ke posisi depan.',
    overview:
      'Selection Sort membagi array menjadi dua zona: zona terurut di sebelah kiri dan zona belum terurut di sebelah kanan. Pada tiap iterasi i, algoritma memindai seluruh zona kanan untuk menemukan indeks elemen terkecil (minIdx), lalu melakukan maksimal satu kali swap untuk memindahkannya ke indeks i.',
    howItWorks: [
      {
        title: 'Tetapkan batas zona terurut (loop i)',
        detail:
          'Loop luar i bergerak dari 0 hingga n - 2. Semua elemen sebelum indeks i sudah terkunci pada posisi akhirnya.',
      },
      {
        title: 'Inisialisasi minIdx = i',
        detail:
          'Elemen pertama di zona belum terurut (arr[i]) diasumsikan sebagai nilai terkecil sementara.',
      },
      {
        title: 'Pindai elemen minimum (loop j)',
        detail:
          'Loop dalam j memeriksa arr[i+1..n-1]. Setiap kali ditemukan arr[j] < arr[minIdx], posisi minIdx diperbarui ke j.',
      },
      {
        title: 'Tukar satu kali di akhir pass',
        detail:
          'Jika minIdx != i, nilai pada arr[i] dan arr[minIdx] ditukar. Indeks i kemudian resmi terkunci sebagai sorted.',
      },
    ],
    complexity: {
      best: 'O(n²)',
      average: 'O(n²)',
      worst: 'O(n²)',
      space: 'O(1)',
      stable: false,
      inPlace: true,
    },
    notes: [
      'Keunggulan utama Selection Sort adalah jumlah pertukarannya sangat hemat: paling banyak hanya n - 1 kali swap.',
      'Tidak bersifat stable karena pertukaran jarak jauh (arr[i] dengan arr[minIdx]) bisa melompati elemen lain yang bernilai sama.',
      'Cocok ketika operasi tulis/swap ke memori jauh lebih mahal daripada operasi baca/perbandingan.',
    ],
    bigO: {
      summary:
        'Selection Sort selalu melakukan jumlah perbandingan yang sama persis di semua skenario, namun sangat irit dalam jumlah penulisan (swap).',
      timeFormula: '(n - 1) + (n - 2) + ... + 1 = n(n - 1) / 2  →  O(n²)',
      timeDerivation:
        'Untuk mencari minimum pada iterasi i = 0 dibutuhkan n - 1 perbandingan, iterasi i = 1 butuh n - 2, hingga 1 pada iterasi terakhir. Total perbandingan selalu n(n - 1) / 2 tanpa peduli apakah data sudah terurut atau belum.',
      cases: [
        {
          label: 'Best',
          notation: 'O(n²)',
          condition: 'Array sudah terurut',
          explanation:
            'Tidak ada cara mengetahui apakah arr[i] benar-benar minimum tanpa memeriksa seluruh sisa array. Tetap terjadi n(n - 1) / 2 perbandingan, dengan 0 swap.',
        },
        {
          label: 'Average',
          notation: 'O(n²)',
          condition: 'Urutan elemen acak',
          explanation:
            'Perbandingan tetap n(n - 1) / 2 dan rata-rata terjadi sekitar n - ln(n) kali swap (tetap dibatasi oleh n - 1).',
        },
        {
          label: 'Worst',
          notation: 'O(n²)',
          condition: 'Susunan memicu swap di tiap pass',
          explanation:
            'Perbandingan tetap n(n - 1) / 2, dan jumlah swap mencapai batas maksimum n - 1 — jauh lebih sedikit dibanding Bubble Sort yang bisa mencapai n(n - 1) / 2 swap.',
        },
      ],
      spaceExplanation:
        'Seluruh proses pemilihan dan pertukaran terjadi langsung pada slice arr dengan hanya beberapa variabel indeks (n, i, j, minIdx), sehingga kompleksitas ruang selalu O(1).',
      growthLabel:
        'Skala perbandingan identik dengan kuadratik O(n²), meski jumlah swap tumbuh linear O(n).',
      growthPoints: [
        { n: 10, operations: '45', note: 'Maksimal 9 kali swap' },
        { n: 100, operations: '4.950', note: 'Maksimal 99 kali swap' },
        { n: 1000, operations: '499.500', note: 'Maksimal 999 kali swap' },
        { n: 10000, operations: '49.995.000', note: 'Lambat karena perbandingan kuadratik' },
      ],
      describeCurrentRun: (n, comparisons, swaps) =>
        `Array saat ini (n = ${n}): ${comparisons} perbandingan tetap, dengan hanya ${swaps} swap (maks. ${Math.max(0, n - 1)}).`,
    },
  },
};
