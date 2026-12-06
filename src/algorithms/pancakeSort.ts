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
  'func flip(arr []int, k int) {',
  '    for l, r := 0, k; l < r; l, r = l+1, r-1 {',
  '        arr[l], arr[r] = arr[r], arr[l]',
  '    }',
  '}',
  '',
  'func pancakeSort(arr []int) {',
  '    n := len(arr)',
  '',
  '    for curr := n; curr > 1; curr-- {',
  '        maxIdx := 0',
  '        for i := 1; i < curr; i++ {',
  '            if arr[i] > arr[maxIdx] {',
  '                maxIdx = i',
  '            }',
  '        }',
  '        if maxIdx != curr-1 {',
  '            if maxIdx > 0 {',
  '                flip(arr, maxIdx)',
  '            }',
  '            flip(arr, curr-1)',
  '        }',
  '    }',
  '}',
];

const GO_LINE_MAP: Record<string, number> = {
  signature: 7,
  init_n: 8,
  outer_loop: 10,
  init_max: 11,
  inner_loop: 12,
  compare: 13,
  update_max: 14,
  check_pos: 17,
  flip_to_front: 19,
  flip_to_end: 21,
  done: 24,
};

function getGoInlineAnnotations(step: SortStep): Record<number, string> {
  const annotations: Record<number, string> = {};
  const data = step.inlineData ?? {};

  if (data.n !== null && data.n !== undefined && step.lineKey !== 'signature') {
    annotations[8] = `n = ${data.n}`;
  }
  if (data.curr !== null && data.curr !== undefined) {
    annotations[10] = `curr = ${data.curr}`;
  }
  if (data.maxIdx !== null && data.maxIdx !== undefined) {
    annotations[11] = `maxIdx = ${data.maxIdx}`;
  }
  if (data.i !== null && data.i !== undefined) {
    annotations[12] = `i = ${data.i}`;
  }
  if (step.lineKey === 'compare' && data.compareText) {
    annotations[13] = String(data.compareText);
  }
  if (step.lineKey === 'update_max' && data.maxIdx !== undefined) {
    annotations[14] = `maxIdx ← ${data.maxIdx}`;
  }
  if (step.lineKey === 'check_pos' && data.checkText) {
    annotations[17] = String(data.checkText);
  }
  if (step.lineKey === 'flip_to_front' && data.flipText) {
    annotations[19] = String(data.flipText);
  }
  if (step.lineKey === 'flip_to_end' && data.flipText) {
    annotations[21] = String(data.flipText);
  }
  if (step.lineKey === 'done') {
    annotations[24] = 'sorted';
  }

  return annotations;
}

const goImplementation: CodeImplementation = {
  language: 'go',
  filename: 'pancake_sort.go',
  lines: GO_SOURCE_LINES,
  lineMap: GO_LINE_MAP,
  getInlineAnnotations: getGoInlineAnnotations,
};

function cloneArray(items: ArrayElement[]): ArrayElement[] {
  return items.map((item) => ({ ...item }));
}

function reversePrefix(items: ArrayElement[], endIndex: number): void {
  for (let l = 0, r = endIndex; l < r; l += 1, r -= 1) {
    const temp = items[l];
    items[l] = items[r];
    items[r] = temp;
  }
}

function rangeIndices(endIndex: number): number[] {
  return Array.from({ length: endIndex + 1 }, (_, idx) => idx);
}

function buildVariables(
  n: number | null,
  curr: number | null,
  maxIdx: number | null,
  i: number | null,
  maxVal: number | null,
  flipK: number | null,
  maxHighlight: HighlightTone = 'none',
  flipHighlight: HighlightTone = 'none',
): WatchVariable[] {
  return [
    { name: 'n', value: n },
    { name: 'curr', value: curr },
    { name: 'maxIdx', value: maxIdx, highlight: maxHighlight },
    { name: 'i', value: i },
    {
      name: 'arr[maxIdx]',
      subtitle: maxIdx !== null ? `arr[${maxIdx}]` : undefined,
      value: maxVal,
      highlight: maxHighlight,
    },
    {
      name: 'flip k',
      subtitle: flipK !== null ? `0..${flipK}` : undefined,
      value: flipK,
      highlight: flipHighlight,
    },
  ];
}

function buildPointers(
  maxIdx: number | null,
  i: number | null,
  endIdx: number | null,
  maxTone: HighlightTone = 'accent',
  iTone: HighlightTone = 'none',
): PointerMarker[] {
  const markers: PointerMarker[] = [];
  if (maxIdx !== null) {
    markers.push({ index: maxIdx, label: 'max', tone: maxTone });
  }
  if (i !== null) {
    markers.push({ index: i, label: 'i', tone: iTone });
  }
  if (endIdx !== null) {
    markers.push({ index: endIdx, label: 'end', tone: 'none' });
  }
  return markers;
}

export function generatePancakeSortSteps(values: number[]): SortStep[] {
  const work: ArrayElement[] = values.map((value, idx) => ({ id: idx, value }));
  const n = work.length;
  const sortedSet = new Set<number>();
  const steps: SortStep[] = [];
  let comparisonsCount = 0;
  let flipsCount = 0;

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
      swapsCount: flipsCount,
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
    description: `Enter pancakeSort with ${n} elements`,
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

  for (let curr = n; curr > 1; curr--) {
    const endIdx = curr - 1;

    pushStep({
      action: 'outer-loop',
      lineKey: 'outer_loop',
      comparing: null,
      swapping: null,
      accentIndices: [],
      flipRange: null,
      variables: buildVariables(n, curr, null, null, null, null),
      pointers: buildPointers(null, null, endIdx),
      expression: `curr = ${curr}: place largest of arr[0..${endIdx}] at index ${endIdx}`,
      expressionTone: 'default',
      description: `Pass curr = ${curr}: target position end = ${endIdx}`,
      inlineData: { n, curr },
    });

    let maxIdx = 0;

    pushStep({
      action: 'select',
      lineKey: 'init_max',
      comparing: null,
      swapping: null,
      accentIndices: [maxIdx],
      flipRange: null,
      variables: buildVariables(n, curr, maxIdx, null, work[maxIdx].value, null, 'accent'),
      pointers: buildPointers(maxIdx, null, endIdx),
      expression: `maxIdx := 0  ⇒  arr[0] = ${work[0].value}`,
      expressionTone: 'accent',
      description: `Assume arr[0] (${work[0].value}) is maximum in prefix [0..${endIdx}]`,
      inlineData: { n, curr, maxIdx },
    });

    for (let i = 1; i < curr; i++) {
      pushStep({
        action: 'inner-loop',
        lineKey: 'inner_loop',
        comparing: null,
        swapping: null,
        accentIndices: [maxIdx],
        flipRange: null,
        variables: buildVariables(n, curr, maxIdx, i, work[maxIdx].value, null, 'accent'),
        pointers: buildPointers(maxIdx, i, endIdx),
        expression: `Scan i = ${i} (arr[${i}] = ${work[i].value})`,
        expressionTone: 'default',
        description: `Check index i = ${i} (${work[i].value}) against arr[${maxIdx}] (${work[maxIdx].value})`,
        inlineData: { n, curr, maxIdx, i },
      });

      const valI = work[i].value;
      const valMax = work[maxIdx].value;
      const isGreater = valI > valMax;
      comparisonsCount += 1;

      pushStep({
        action: 'compare',
        lineKey: 'compare',
        comparing: [i, maxIdx],
        swapping: null,
        accentIndices: [maxIdx],
        flipRange: null,
        variables: buildVariables(n, curr, maxIdx, i, valMax, null, 'compare'),
        pointers: buildPointers(maxIdx, i, endIdx, 'compare', 'compare'),
        expression: `arr[${i}] > arr[${maxIdx}]  ⇒  ${valI} > ${valMax}  ⇒  ${isGreater ? 'true' : 'false'}`,
        expressionTone: isGreater ? 'compare' : 'default',
        description: `arr[${i}] (${valI}) > arr[${maxIdx}] (${valMax}) → ${isGreater ? 'new maximum found' : 'keep maxIdx'}`,
        inlineData: {
          n,
          curr,
          maxIdx,
          i,
          compareText: `${valI} > ${valMax} → ${isGreater ? 'true' : 'false'}`,
        },
      });

      if (isGreater) {
        maxIdx = i;
        pushStep({
          action: 'select',
          lineKey: 'update_max',
          comparing: null,
          swapping: null,
          accentIndices: [maxIdx],
          flipRange: null,
          variables: buildVariables(n, curr, maxIdx, i, work[maxIdx].value, null, 'accent'),
          pointers: buildPointers(maxIdx, i, endIdx, 'accent', 'accent'),
          expression: `maxIdx = ${maxIdx}  ⇒  arr[${maxIdx}] = ${work[maxIdx].value}`,
          expressionTone: 'accent',
          description: `Update maxIdx to ${maxIdx} (value ${work[maxIdx].value})`,
          inlineData: { n, curr, maxIdx, i },
        });
      }
    }

    const needsFlip = maxIdx !== endIdx;

    pushStep({
      action: 'compare',
      lineKey: 'check_pos',
      comparing: null,
      swapping: null,
      accentIndices: [maxIdx],
      flipRange: null,
      variables: buildVariables(n, curr, maxIdx, null, work[maxIdx].value, null, 'accent'),
      pointers: buildPointers(maxIdx, null, endIdx),
      expression: `maxIdx != curr-1  ⇒  ${maxIdx} != ${endIdx}  ⇒  ${needsFlip ? 'true (flip needed)' : 'false (already at end)'}`,
      expressionTone: needsFlip ? 'compare' : 'default',
      description: needsFlip
        ? `Maximum (${work[maxIdx].value}) at ${maxIdx} needs flipping to ${endIdx}`
        : `Maximum (${work[maxIdx].value}) is already at index ${endIdx}`,
      inlineData: {
        n,
        curr,
        maxIdx,
        checkText: `${maxIdx} != ${endIdx} → ${needsFlip ? 'true' : 'false'}`,
      },
    });

    if (needsFlip) {
      if (maxIdx > 0) {
        const maxVal = work[maxIdx].value;
        reversePrefix(work, maxIdx);
        flipsCount += 1;

        pushStep({
          action: 'flip',
          lineKey: 'flip_to_front',
          comparing: null,
          swapping: rangeIndices(maxIdx),
          accentIndices: [],
          flipRange: [0, maxIdx],
          variables: buildVariables(n, curr, 0, null, maxVal, maxIdx, 'swap', 'swap'),
          pointers: buildPointers(0, null, endIdx, 'swap'),
          expression: `flip(arr, ${maxIdx})  ⇒  reverse [0..${maxIdx}] brings ${maxVal} to index 0`,
          expressionTone: 'swap',
          description: `Flip prefix [0..${maxIdx}] so ${maxVal} moves to front`,
          inlineData: {
            n,
            curr,
            maxIdx: 0,
            flipText: `flip(0..${maxIdx})`,
          },
        });
      }

      const topVal = work[0].value;
      reversePrefix(work, endIdx);
      flipsCount += 1;

      pushStep({
        action: 'flip',
        lineKey: 'flip_to_end',
        comparing: null,
        swapping: rangeIndices(endIdx),
        accentIndices: [],
        flipRange: [0, endIdx],
        variables: buildVariables(n, curr, endIdx, null, topVal, endIdx, 'swap', 'swap'),
        pointers: buildPointers(endIdx, null, endIdx, 'swap'),
        expression: `flip(arr, ${endIdx})  ⇒  reverse [0..${endIdx}] places ${topVal} at index ${endIdx}`,
        expressionTone: 'swap',
        description: `Flip prefix [0..${endIdx}] to lock ${topVal} at index ${endIdx}`,
        inlineData: {
          n,
          curr,
          maxIdx: endIdx,
          flipText: `flip(0..${endIdx})`,
        },
      });
    }

    sortedSet.add(endIdx);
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
    variables: buildVariables(n, 1, null, null, null, null),
    pointers: [],
    expression: `Sorted ${n} elements`,
    expressionTone: 'done',
    description: `Array sorted in ${comparisonsCount} comparisons and ${flipsCount} flips`,
    inlineData: { n, curr: 1 },
  });

  return steps;
}

export const pancakeSortAlgorithm: AlgorithmDefinition = {
  id: 'pancake-sort',
  name: 'Pancake Sort',
  timeComplexity: 'O(n²)',
  spaceComplexity: 'O(1)',
  secondaryStatLabel: 'Flips',
  generateSteps: generatePancakeSortSteps,
  implementations: {
    go: goImplementation,
  },
  explanation: {
    tagline:
      'Mengurutkan array hanya dengan operasi membalik prefix (flip) dari indeks 0 hingga k — seperti membalik tumpukan panekuk dengan spatula.',
    overview:
      'Berbeda dari algoritma lain yang menukar dua elemen secara bebas, Pancake Sort hanya mengizinkan satu operasi mutasi: flip(arr, k), yaitu membalik urutan elemen dari indeks 0 sampai k. Untuk menempatkan nilai terbesar di posisi akhir curr - 1, algoritma membalik prefix hingga nilai terbesar naik ke depan (indeks 0), lalu membalik seluruh prefix 0..curr-1 agar nilai terbesar mendarat di posisi akhirnya.',
    howItWorks: [
      {
        title: 'Tentukan ukuran prefix aktif (curr)',
        detail:
          'curr bergerak mundur dari n hingga 2. Semua elemen setelah indeks curr - 1 sudah terkunci pada posisi akhirnya.',
      },
      {
        title: 'Cari indeks elemen terbesar (maxIdx)',
        detail:
          'Memindai prefix arr[0..curr-1] untuk menemukan indeks maxIdx dengan nilai terbesar.',
      },
      {
        title: 'Flip pertama: bawa maksimum ke indeks 0',
        detail:
          'Jika maxIdx belum di posisi curr - 1 dan maxIdx > 0, panggil flip(arr, maxIdx) agar elemen terbesar berpindah ke paling depan.',
      },
      {
        title: 'Flip kedua: kirim ke posisi akhir curr - 1',
        detail:
          'Panggil flip(arr, curr - 1) untuk membalik seluruh prefix aktif sehingga elemen terbesar langsung mendarat dan terkunci di curr - 1.',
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
      'Masalah klasiknya terkenal sebagai "Pancake Sorting Problem" (pernah diteliti oleh Bill Gates dan Christos Papadimitriou tahun 1979).',
      'Jumlah operasi flip dijamin maksimal 2(n - 1) kali, namun setiap flip membalik banyak elemen sekaligus sehingga total operasi tetap O(n²).',
      'Tidak stable karena membalik seluruh prefix ikut membalik urutan relatif elemen yang bernilai sama.',
    ],
    bigO: {
      summary:
        'Baik pencarian maksimum maupun pembalikan prefix masing-masing membutuhkan hingga O(n) langkah per iterasi curr, menghasilkan kompleksitas kuadratik O(n²) di semua kasus.',
      timeFormula: 'Pencarian: n(n - 1) / 2 perbandingan  +  Flip: maks. 2(n - 1) flip  →  O(n²)',
      timeDerivation:
        'Di setiap iterasi curr (dari n turun ke 2), loop dalam selalu memindai curr - 1 elemen untuk mencari maxIdx, menghasilkan n(n - 1) / 2 perbandingan. Operasi flip juga melakukan hingga curr / 2 pertukaran per pemanggilan, sehingga baik perbandingan maupun total swap di dalam flip sama-sama O(n²).',
      cases: [
        {
          label: 'Best',
          notation: 'O(n²)',
          condition: 'Array sudah terurut menaik',
          explanation:
            'Tidak ada operasi flip yang dijalankan (0 flip), namun pencarian maxIdx tetap memindai prefix di tiap pass sehingga tetap terjadi n(n - 1) / 2 perbandingan.',
        },
        {
          label: 'Average',
          notation: 'O(n²)',
          condition: 'Urutan elemen acak',
          explanation:
            'Setiap iterasi melakukan pemindaian linear dan rata-rata ~1–2 kali flip pada prefix, menghasilkan O(n²) langkah.',
        },
        {
          label: 'Worst',
          notation: 'O(n²)',
          condition: 'Setiap maksimum berada di tengah prefix',
          explanation:
            'Memicu 2 flip per iterasi (total mendekati 2n - 3 flip) ditambah n(n - 1) / 2 perbandingan.',
        },
      ],
      spaceExplanation:
        'Fungsi flip membalik elemen langsung di dalam slice arr menggunakan dua pointer l dan r dari kedua ujung, sehingga ruang ekstra tetap konstan O(1).',
      growthLabel:
        'Perbandingan tumbuh kuadratik O(n²), dengan batas ketat maksimal 2(n - 1) kali pemanggilan flip.',
      growthPoints: [
        { n: 10, operations: '45 (maks. 18 flip)', note: 'Menarik untuk memahami batasan prefix reversal' },
        { n: 100, operations: '4.950 (maks. 198 flip)', note: 'Banyak elemen ikut berpindah di tiap flip' },
        { n: 1000, operations: '499.500 (maks. 1.998 flip)', note: 'Terlalu lambat untuk sorting umum' },
        { n: 10000, operations: '49.995.000 (maks. 19.998 flip)', note: 'Hanya relevan untuk studi algoritmik / genomik' },
      ],
      describeCurrentRun: (n, comparisons, flips) =>
        `Array saat ini (n = ${n}): ${comparisons} perbandingan dan ${flips} kali flip (batas maks. ${2 * Math.max(0, n - 1)} flip).`,
    },
  },
};
