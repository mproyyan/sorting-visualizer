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
  'func gnomeSort(arr []int) {',
  '    n := len(arr)',
  '    pos := 0',
  '',
  '    for pos < n {',
  '        if pos == 0 || arr[pos] >= arr[pos-1] {',
  '            pos++',
  '        } else {',
  '            arr[pos], arr[pos-1] = arr[pos-1], arr[pos]',
  '            pos--',
  '        }',
  '    }',
  '}',
];

const GO_LINE_MAP: Record<string, number> = {
  signature: 1,
  init_n: 2,
  init_pos: 3,
  loop: 5,
  compare: 6,
  step_forward: 7,
  swap: 9,
  step_back: 10,
  done: 13,
};

function getGoInlineAnnotations(step: SortStep): Record<number, string> {
  const annotations: Record<number, string> = {};
  const data = step.inlineData ?? {};

  if (data.n !== null && data.n !== undefined && step.lineKey !== 'signature') {
    annotations[2] = `n = ${data.n}`;
  }
  if (data.pos !== null && data.pos !== undefined) {
    annotations[3] = `pos = ${data.pos}`;
    annotations[5] = `pos = ${data.pos}`;
  }
  if (step.lineKey === 'compare' && data.compareText) {
    annotations[6] = String(data.compareText);
  }
  if (step.lineKey === 'step_forward' && data.pos !== undefined) {
    annotations[7] = `pos → ${data.pos}`;
  }
  if (step.lineKey === 'swap' && data.swapText) {
    annotations[9] = String(data.swapText);
  }
  if (step.lineKey === 'step_back' && data.pos !== undefined) {
    annotations[10] = `pos ← ${data.pos}`;
  }
  if (step.lineKey === 'done') {
    annotations[13] = 'sorted';
  }

  return annotations;
}

const goImplementation: CodeImplementation = {
  language: 'go',
  filename: 'gnome_sort.go',
  lines: GO_SOURCE_LINES,
  lineMap: GO_LINE_MAP,
  getInlineAnnotations: getGoInlineAnnotations,
};

function cloneArray(items: ArrayElement[]): ArrayElement[] {
  return items.map((item) => ({ ...item }));
}

function buildVariables(
  n: number | null,
  pos: number | null,
  dir: 'forward' | 'backward' | null,
  prevVal: number | null,
  curVal: number | null,
  highlight: HighlightTone = 'none',
): WatchVariable[] {
  return [
    { name: 'n', value: n },
    { name: 'pos', value: pos },
    { name: 'pos - 1', value: pos !== null && pos > 0 ? pos - 1 : null },
    { name: 'dir', value: dir },
    {
      name: 'arr[pos-1]',
      subtitle: pos !== null && pos > 0 ? `arr[${pos - 1}]` : undefined,
      value: prevVal,
      highlight,
    },
    {
      name: 'arr[pos]',
      subtitle: pos !== null ? `arr[${pos}]` : undefined,
      value: curVal,
      highlight,
    },
  ];
}

function buildPointers(pos: number | null, tone: HighlightTone = 'none'): PointerMarker[] {
  if (pos === null) return [];
  const markers: PointerMarker[] = [];
  if (pos > 0) {
    markers.push({ index: pos - 1, label: 'pos-1', tone });
  }
  markers.push({ index: pos, label: 'pos', tone });
  return markers;
}

export function generateGnomeSortSteps(values: number[]): SortStep[] {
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
    variables: buildVariables(null, null, null, null, null),
    pointers: [],
    expression: 'Waiting for step execution',
    expressionTone: 'default',
    description: `Enter gnomeSort with ${n} elements`,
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
    variables: buildVariables(n, null, null, null, null),
    pointers: [],
    expression: `n := len(arr)  ⇒  ${n}`,
    expressionTone: 'default',
    description: `Initialize array length n = ${n}`,
    inlineData: { n },
  });

  let pos = 0;
  let maxSortedPrefix = 0;

  pushStep({
    action: 'init',
    lineKey: 'init_pos',
    comparing: null,
    swapping: null,
    accentIndices: [],
    flipRange: null,
    sortedIndices: [],
    variables: buildVariables(n, pos, null, null, n > 0 ? work[0].value : null),
    pointers: n > 0 ? buildPointers(pos) : [],
    expression: 'pos := 0',
    expressionTone: 'default',
    description: 'Start gnome pointer at pos = 0',
    inlineData: { n, pos },
  });

  while (pos < n) {
    const curVal = work[pos].value;
    const prevVal = pos > 0 ? work[pos - 1].value : null;

    pushStep({
      action: 'outer-loop',
      lineKey: 'loop',
      comparing: null,
      swapping: null,
      accentIndices: [],
      flipRange: null,
      sortedIndices: [],
      variables: buildVariables(n, pos, null, prevVal, curVal),
      pointers: buildPointers(pos),
      expression: `pos < n  ⇒  ${pos} < ${n}  ⇒  true`,
      expressionTone: 'default',
      description: `Check position pos = ${pos}`,
      inlineData: { n, pos },
    });

    if (pos === 0) {
      pushStep({
        action: 'compare',
        lineKey: 'compare',
        comparing: null,
        swapping: null,
        accentIndices: [0],
        flipRange: null,
        sortedIndices: [],
        variables: buildVariables(n, pos, 'forward', null, curVal, 'accent'),
        pointers: buildPointers(pos, 'accent'),
        expression: 'pos == 0  ⇒  true (cannot look left, step forward)',
        expressionTone: 'accent',
        description: 'At index 0, move forward to pos = 1',
        inlineData: { n, pos, compareText: 'pos == 0 → true' },
      });

      pos += 1;
      maxSortedPrefix = Math.max(maxSortedPrefix, pos);

      pushStep({
        action: 'inner-loop',
        lineKey: 'step_forward',
        comparing: null,
        swapping: null,
        accentIndices: [],
        flipRange: null,
        sortedIndices: [],
        variables: buildVariables(
          n,
          pos,
          'forward',
          work[pos - 1]?.value ?? null,
          pos < n ? work[pos].value : null,
        ),
        pointers: pos < n ? buildPointers(pos) : [],
        expression: `pos++  ⇒  pos = ${pos}`,
        expressionTone: 'default',
        description: `Advance pos to ${pos}`,
        inlineData: { n, pos },
      });
    } else {
      const inOrder = curVal >= (prevVal as number);
      comparisonsCount += 1;

      pushStep({
        action: 'compare',
        lineKey: 'compare',
        comparing: [pos - 1, pos],
        swapping: null,
        accentIndices: [],
        flipRange: null,
        sortedIndices: [],
        variables: buildVariables(
          n,
          pos,
          inOrder ? 'forward' : 'backward',
          prevVal,
          curVal,
          'compare',
        ),
        pointers: buildPointers(pos, 'compare'),
        expression: `arr[${pos}] >= arr[${pos - 1}]  ⇒  ${curVal} >= ${prevVal}  ⇒  ${inOrder ? 'true (forward)' : 'false (swap & back)'}`,
        expressionTone: inOrder ? 'default' : 'compare',
        description: `arr[${pos}] (${curVal}) >= arr[${pos - 1}] (${prevVal}) → ${inOrder ? 'in order, step forward' : 'out of order, swap & step back'}`,
        inlineData: {
          n,
          pos,
          compareText: `${curVal} >= ${prevVal} → ${inOrder ? 'true' : 'false'}`,
        },
      });

      if (inOrder) {
        pos += 1;
        maxSortedPrefix = Math.max(maxSortedPrefix, pos);

        pushStep({
          action: 'inner-loop',
          lineKey: 'step_forward',
          comparing: null,
          swapping: null,
          accentIndices: [],
          flipRange: null,
          sortedIndices: [],
          variables: buildVariables(
            n,
            pos,
            'forward',
            work[pos - 1]?.value ?? null,
            pos < n ? work[pos].value : null,
          ),
          pointers: pos < n ? buildPointers(pos) : [],
          expression: `pos++  ⇒  pos = ${pos}`,
          expressionTone: 'default',
          description: `Step forward to pos = ${pos}`,
          inlineData: { n, pos },
        });
      } else {
        const beforePrev = work[pos - 1].value;
        const beforeCur = work[pos].value;
        const temp = work[pos];
        work[pos] = work[pos - 1];
        work[pos - 1] = temp;
        swapsCount += 1;

        pushStep({
          action: 'swap',
          lineKey: 'swap',
          comparing: null,
          swapping: [pos - 1, pos],
          accentIndices: [],
          flipRange: null,
          sortedIndices: [],
          variables: buildVariables(
            n,
            pos,
            'backward',
            work[pos - 1].value,
            work[pos].value,
            'swap',
          ),
          pointers: buildPointers(pos, 'swap'),
          expression: `arr[${pos}] ↔ arr[${pos - 1}]  ⇒  ${beforeCur} ↔ ${beforePrev}`,
          expressionTone: 'swap',
          description: `Swap arr[${pos}] (${beforeCur}) and arr[${pos - 1}] (${beforePrev})`,
          inlineData: {
            n,
            pos,
            swapText: `${beforeCur} ↔ ${beforePrev}`,
          },
        });

        pos -= 1;

        pushStep({
          action: 'inner-loop',
          lineKey: 'step_back',
          comparing: null,
          swapping: null,
          accentIndices: [],
          flipRange: null,
          sortedIndices: [],
          variables: buildVariables(
            n,
            pos,
            'backward',
            pos > 0 ? work[pos - 1].value : null,
            work[pos].value,
          ),
          pointers: buildPointers(pos),
          expression: `pos--  ⇒  pos = ${pos}`,
          expressionTone: 'default',
          description: `Step backward to pos = ${pos}`,
          inlineData: { n, pos },
        });
      }
    }
  }

  pushStep({
    action: 'done',
    lineKey: 'done',
    comparing: null,
    swapping: null,
    accentIndices: [],
    flipRange: null,
    sortedIndices: Array.from({ length: n }, (_, idx) => idx),
    variables: buildVariables(n, pos, null, null, null),
    pointers: [],
    expression: `Sorted ${n} elements`,
    expressionTone: 'done',
    description: `Array sorted in ${comparisonsCount} comparisons and ${swapsCount} swaps`,
    inlineData: { n, pos },
  });

  return steps;
}

export const gnomeSortAlgorithm: AlgorithmDefinition = {
  id: 'gnome-sort',
  name: 'Gnome Sort',
  timeComplexity: 'O(n²)',
  spaceComplexity: 'O(1)',
  secondaryStatLabel: 'Swaps',
  generateSteps: generateGnomeSortSteps,
  implementations: {
    go: goImplementation,
  },
  explanation: {
    tagline:
      'Bergerak maju selama elemen berurutan, atau tukar dan mundur satu langkah setiap kali menemukan posisi yang salah.',
    overview:
      'Gnome Sort (disebut juga Stupid Sort) bekerja hanya dengan satu loop tunggal dan satu pointer pos — mirip tukang kebun yang menyusun pot bunga. Selama pot di posisi pos tidak lebih kecil dari pot di sebelah kirinya, ia melangkah maju (pos++). Jika lebih kecil, keduanya ditukar dan ia melangkah mundur (pos--) untuk memeriksa lagi ke kiri.',
    howItWorks: [
      {
        title: 'Mulai dari pos = 0',
        detail:
          'Pointer pos bergerak dalam satu loop selama pos < n, tanpa nested loop terpisah.',
      },
      {
        title: 'Maju jika aman (pos == 0 atau arr[pos] >= arr[pos-1])',
        detail:
          'Jika berada di indeks 0 atau elemen saat ini sudah lebih besar/sama dengan elemen kirinya, pos bertambah 1.',
      },
      {
        title: 'Tukar dan mundur jika salah urutan',
        detail:
          'Jika arr[pos] < arr[pos-1], kedua elemen ditukar lalu pos dikurangi 1 agar elemen yang baru ditukar terus dibawa ke kiri sampai tepat.',
      },
      {
        title: 'Selesai saat pos mencapai n',
        detail:
          'Begitu pos keluar dari batas kanan array, seluruh elemen dipastikan berada dalam urutan menaik.',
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
      'Memiliki struktur kode paling ringkas karena hanya memakai satu loop while/for.',
      'Cara bergeraknya mirip Insertion Sort, tetapi menggunakan swap berulang saat mundur ke kiri alih-alih menyimpan variabel key.',
      'Optimalisasi populer (Teleporting Gnome Sort) langsung melompat kembali ke posisi terjauh setelah selesai mundur, menghindari perbandingan ulang.',
    ],
    bigO: {
      summary:
        'Meskipun hanya memiliki satu loop dalam kode, setiap kali terjadi ketidaksesuaian pointer pos harus mundur sehingga total langkah tetap bisa kuadratik O(n²).',
      timeFormula: 'Best: n - 1  →  O(n)  |  Worst: n(n - 1)  →  O(n²)',
      timeDerivation:
        'Jika array sudah terurut, pointer pos hanya maju lurus dari 0 ke n dengan n - 1 perbandingan (O(n)). Namun pada array terbalik, setiap elemen baru pada indeks k harus mundur k langkah ke depan lalu maju lagi k langkah, sehingga total operasi menjadi kuadratik O(n²).',
      cases: [
        {
          label: 'Best',
          notation: 'O(n)',
          condition: 'Array sudah terurut menaik',
          explanation:
            'Kondisi arr[pos] >= arr[pos-1] selalu true, sehingga pos tidak pernah mundur. Hanya butuh n - 1 perbandingan dan 0 swap.',
        },
        {
          label: 'Average',
          notation: 'O(n²)',
          condition: 'Urutan elemen acak',
          explanation:
            'Pointer rata-rata mundur sekitar setengah jarak prefix setiap kali menemukan inversi, menghasilkan pertumbuhan operasi O(n²).',
        },
        {
          label: 'Worst',
          notation: 'O(n²)',
          condition: 'Array terurut menurun (terbalik)',
          explanation:
            'Setiap elemen harus dibawa mundur hingga indeks 0 melalui swap bertahap, lalu pointer harus berjalan maju kembali melewati elemen yang sudah rapi.',
        },
      ],
      spaceExplanation:
        'Hanya membutuhkan variabel skalar n dan pos, tanpa alokasi slice atau rekursi, sehingga ruang tambahan konstan O(1).',
      growthLabel:
        'Cepat pada data yang hampir terurut O(n), namun melambat kuadratik O(n²) untuk input acak/terbalik.',
      growthPoints: [
        { n: 10, operations: '9 – 90', note: 'Sangat ringan untuk array kecil' },
        { n: 100, operations: '99 – 9.900', note: 'Lebih lambat dari Insertion Sort karena swap + jalan balik' },
        { n: 1000, operations: '999 – 999.000', note: 'Mulai terasa lambat pada data acak' },
        { n: 10000, operations: '9.999 – 99.990.000', note: 'Tidak cocok untuk data skala besar' },
      ],
      describeCurrentRun: (n, comparisons, swaps) =>
        `Array saat ini (n = ${n}): ${comparisons} perbandingan dan ${swaps} swap untuk membawa pos sampai ${n}.`,
    },
  },
};
