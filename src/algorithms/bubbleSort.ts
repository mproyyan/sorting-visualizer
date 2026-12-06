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
  const data = step.inlineData ?? {};

  if (data.n !== null && data.n !== undefined && step.lineKey !== 'signature') {
    annotations[2] = `n = ${data.n}`;
  }
  if (data.i !== null && data.i !== undefined) {
    annotations[4] = `i = ${data.i}`;
  }
  if (
    data.j !== null &&
    data.j !== undefined &&
    data.limit !== null &&
    data.limit !== undefined
  ) {
    annotations[5] = `j = ${data.j}, limit = ${data.limit}`;
  }
  if (step.lineKey === 'compare' && data.compareText) {
    annotations[6] = String(data.compareText);
  }
  if (step.lineKey === 'swap' && data.swapText) {
    annotations[7] = String(data.swapText);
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

function buildVariables(
  n: number | null,
  i: number | null,
  j: number | null,
  limit: number | null,
  leftVal: number | null,
  rightVal: number | null,
  highlight: HighlightTone = 'none',
): WatchVariable[] {
  return [
    { name: 'n', value: n },
    { name: 'i', value: i },
    { name: 'j', value: j },
    { name: 'n - i - 1', value: limit },
    {
      name: 'arr[j]',
      subtitle: j !== null ? `arr[${j}]` : undefined,
      value: leftVal,
      highlight,
    },
    {
      name: 'arr[j+1]',
      subtitle: j !== null ? `arr[${j + 1}]` : undefined,
      value: rightVal,
      highlight,
    },
  ];
}

function buildPairPointers(j: number, tone: HighlightTone): PointerMarker[] {
  return [
    { index: j, label: 'j', tone },
    { index: j + 1, label: 'j+1', tone },
  ];
}

export function generateBubbleSortSteps(values: number[]): SortStep[] {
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
    description: `Enter bubbleSort with ${n} elements`,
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

  for (let i = 0; i < n; i++) {
    const limit = n - i - 1;

    pushStep({
      action: 'outer-loop',
      lineKey: 'outer_loop',
      comparing: null,
      swapping: null,
      accentIndices: [],
      flipRange: null,
      variables: buildVariables(n, i, null, limit, null, null),
      pointers: [],
      expression: `Pass i = ${i}: inner loop runs for j < ${limit}`,
      expressionTone: 'default',
      description: `Pass i = ${i}: compare adjacent pairs up to index ${limit}`,
      inlineData: { n, i, limit },
    });

    for (let j = 0; j < limit; j++) {
      const curLeft = work[j].value;
      const curRight = work[j + 1].value;

      pushStep({
        action: 'inner-loop',
        lineKey: 'inner_loop',
        comparing: null,
        swapping: null,
        accentIndices: [],
        flipRange: null,
        variables: buildVariables(n, i, j, limit, curLeft, curRight),
        pointers: buildPairPointers(j, 'none'),
        expression: `Inspecting pair arr[${j}] (${curLeft}) and arr[${j + 1}] (${curRight})`,
        expressionTone: 'default',
        description: `Select window j = ${j} (${curLeft}) and j+1 = ${j + 1} (${curRight})`,
        inlineData: { n, i, j, limit },
      });

      const shouldSwap = curLeft > curRight;
      comparisonsCount += 1;

      pushStep({
        action: 'compare',
        lineKey: 'compare',
        comparing: [j, j + 1],
        swapping: null,
        accentIndices: [],
        flipRange: null,
        variables: buildVariables(n, i, j, limit, curLeft, curRight, 'compare'),
        pointers: buildPairPointers(j, 'compare'),
        expression: `arr[${j}] > arr[${j + 1}]  ⇒  ${curLeft} > ${curRight}  ⇒  ${shouldSwap ? 'true (swap)' : 'false (keep)'}`,
        expressionTone: shouldSwap ? 'compare' : 'default',
        description: `arr[${j}] (${curLeft}) > arr[${j + 1}] (${curRight}) → ${shouldSwap ? 'true, swap' : 'false, keep order'}`,
        inlineData: {
          n,
          i,
          j,
          limit,
          compareText: `${curLeft} > ${curRight} → ${shouldSwap ? 'true' : 'false'}`,
        },
      });

      if (shouldSwap) {
        const temp = work[j];
        work[j] = work[j + 1];
        work[j + 1] = temp;
        swapsCount += 1;

        pushStep({
          action: 'swap',
          lineKey: 'swap',
          comparing: null,
          swapping: [j, j + 1],
          accentIndices: [],
          flipRange: null,
          variables: buildVariables(n, i, j, limit, work[j].value, work[j + 1].value, 'swap'),
          pointers: buildPairPointers(j, 'swap'),
          expression: `arr[${j}] ↔ arr[${j + 1}]  ⇒  ${curLeft} ↔ ${curRight}`,
          expressionTone: 'swap',
          description: `Swap arr[${j}] and arr[${j + 1}] (${curLeft} ↔ ${curRight})`,
          inlineData: {
            n,
            i,
            j,
            limit,
            swapText: `${curLeft} ↔ ${curRight}`,
          },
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
    accentIndices: [],
    flipRange: null,
    variables: buildVariables(n, n, null, null, null, null),
    pointers: [],
    expression: `Sorted ${n} elements`,
    expressionTone: 'done',
    description: `Array sorted in ${comparisonsCount} comparisons and ${swapsCount} swaps`,
    inlineData: { n, i: n },
  });

  return steps;
}

export const bubbleSortAlgorithm: AlgorithmDefinition = {
  id: 'bubble-sort',
  name: 'Bubble Sort',
  timeComplexity: 'O(n²)',
  spaceComplexity: 'O(1)',
  secondaryStatLabel: 'Swaps',
  generateSteps: generateBubbleSortSteps,
  implementations: {
    go: goImplementation,
  },
  explanation: {
    tagline:
      'Membandingkan elemen bersebelahan dan menukarnya berulang kali hingga nilai terbesar mengapung ke ujung kanan.',
    overview:
      'Bubble Sort bekerja dengan menyisir array dari kiri ke kanan dalam beberapa putaran (pass). Pada setiap langkah, dua elemen yang bersebelahan (arr[j] dan arr[j+1]) dibandingkan — jika elemen kiri lebih besar, posisinya ditukar. Setelah satu pass selesai, elemen terbesar pada area yang belum terurut dipastikan sudah berada di posisi akhirnya di sebelah kanan.',
    howItWorks: [
      {
        title: 'Tentukan batas pass (loop i)',
        detail:
          'Loop luar i berjalan dari 0 hingga n - 1. Setiap pass ke-i menandakan ada i elemen di ujung kanan yang sudah terurut permanen.',
      },
      {
        title: 'Bandingkan pasangan bersebelahan (loop j)',
        detail:
          'Loop dalam j bergerak dari 0 sampai n - i - 2 untuk memeriksa pasangan arr[j] dan arr[j+1] yang belum terkunci.',
      },
      {
        title: 'Tukar posisi jika tidak berurutan',
        detail:
          'Jika arr[j] > arr[j+1], kedua nilai ditukar sehingga elemen yang lebih besar terdorong selangkah ke kanan.',
      },
      {
        title: 'Kunci elemen terbesar & ulangi',
        detail:
          'Setelah loop dalam selesai, indeks n - 1 - i terkunci sebagai posisi akhir (sorted). Proses berlanjut hingga seluruh array terurut.',
      },
    ],
    complexity: {
      best: 'O(n²)',
      average: 'O(n²)',
      worst: 'O(n²)',
      space: 'O(1)',
      stable: true,
      inPlace: true,
    },
    notes: [
      'Cocok untuk mempelajari mekanisme dasar perbandingan, pertukaran (swap), dan nested loop.',
      'Bersifat in-place (hanya butuh memori tambahan O(1)) dan stable (urutan relatif elemen bernilai sama tetap terjaga).',
      'Pada implementasi dasar tanpa flag early-exit, array yang sudah terurut tetap diperiksa penuh (best-case O(n²)). Dengan tambahan flag swapped, best-case dapat ditekan menjadi O(n).',
    ],
    bigO: {
      summary:
        'Notasi Big O menggambarkan bagaimana jumlah operasi (waktu) dan memori tambahan (ruang) tumbuh saat ukuran array n membesar.',
      timeFormula: '(n - 1) + (n - 2) + ... + 1 = n(n - 1) / 2  →  O(n²)',
      timeDerivation:
        'Pada pass pertama terjadi n - 1 perbandingan, pass kedua n - 2, dan seterusnya hingga 1. Totalnya n(n - 1) / 2 = (n² - n) / 2. Dalam Big O, faktor konstanta (1/2) dan suku berderajat lebih rendah (-n) diabaikan karena saat n besar suku n² yang mendominasi.',
      cases: [
        {
          label: 'Best',
          notation: 'O(n²)',
          condition: 'Array sudah terurut (mis. [1, 2, 3, 4, 5])',
          explanation:
            'Pada kode Go standar tanpa flag early-exit, kedua loop tetap berjalan penuh sehingga terjadi n(n - 1) / 2 perbandingan dan 0 swap. Jika ditambah flag swapped untuk berhenti saat 1 pass tanpa swap, best-case membaik menjadi O(n).',
        },
        {
          label: 'Average',
          notation: 'O(n²)',
          condition: 'Urutan elemen acak',
          explanation:
            'Perbandingan selalu tetap n(n - 1) / 2, sementara jumlah swap rata-rata sekitar setengahnya (~n(n - 1) / 4). Pertumbuhan operasi tetap kuadratik.',
        },
        {
          label: 'Worst',
          notation: 'O(n²)',
          condition: 'Array terurut terbalik (mis. [5, 4, 3, 2, 1])',
          explanation:
            'Setiap perbandingan arr[j] > arr[j+1] selalu bernilai true, sehingga baik perbandingan maupun swap mencapai batas maksimum n(n - 1) / 2.',
        },
      ],
      spaceExplanation:
        'Bubble Sort bekerja secara in-place: elemen ditukar langsung di dalam slice arr tanpa membuat array baru. Memori tambahan hanya berupa beberapa variabel skalar tetap (n, i, j) sehingga kebutuhan ruang selalu konstan O(1) berapapun besarnya n.',
      growthLabel:
        'Skala pertumbuhan O(n²) — saat ukuran input naik 10×, jumlah perbandingan naik sekitar 100×.',
      growthPoints: [
        { n: 10, operations: '45', note: 'Sangat cepat, masih ideal untuk demo' },
        { n: 100, operations: '4.950', note: 'Naik ~110× dari n = 10' },
        { n: 1000, operations: '499.500', note: 'Mulai terasa lambat dibanding O(n log n)' },
        { n: 10000, operations: '49.995.000', note: 'Tidak praktis untuk data skala besar' },
      ],
      describeCurrentRun: (n, comparisons, swaps) =>
        `Array saat ini (n = ${n}): ${n} × ${Math.max(0, n - 1)} / 2 = ${comparisons} perbandingan dan ${swaps} swap.`,
    },
  },
};
