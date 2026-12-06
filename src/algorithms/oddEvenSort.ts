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
  'func oddEvenSort(arr []int) {',
  '    n := len(arr)',
  '    sorted := false',
  '',
  '    for !sorted {',
  '        sorted = true',
  '        for i := 1; i < n-1; i += 2 {',
  '            if arr[i] > arr[i+1] {',
  '                arr[i], arr[i+1] = arr[i+1], arr[i]',
  '                sorted = false',
  '            }',
  '        }',
  '        for i := 0; i < n-1; i += 2 {',
  '            if arr[i] > arr[i+1] {',
  '                arr[i], arr[i+1] = arr[i+1], arr[i]',
  '                sorted = false',
  '            }',
  '        }',
  '    }',
  '}',
];

const GO_LINE_MAP: Record<string, number> = {
  signature: 1,
  init_n: 2,
  init_sorted: 3,
  outer_loop: 5,
  reset_sorted: 6,
  odd_loop: 7,
  odd_compare: 8,
  odd_swap: 9,
  even_loop: 13,
  even_compare: 14,
  even_swap: 15,
  done: 20,
};

function getGoInlineAnnotations(step: SortStep): Record<number, string> {
  const annotations: Record<number, string> = {};
  const data = step.inlineData ?? {};

  if (data.n !== null && data.n !== undefined && step.lineKey !== 'signature') {
    annotations[2] = `n = ${data.n}`;
  }
  if (data.sorted !== null && data.sorted !== undefined) {
    annotations[5] = `!sorted = ${!data.sorted}`;
  }
  if (step.lineKey === 'reset_sorted') {
    annotations[6] = 'sorted = true';
  }
  if (step.lineKey === 'odd_loop' && data.i !== undefined) {
    annotations[7] = `i = ${data.i}`;
  }
  if (step.lineKey === 'odd_compare' && data.compareText) {
    annotations[8] = String(data.compareText);
  }
  if (step.lineKey === 'odd_swap' && data.swapText) {
    annotations[9] = `${data.swapText}, sorted = false`;
  }
  if (step.lineKey === 'even_loop' && data.i !== undefined) {
    annotations[13] = `i = ${data.i}`;
  }
  if (step.lineKey === 'even_compare' && data.compareText) {
    annotations[14] = String(data.compareText);
  }
  if (step.lineKey === 'even_swap' && data.swapText) {
    annotations[15] = `${data.swapText}, sorted = false`;
  }
  if (step.lineKey === 'done') {
    annotations[20] = 'sorted';
  }

  return annotations;
}

const goImplementation: CodeImplementation = {
  language: 'go',
  filename: 'odd_even_sort.go',
  lines: GO_SOURCE_LINES,
  lineMap: GO_LINE_MAP,
  getInlineAnnotations: getGoInlineAnnotations,
};

function cloneArray(items: ArrayElement[]): ArrayElement[] {
  return items.map((item) => ({ ...item }));
}

function buildVariables(
  n: number | null,
  phase: 'odd' | 'even' | null,
  i: number | null,
  sorted: boolean | null,
  leftVal: number | null,
  rightVal: number | null,
  highlight: HighlightTone = 'none',
): WatchVariable[] {
  return [
    { name: 'n', value: n },
    { name: 'phase', value: phase },
    { name: 'i', value: i },
    { name: 'sorted', value: sorted },
    {
      name: 'arr[i]',
      subtitle: i !== null ? `arr[${i}]` : undefined,
      value: leftVal,
      highlight,
    },
    {
      name: 'arr[i+1]',
      subtitle: i !== null ? `arr[${i + 1}]` : undefined,
      value: rightVal,
      highlight,
    },
  ];
}

function buildPairPointers(i: number, tone: HighlightTone = 'none'): PointerMarker[] {
  return [
    { index: i, label: 'i', tone },
    { index: i + 1, label: 'i+1', tone },
  ];
}

export function generateOddEvenSortSteps(values: number[]): SortStep[] {
  const work: ArrayElement[] = values.map((value, idx) => ({ id: idx, value }));
  const n = work.length;
  const steps: SortStep[] = [];
  let comparisonsCount = 0;
  let swapsCount = 0;

  const pushStep = (
    partial: Omit<
      SortStep,
      'stepNumber' | 'array' | 'comparisonsCount' | 'swapsCount'
    >,
  ) => {
    steps.push({
      ...partial,
      stepNumber: steps.length + 1,
      array: cloneArray(work),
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
    sortedIndices: [],
    variables: buildVariables(null, null, null, null, null, null),
    pointers: [],
    expression: 'Waiting for step execution',
    expressionTone: 'default',
    description: `Enter oddEvenSort with ${n} elements`,
    inlineData: {},
  });

  pushStep({
    action: 'init',
    lineKey: 'init_n',
    comparing: null,
    swapping: null,
    accentIndices: [],
    flipRange: null,
    sortedIndices: [],
    variables: buildVariables(n, null, null, null, null, null),
    pointers: [],
    expression: `n := len(arr)  ⇒  ${n}`,
    expressionTone: 'default',
    description: `Initialize array length n = ${n}`,
    inlineData: { n },
  });

  let sorted = n <= 1 ? true : false;

  pushStep({
    action: 'init',
    lineKey: 'init_sorted',
    comparing: null,
    swapping: null,
    accentIndices: [],
    flipRange: null,
    sortedIndices: [],
    variables: buildVariables(n, null, null, false, null, null),
    pointers: [],
    expression: 'sorted := false',
    expressionTone: 'default',
    description: 'Initialize sorted = false',
    inlineData: { n, sorted: false },
  });

  let sortedFlag = false;
  if (n <= 1) {
    sortedFlag = false;
  }

  while (!sortedFlag) {
    pushStep({
      action: 'outer-loop',
      lineKey: 'outer_loop',
      comparing: null,
      swapping: null,
      accentIndices: [],
      flipRange: null,
      sortedIndices: [],
      variables: buildVariables(n, null, null, sortedFlag, null, null),
      pointers: [],
      expression: `!sorted  ⇒  !${sortedFlag}  ⇒  true`,
      expressionTone: 'default',
      description: 'Start odd-even sweep cycle',
      inlineData: { n, sorted: sortedFlag },
    });

    sortedFlag = true;

    pushStep({
      action: 'init',
      lineKey: 'reset_sorted',
      comparing: null,
      swapping: null,
      accentIndices: [],
      flipRange: null,
      sortedIndices: [],
      variables: buildVariables(n, null, null, sortedFlag, null, null),
      pointers: [],
      expression: 'sorted = true (assume sorted unless a swap happens)',
      expressionTone: 'default',
      description: 'Assume sorted = true before odd & even phases',
      inlineData: { n, sorted: sortedFlag },
    });

    for (let i = 1; i < n - 1; i += 2) {
      const valA = work[i].value;
      const valB = work[i + 1].value;

      pushStep({
        action: 'inner-loop',
        lineKey: 'odd_loop',
        comparing: null,
        swapping: null,
        accentIndices: [],
        flipRange: null,
        sortedIndices: [],
        variables: buildVariables(n, 'odd', i, sortedFlag, valA, valB),
        pointers: buildPairPointers(i),
        expression: `Odd phase: i = ${i} (pair [${i}, ${i + 1}])`,
        expressionTone: 'default',
        description: `Odd phase: inspect pair arr[${i}] (${valA}) and arr[${i + 1}] (${valB})`,
        inlineData: { n, i, sorted: sortedFlag },
      });

      const shouldSwap = valA > valB;
      comparisonsCount += 1;

      pushStep({
        action: 'compare',
        lineKey: 'odd_compare',
        comparing: [i, i + 1],
        swapping: null,
        accentIndices: [],
        flipRange: null,
        sortedIndices: [],
        variables: buildVariables(n, 'odd', i, sortedFlag, valA, valB, 'compare'),
        pointers: buildPairPointers(i, 'compare'),
        expression: `arr[${i}] > arr[${i + 1}]  ⇒  ${valA} > ${valB}  ⇒  ${shouldSwap ? 'true (swap)' : 'false'}`,
        expressionTone: shouldSwap ? 'compare' : 'default',
        description: `Odd phase: arr[${i}] (${valA}) > arr[${i + 1}] (${valB}) → ${shouldSwap ? 'true, swap' : 'false, keep'}`,
        inlineData: {
          n,
          i,
          sorted: sortedFlag,
          compareText: `${valA} > ${valB} → ${shouldSwap ? 'true' : 'false'}`,
        },
      });

      if (shouldSwap) {
        const temp = work[i];
        work[i] = work[i + 1];
        work[i + 1] = temp;
        sortedFlag = false;
        swapsCount += 1;

        pushStep({
          action: 'swap',
          lineKey: 'odd_swap',
          comparing: null,
          swapping: [i, i + 1],
          accentIndices: [],
          flipRange: null,
          sortedIndices: [],
          variables: buildVariables(
            n,
            'odd',
            i,
            sortedFlag,
            work[i].value,
            work[i + 1].value,
            'swap',
          ),
          pointers: buildPairPointers(i, 'swap'),
          expression: `arr[${i}] ↔ arr[${i + 1}]  ⇒  ${valA} ↔ ${valB} (sorted = false)`,
          expressionTone: 'swap',
          description: `Odd phase: swap arr[${i}] and arr[${i + 1}] (${valA} ↔ ${valB})`,
          inlineData: {
            n,
            i,
            sorted: sortedFlag,
            swapText: `${valA} ↔ ${valB}`,
          },
        });
      }
    }

    for (let i = 0; i < n - 1; i += 2) {
      const valA = work[i].value;
      const valB = work[i + 1].value;

      pushStep({
        action: 'inner-loop',
        lineKey: 'even_loop',
        comparing: null,
        swapping: null,
        accentIndices: [],
        flipRange: null,
        sortedIndices: [],
        variables: buildVariables(n, 'even', i, sortedFlag, valA, valB),
        pointers: buildPairPointers(i),
        expression: `Even phase: i = ${i} (pair [${i}, ${i + 1}])`,
        expressionTone: 'default',
        description: `Even phase: inspect pair arr[${i}] (${valA}) and arr[${i + 1}] (${valB})`,
        inlineData: { n, i, sorted: sortedFlag },
      });

      const shouldSwap = valA > valB;
      comparisonsCount += 1;

      pushStep({
        action: 'compare',
        lineKey: 'even_compare',
        comparing: [i, i + 1],
        swapping: null,
        accentIndices: [],
        flipRange: null,
        sortedIndices: [],
        variables: buildVariables(n, 'even', i, sortedFlag, valA, valB, 'compare'),
        pointers: buildPairPointers(i, 'compare'),
        expression: `arr[${i}] > arr[${i + 1}]  ⇒  ${valA} > ${valB}  ⇒  ${shouldSwap ? 'true (swap)' : 'false'}`,
        expressionTone: shouldSwap ? 'compare' : 'default',
        description: `Even phase: arr[${i}] (${valA}) > arr[${i + 1}] (${valB}) → ${shouldSwap ? 'true, swap' : 'false, keep'}`,
        inlineData: {
          n,
          i,
          sorted: sortedFlag,
          compareText: `${valA} > ${valB} → ${shouldSwap ? 'true' : 'false'}`,
        },
      });

      if (shouldSwap) {
        const temp = work[i];
        work[i] = work[i + 1];
        work[i + 1] = temp;
        sortedFlag = false;
        swapsCount += 1;

        pushStep({
          action: 'swap',
          lineKey: 'even_swap',
          comparing: null,
          swapping: [i, i + 1],
          accentIndices: [],
          flipRange: null,
          sortedIndices: [],
          variables: buildVariables(
            n,
            'even',
            i,
            sortedFlag,
            work[i].value,
            work[i + 1].value,
            'swap',
          ),
          pointers: buildPairPointers(i, 'swap'),
          expression: `arr[${i}] ↔ arr[${i + 1}]  ⇒  ${valA} ↔ ${valB} (sorted = false)`,
          expressionTone: 'swap',
          description: `Even phase: swap arr[${i}] and arr[${i + 1}] (${valA} ↔ ${valB})`,
          inlineData: {
            n,
            i,
            sorted: sortedFlag,
            swapText: `${valA} ↔ ${valB}`,
          },
        });
      }
    }

    if (n <= 1) {
      sortedFlag = true;
    }
  }

  sorted = sortedFlag;

  pushStep({
    action: 'done',
    lineKey: 'done',
    comparing: null,
    swapping: null,
    accentIndices: [],
    flipRange: null,
    sortedIndices: Array.from({ length: n }, (_, idx) => idx),
    variables: buildVariables(n, null, null, sorted, null, null),
    pointers: [],
    expression: `Sorted ${n} elements`,
    expressionTone: 'done',
    description: `Array sorted in ${comparisonsCount} comparisons and ${swapsCount} swaps`,
    inlineData: { n, sorted },
  });

  return steps;
}

export const oddEvenSortAlgorithm: AlgorithmDefinition = {
  id: 'odd-even-sort',
  name: 'Odd-Even Sort',
  timeComplexity: 'O(n²)',
  spaceComplexity: 'O(1)',
  secondaryStatLabel: 'Swaps',
  generateSteps: generateOddEvenSortSteps,
  implementations: {
    go: goImplementation,
  },
  explanation: {
    tagline:
      'Membandingkan pasangan bersebelahan secara bergantian pada fase indeks ganjil (1, 3, ...) dan fase indeks genap (0, 2, ...).',
    overview:
      'Odd-Even Sort (atau Brick Sort) memecah perbandingan Bubble Sort menjadi dua fase terpisah dalam satu siklus: fase ganjil membandingkan pasangan (1,2), (3,4), ... dan fase genap membandingkan pasangan (0,1), (2,3), .... Karena setiap pasangan dalam satu fase saling terpisah dan tidak tumpang tindih, semua perbandingan di satu fase sebenarnya dapat dijalankan secara paralel.',
    howItWorks: [
      {
        title: 'Inisialisasi flag sorted = false',
        detail:
          'Siklus terus berulang selama !sorted. Di awal setiap siklus, sorted diset ke true.',
      },
      {
        title: 'Fase ganjil (i = 1, 3, 5, ...)',
        detail:
          'Memeriksa pasangan (arr[1], arr[2]), (arr[3], arr[4]), dan seterusnya dengan lompatan i += 2. Jika ada swap, sorted menjadi false.',
      },
      {
        title: 'Fase genap (i = 0, 2, 4, ...)',
        detail:
          'Memeriksa pasangan (arr[0], arr[1]), (arr[2], arr[3]), dan seterusnya. Jika ada swap, sorted kembali menjadi false.',
      },
      {
        title: 'Berhenti jika satu siklus penuh tanpa swap',
        detail:
          'Jika fase ganjil maupun genap selesai tanpa satupun pertukaran, sorted tetap true dan array sudah terurut.',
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
      'Dirancang untuk arsitektur komputasi paralel: seluruh pasangan di fase yang sama bisa diproses bersamaan tanpa race condition.',
      'Pola perbandingannya menyerupai susunan batu bata (brick pattern) di setiap dua fase berurutan.',
      'Seperti Shaker Sort, flag sorted membuat best-case menjadi O(n) ketika array sudah terurut.',
    ],
    bigO: {
      summary:
        'Pada eksekusi sekuensial (1 prosesor), jumlah perbandingan Odd-Even Sort tumbuh kuadratik O(n²), dengan best-case O(n) saat data sudah terurut.',
      timeFormula: 'Best: n - 1  →  O(n)  |  Worst: ~n siklus × (n / 2) pasangan  →  O(n²)',
      timeDerivation:
        'Setiap siklus melakukan maksimal n - 1 perbandingan (gabungan fase ganjil dan genap). Dalam skenario terburuk, butuh hingga n fase (atau ~n/2 siklus penuh) untuk menggeser elemen dari ujung ke ujung, menghasilkan O(n²) operasi secara sekuensial.',
      cases: [
        {
          label: 'Best',
          notation: 'O(n)',
          condition: 'Array sudah terurut menaik',
          explanation:
            'Cukup 1 siklus (fase ganjil + fase genap) dengan total n - 1 perbandingan dan 0 swap, sehingga sorted tetap true.',
        },
        {
          label: 'Average',
          notation: 'O(n²)',
          condition: 'Urutan elemen acak',
          explanation:
            'Membutuhkan sekitar O(n) siklus dengan O(n) perbandingan per siklus, sehingga totalnya O(n²).',
        },
        {
          label: 'Worst',
          notation: 'O(n²)',
          condition: 'Array terurut menurun (terbalik)',
          explanation:
            'Elemen terjauh harus berpindah satu langkah tiap fase ganjil/genap hingga ke ujung berlawanan, membutuhkan O(n²) perbandingan dan swap.',
        },
      ],
      spaceExplanation:
        'Seluruh pertukaran terjadi langsung di slice arr dengan variabel tetap n, i, dan sorted, sehingga kompleksitas ruang konstan O(1).',
      growthLabel:
        'Tumbuh kuadratik O(n²) secara sekuensial (dapat turun menjadi O(n) waktu paralel dengan O(n) prosesor).',
      growthPoints: [
        { n: 10, operations: '9 – 45', note: '1 siklus jika sudah terurut' },
        { n: 100, operations: '99 – 4.950', note: 'Setara Bubble Sort secara sekuensial' },
        { n: 1000, operations: '999 – 499.500', note: 'Unggul hanya jika diparalelkan' },
        { n: 10000, operations: '9.999 – 49.995.000', note: 'Lambat pada eksekusi single-thread' },
      ],
      describeCurrentRun: (n, comparisons, swaps) =>
        `Array saat ini (n = ${n}): selesai dalam ${comparisons} perbandingan dan ${swaps} swap antar fase ganjil & genap.`,
    },
  },
};
