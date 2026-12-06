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
  'func insertionSort(arr []int) {',
  '    n := len(arr)',
  '',
  '    for i := 1; i < n; i++ {',
  '        key := arr[i]',
  '        j := i - 1',
  '        for j >= 0 && arr[j] > key {',
  '            arr[j+1] = arr[j]',
  '            j--',
  '        }',
  '        arr[j+1] = key',
  '    }',
  '}',
];

const GO_LINE_MAP: Record<string, number> = {
  signature: 1,
  init_n: 2,
  outer_loop: 4,
  pick_key: 5,
  init_j: 6,
  compare: 7,
  shift: 8,
  dec_j: 9,
  insert_key: 11,
  done: 13,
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
  if (data.key !== null && data.key !== undefined) {
    annotations[5] = `key = ${data.key}`;
  }
  if (data.j !== null && data.j !== undefined) {
    annotations[6] = `j = ${data.j}`;
  }
  if (step.lineKey === 'compare' && data.compareText) {
    annotations[7] = String(data.compareText);
  }
  if (step.lineKey === 'shift' && data.shiftText) {
    annotations[8] = String(data.shiftText);
  }
  if (step.lineKey === 'dec_j' && data.j !== undefined) {
    annotations[9] = `j = ${data.j}`;
  }
  if (step.lineKey === 'insert_key' && data.insertText) {
    annotations[11] = String(data.insertText);
  }
  if (step.lineKey === 'done') {
    annotations[13] = 'sorted';
  }

  return annotations;
}

const goImplementation: CodeImplementation = {
  language: 'go',
  filename: 'insertion_sort.go',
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
  key: number | null,
  j: number | null,
  arrJ: number | null,
  arrJPlus1: number | null,
  keyHighlight: HighlightTone = 'none',
  jHighlight: HighlightTone = 'none',
  jPlus1Highlight: HighlightTone = 'none',
): WatchVariable[] {
  return [
    { name: 'n', value: n },
    { name: 'i', value: i },
    { name: 'key', value: key, highlight: keyHighlight },
    { name: 'j', value: j },
    {
      name: 'arr[j]',
      subtitle: j !== null && j >= 0 ? `arr[${j}]` : undefined,
      value: arrJ,
      highlight: jHighlight,
    },
    {
      name: 'arr[j+1]',
      subtitle: j !== null ? `arr[${j + 1}]` : undefined,
      value: arrJPlus1,
      highlight: jPlus1Highlight,
    },
  ];
}

function buildPointers(
  i: number | null,
  j: number | null,
  showJNext: boolean,
  jTone: HighlightTone = 'none',
  jNextTone: HighlightTone = 'none',
): PointerMarker[] {
  const markers: PointerMarker[] = [];
  if (i !== null) {
    markers.push({ index: i, label: 'i', tone: 'none' });
  }
  if (j !== null && j >= 0) {
    markers.push({ index: j, label: 'j', tone: jTone });
  }
  if (showJNext && j !== null) {
    markers.push({ index: j + 1, label: 'j+1', tone: jNextTone });
  }
  return markers;
}

export function generateInsertionSortSteps(values: number[]): SortStep[] {
  const work: ArrayElement[] = values.map((value, idx) => ({ id: idx, value }));
  const n = work.length;
  let nextId = n;
  const sortedSet = new Set<number>();
  const steps: SortStep[] = [];
  let comparisonsCount = 0;
  let shiftsCount = 0;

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
      swapsCount: shiftsCount,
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
    description: `Enter insertionSort with ${n} elements`,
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

  if (n > 0) {
    sortedSet.add(0);
  }

  for (let i = 1; i < n; i++) {
    pushStep({
      action: 'outer-loop',
      lineKey: 'outer_loop',
      comparing: null,
      swapping: null,
      accentIndices: [],
      flipRange: null,
      variables: buildVariables(n, i, null, null, null, null),
      pointers: buildPointers(i, null, false),
      expression: `Pass i = ${i}: insert arr[${i}] into sorted prefix [0..${i - 1}]`,
      expressionTone: 'default',
      description: `Pass i = ${i}: pick element at index ${i}`,
      inlineData: { n, i },
    });

    const key = work[i].value;

    pushStep({
      action: 'select',
      lineKey: 'pick_key',
      comparing: null,
      swapping: null,
      accentIndices: [i],
      flipRange: null,
      variables: buildVariables(n, i, key, null, null, null, 'accent'),
      pointers: buildPointers(i, null, false),
      expression: `key := arr[${i}]  ⇒  ${key}`,
      expressionTone: 'accent',
      description: `Save key = ${key} from arr[${i}]`,
      inlineData: { n, i, key },
    });

    let j = i - 1;

    pushStep({
      action: 'init',
      lineKey: 'init_j',
      comparing: null,
      swapping: null,
      accentIndices: [i],
      flipRange: null,
      variables: buildVariables(
        n,
        i,
        key,
        j,
        work[j].value,
        work[j + 1].value,
        'accent',
      ),
      pointers: buildPointers(i, j, false),
      expression: `j := ${i} - 1  ⇒  ${j}`,
      expressionTone: 'default',
      description: `Start scanning left from j = ${j}`,
      inlineData: { n, i, key, j },
    });

    while (j >= 0) {
      const leftVal = work[j].value;
      const shouldShift = leftVal > key;
      comparisonsCount += 1;

      pushStep({
        action: 'compare',
        lineKey: 'compare',
        comparing: [j, j + 1],
        swapping: null,
        accentIndices: [],
        flipRange: null,
        variables: buildVariables(
          n,
          i,
          key,
          j,
          leftVal,
          work[j + 1].value,
          'compare',
          'compare',
        ),
        pointers: buildPointers(i, j, true, 'compare', 'compare'),
        expression: `arr[${j}] > key  ⇒  ${leftVal} > ${key}  ⇒  ${shouldShift ? 'true (shift right)' : 'false (stop)'}`,
        expressionTone: shouldShift ? 'compare' : 'default',
        description: `arr[${j}] (${leftVal}) > key (${key}) → ${shouldShift ? 'true, shift right' : 'false, found insertion slot'}`,
        inlineData: {
          n,
          i,
          key,
          j,
          compareText: `${leftVal} > ${key} → ${shouldShift ? 'true' : 'false'}`,
        },
      });

      if (!shouldShift) {
        break;
      }

      const shifted = work[j];
      work[j + 1] = shifted;
      work[j] = { id: nextId++, value: shifted.value };
      shiftsCount += 1;

      pushStep({
        action: 'write',
        lineKey: 'shift',
        comparing: null,
        swapping: [j + 1],
        accentIndices: [],
        flipRange: null,
        variables: buildVariables(
          n,
          i,
          key,
          j,
          work[j].value,
          work[j + 1].value,
          'none',
          'none',
          'swap',
        ),
        pointers: buildPointers(i, j, true, 'none', 'swap'),
        expression: `arr[${j + 1}] = arr[${j}]  ⇒  ${shifted.value} shifted to index ${j + 1}`,
        expressionTone: 'swap',
        description: `Shift ${shifted.value} from arr[${j}] to arr[${j + 1}]`,
        inlineData: {
          n,
          i,
          key,
          j,
          shiftText: `arr[${j + 1}] ← ${shifted.value}`,
        },
      });

      j -= 1;

      pushStep({
        action: 'inner-loop',
        lineKey: 'dec_j',
        comparing: null,
        swapping: null,
        accentIndices: [],
        flipRange: null,
        variables: buildVariables(
          n,
          i,
          key,
          j,
          j >= 0 ? work[j].value : null,
          work[j + 1].value,
          'accent',
        ),
        pointers: buildPointers(i, j, false),
        expression: `j--  ⇒  j = ${j}`,
        expressionTone: 'default',
        description: `Decrement j to ${j}`,
        inlineData: { n, i, key, j },
      });
    }

    if (j < 0) {
      pushStep({
        action: 'compare',
        lineKey: 'compare',
        comparing: null,
        swapping: null,
        accentIndices: [],
        flipRange: null,
        variables: buildVariables(n, i, key, j, null, work[0].value, 'accent'),
        pointers: buildPointers(i, j, true),
        expression: `j >= 0  ⇒  ${j} >= 0  ⇒  false (reached start)`,
        expressionTone: 'default',
        description: `j = ${j} < 0, exit inner loop and insert key at index 0`,
        inlineData: {
          n,
          i,
          key,
          j,
          compareText: `${j} >= 0 → false`,
        },
      });
    }

    work[j + 1] = { id: nextId++, value: key };
    for (let k = 0; k <= i; k++) {
      sortedSet.add(k);
    }

    pushStep({
      action: 'write',
      lineKey: 'insert_key',
      comparing: null,
      swapping: [j + 1],
      accentIndices: [],
      flipRange: null,
      variables: buildVariables(
        n,
        i,
        key,
        j,
        j >= 0 ? work[j].value : null,
        work[j + 1].value,
        'swap',
        'none',
        'swap',
      ),
      pointers: buildPointers(i, j, true, 'none', 'swap'),
      expression: `arr[${j + 1}] = key  ⇒  insert ${key} at index ${j + 1}`,
      expressionTone: 'swap',
      description: `Insert key (${key}) into arr[${j + 1}]`,
      inlineData: {
        n,
        i,
        key,
        j,
        insertText: `arr[${j + 1}] ← ${key}`,
      },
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
    variables: buildVariables(n, n, null, null, null, null),
    pointers: [],
    expression: `Sorted ${n} elements`,
    expressionTone: 'done',
    description: `Array sorted in ${comparisonsCount} comparisons and ${shiftsCount} shifts`,
    inlineData: { n },
  });

  return steps;
}

export const insertionSortAlgorithm: AlgorithmDefinition = {
  id: 'insertion-sort',
  name: 'Insertion Sort',
  timeComplexity: 'O(n²)',
  spaceComplexity: 'O(1)',
  secondaryStatLabel: 'Shifts',
  generateSteps: generateInsertionSortSteps,
  implementations: {
    go: goImplementation,
  },
  explanation: {
    tagline:
      'Mengambil satu elemen (key) dan menyisipkannya ke posisi yang tepat pada bagian kiri yang sudah terurut.',
    overview:
      'Insertion Sort bekerja seperti mengurutkan kartu remi di tangan. Elemen pertama dianggap sudah terurut, lalu tiap elemen berikutnya (key) diambil dan dibandingkan mundur ke kiri. Elemen-elemen yang lebih besar dari key digeser ke kanan satu langkah untuk membuka ruang, lalu key disisipkan ke slot yang pas.',
    howItWorks: [
      {
        title: 'Ambil elemen key (loop i)',
        detail:
          'Loop i mulai dari 1 hingga n - 1. Nilai arr[i] disimpan ke variabel key, dan indeks j dimulai dari i - 1.',
      },
      {
        title: 'Bandingkan mundur ke kiri',
        detail:
          'Selama j >= 0 dan arr[j] > key, posisi yang tepat untuk key belum ditemukan sehingga pemeriksaan terus mundur.',
      },
      {
        title: 'Geser elemen lebih besar ke kanan',
        detail:
          'Alih-alih melakukan swap penuh berulang kali, arr[j] langsung disalin ke arr[j+1] dan j dikurangi 1.',
      },
      {
        title: 'Sisipkan key ke posisi akhir',
        detail:
          'Begitu menemukan elemen <= key (atau j mencapai -1), nilai key disisipkan ke arr[j+1]. Prefix 0..i kini terurut.',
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
      'Sangat efisien pada array berukuran kecil atau data yang hampir terurut (adaptive).',
      'Menggunakan operasi pergeseran (shift) alih-alih swap 3 langkah, sehingga konstanta waktunya kecil.',
      'Sering dipakai sebagai algoritma dasar untuk sub-array kecil di dalam algoritma hibrida seperti Timsort dan Introsort.',
    ],
    bigO: {
      summary:
        'Insertion Sort sangat sensitif terhadap urutan awal data: bisa berjalan linear O(n) jika data sudah rapi, namun kuadratik O(n²) jika terbalik.',
      timeFormula: 'Best: n - 1  →  O(n)  |  Worst: 1 + 2 + ... + (n - 1) = n(n - 1) / 2  →  O(n²)',
      timeDerivation:
        'Pada kondisi terburuk, setiap elemen ke-i harus dibandingkan dengan semua i elemen sebelumnya lalu digeser ke awal, menghasilkan 1 + 2 + ... + (n - 1) = n(n - 1) / 2 operasi. Sebaliknya pada data yang sudah terurut, kondisi arr[j] > key langsung bernilai false di pemeriksaan pertama sehingga totalnya hanya n - 1 perbandingan.',
      cases: [
        {
          label: 'Best',
          notation: 'O(n)',
          condition: 'Array sudah terurut menaik',
          explanation:
            'Setiap iterasi i hanya membandingkan arr[i-1] > key sekali (false) dan tidak melakukan shift sama sekali. Total perbandingan hanya n - 1.',
        },
        {
          label: 'Average',
          notation: 'O(n²)',
          condition: 'Urutan elemen acak',
          explanation:
            'Secara rata-rata setiap elemen disisipkan di tengah prefix yang sudah terurut, sehingga butuh sekitar n(n - 1) / 4 perbandingan dan pergeseran.',
        },
        {
          label: 'Worst',
          notation: 'O(n²)',
          condition: 'Array terurut menurun (terbalik)',
          explanation:
            'Setiap key adalah nilai terkecil sejauh ini sehingga seluruh prefix 0..i-1 harus digeser ke kanan. Perbandingan dan shift sama-sama n(n - 1) / 2.',
        },
      ],
      spaceExplanation:
        'Pengurutan berlangsung langsung di dalam slice arr dengan hanya menyimpan satu nilai sementara key dan variabel indeks i, j — sehingga kebutuhan ruang ekstra tetap konstan O(1).',
      growthLabel:
        'Pada kasus rata-rata dan terburuk tumbuh kuadratik O(n²), namun pada data hampir terurut mendekati linear O(n).',
      growthPoints: [
        { n: 10, operations: '9 – 45', note: 'Sangat cepat untuk input kecil' },
        { n: 100, operations: '99 – 4.950', note: 'Jauh lebih cepat jika hampir terurut' },
        { n: 1000, operations: '999 – 499.500', note: 'Tergantung tingkat keteracakan data' },
        { n: 10000, operations: '9.999 – 49.995.000', note: 'Lambat jika data acak penuh' },
      ],
      describeCurrentRun: (n, comparisons, shifts) =>
        `Array saat ini (n = ${n}): ${comparisons} perbandingan dan ${shifts} shift (rentang teoretis ${Math.max(0, n - 1)} s/d ${(n * Math.max(0, n - 1)) / 2}).`,
    },
  },
};
