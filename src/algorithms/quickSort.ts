import type {
  ActiveRange,
  AlgorithmDefinition,
  ArrayElement,
  CodeImplementation,
  HighlightTone,
  PointerMarker,
  SortStep,
  WatchVariable,
} from '../types/visualizer';

const GO_SOURCE_LINES = [
  'func partition(arr []int, low, high int) int {',
  '    pivot := arr[high]',
  '    i := low - 1',
  '',
  '    for j := low; j < high; j++ {',
  '        if arr[j] <= pivot {',
  '            i++',
  '            arr[i], arr[j] = arr[j], arr[i]',
  '        }',
  '    }',
  '    arr[i+1], arr[high] = arr[high], arr[i+1]',
  '    return i + 1',
  '}',
  '',
  'func quickSort(arr []int, low, high int) {',
  '    if low < high {',
  '        p := partition(arr, low, high)',
  '        quickSort(arr, low, p-1)',
  '        quickSort(arr, p+1, high)',
  '    }',
  '}',
];

const GO_LINE_MAP: Record<string, number> = {
  signature: 15,
  check_base: 16,
  call_partition: 17,
  pick_pivot: 2,
  init_i: 3,
  part_loop: 5,
  compare: 6,
  part_swap: 8,
  place_pivot: 11,
  return_p: 12,
  recurse_left: 18,
  recurse_right: 19,
  done: 21,
};

function getGoInlineAnnotations(step: SortStep): Record<number, string> {
  const annotations: Record<number, string> = {};
  const data = step.inlineData ?? {};

  if (data.low !== null && data.low !== undefined && data.high !== null && data.high !== undefined) {
    annotations[16] = `low = ${data.low}, high = ${data.high}`;
  }
  if (data.pivot !== null && data.pivot !== undefined) {
    annotations[2] = `pivot = ${data.pivot}`;
  }
  if (data.i !== null && data.i !== undefined) {
    annotations[3] = `i = ${data.i}`;
  }
  if (data.j !== null && data.j !== undefined) {
    annotations[5] = `j = ${data.j}`;
  }
  if (step.lineKey === 'compare' && data.compareText) {
    annotations[6] = String(data.compareText);
  }
  if (step.lineKey === 'part_swap' && data.swapText) {
    annotations[8] = String(data.swapText);
  }
  if (step.lineKey === 'place_pivot' && data.swapText) {
    annotations[11] = String(data.swapText);
  }
  if (step.lineKey === 'return_p' && data.p !== undefined) {
    annotations[12] = `p = ${data.p}`;
  }
  if (step.lineKey === 'recurse_left' && data.rangeText) {
    annotations[18] = String(data.rangeText);
  }
  if (step.lineKey === 'recurse_right' && data.rangeText) {
    annotations[19] = String(data.rangeText);
  }
  if (step.lineKey === 'done') {
    annotations[21] = 'sorted';
  }

  return annotations;
}

const goImplementation: CodeImplementation = {
  language: 'go',
  filename: 'quick_sort.go',
  lines: GO_SOURCE_LINES,
  lineMap: GO_LINE_MAP,
  getInlineAnnotations: getGoInlineAnnotations,
};

function cloneArray(items: ArrayElement[]): ArrayElement[] {
  return items.map((item) => ({ ...item }));
}

function buildVariables(
  low: number | null,
  high: number | null,
  pivot: number | null,
  i: number | null,
  j: number | null,
  arrJ: number | null,
  pivotHighlight: HighlightTone = 'none',
  jHighlight: HighlightTone = 'none',
): WatchVariable[] {
  return [
    { name: 'low', value: low },
    { name: 'high', value: high },
    {
      name: 'pivot',
      subtitle: high !== null ? `arr[${high}]` : undefined,
      value: pivot,
      highlight: pivotHighlight,
    },
    { name: 'i', value: i },
    { name: 'j', value: j },
    {
      name: 'arr[j]',
      subtitle: j !== null ? `arr[${j}]` : undefined,
      value: arrJ,
      highlight: jHighlight,
    },
  ];
}

function buildPointers(
  low: number,
  i: number | null,
  j: number | null,
  pivotIdx: number | null,
  jTone: HighlightTone = 'none',
  pivotTone: HighlightTone = 'accent',
): PointerMarker[] {
  const markers: PointerMarker[] = [];
  if (i !== null && i >= low) {
    markers.push({ index: i, label: 'i', tone: 'none' });
  }
  if (j !== null) {
    markers.push({ index: j, label: 'j', tone: jTone });
  }
  if (pivotIdx !== null) {
    markers.push({ index: pivotIdx, label: 'piv', tone: pivotTone });
  }
  return markers;
}

export function generateQuickSortSteps(values: number[]): SortStep[] {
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
    activeRange: null,
    variables: buildVariables(0, n - 1, null, null, null, null),
    pointers: [],
    expression: `quickSort(arr, 0, ${Math.max(0, n - 1)})`,
    expressionTone: 'default',
    description: `Enter quickSort on range [0..${Math.max(0, n - 1)}]`,
    inlineData: { low: 0, high: n - 1 },
  });

  const sortRange = (low: number, high: number) => {
    if (low === high && low >= 0 && low < n) {
      sortedSet.add(low);
      return;
    }
    if (low >= high) {
      return;
    }

    const rangeBracket: ActiveRange = {
      start: low,
      end: high,
      label: `partition [${low}..${high}]`,
      tone: 'none',
    };

    pushStep({
      action: 'outer-loop',
      lineKey: 'check_base',
      comparing: null,
      swapping: null,
      accentIndices: [],
      flipRange: null,
      activeRange: rangeBracket,
      variables: buildVariables(low, high, null, null, null, null),
      pointers: [],
      expression: `low < high  ⇒  ${low} < ${high}  ⇒  true`,
      expressionTone: 'default',
      description: `Partition subarray [${low}..${high}]`,
      inlineData: { low, high },
    });

    pushStep({
      action: 'init',
      lineKey: 'call_partition',
      comparing: null,
      swapping: null,
      accentIndices: [],
      flipRange: null,
      activeRange: rangeBracket,
      variables: buildVariables(low, high, null, null, null, null),
      pointers: [],
      expression: `p := partition(arr, ${low}, ${high})`,
      expressionTone: 'default',
      description: `Call partition on [${low}..${high}]`,
      inlineData: { low, high },
    });

    const pivot = work[high].value;

    pushStep({
      action: 'select',
      lineKey: 'pick_pivot',
      comparing: null,
      swapping: null,
      accentIndices: [high],
      flipRange: null,
      activeRange: { ...rangeBracket, tone: 'accent' },
      variables: buildVariables(low, high, pivot, null, null, null, 'accent'),
      pointers: buildPointers(low, null, null, high, 'none', 'accent'),
      expression: `pivot := arr[${high}]  ⇒  ${pivot}`,
      expressionTone: 'accent',
      description: `Choose pivot = ${pivot} at index ${high}`,
      inlineData: { low, high, pivot },
    });

    let i = low - 1;

    pushStep({
      action: 'init',
      lineKey: 'init_i',
      comparing: null,
      swapping: null,
      accentIndices: [high],
      flipRange: null,
      activeRange: rangeBracket,
      variables: buildVariables(low, high, pivot, i, null, null, 'accent'),
      pointers: buildPointers(low, i, null, high),
      expression: `i := ${low} - 1  ⇒  ${i}`,
      expressionTone: 'default',
      description: `Initialize boundary i = ${i}`,
      inlineData: { low, high, pivot, i },
    });

    for (let j = low; j < high; j++) {
      const valJ = work[j].value;

      pushStep({
        action: 'inner-loop',
        lineKey: 'part_loop',
        comparing: null,
        swapping: null,
        accentIndices: [high],
        flipRange: null,
        activeRange: rangeBracket,
        variables: buildVariables(low, high, pivot, i, j, valJ, 'accent'),
        pointers: buildPointers(low, i, j, high),
        expression: `j = ${j}: inspect arr[${j}] (${valJ}) against pivot (${pivot})`,
        expressionTone: 'default',
        description: `Advance j = ${j} (value ${valJ})`,
        inlineData: { low, high, pivot, i, j },
      });

      const isLeq = valJ <= pivot;
      comparisonsCount += 1;

      pushStep({
        action: 'compare',
        lineKey: 'compare',
        comparing: [j, high],
        swapping: null,
        accentIndices: [high],
        flipRange: null,
        activeRange: { ...rangeBracket, tone: 'compare' },
        variables: buildVariables(low, high, pivot, i, j, valJ, 'compare', 'compare'),
        pointers: buildPointers(low, i, j, high, 'compare', 'compare'),
        expression: `arr[${j}] <= pivot  ⇒  ${valJ} <= ${pivot}  ⇒  ${isLeq ? 'true (move to <= zone)' : 'false'}`,
        expressionTone: isLeq ? 'compare' : 'default',
        description: `arr[${j}] (${valJ}) <= pivot (${pivot}) → ${isLeq ? 'true, advance i and swap' : 'false, leave right'}`,
        inlineData: {
          low,
          high,
          pivot,
          i,
          j,
          compareText: `${valJ} <= ${pivot} → ${isLeq ? 'true' : 'false'}`,
        },
      });

      if (isLeq) {
        i += 1;
        const beforeI = work[i].value;
        const beforeJ = work[j].value;
        if (i !== j) {
          const temp = work[i];
          work[i] = work[j];
          work[j] = temp;
          swapsCount += 1;
        }

        pushStep({
          action: 'swap',
          lineKey: 'part_swap',
          comparing: null,
          swapping: i === j ? [i] : [i, j],
          accentIndices: [high],
          flipRange: null,
          activeRange: { ...rangeBracket, tone: 'swap' },
          variables: buildVariables(low, high, pivot, i, j, work[j].value, 'accent', 'swap'),
          pointers: buildPointers(low, i, j, high, 'swap'),
          expression:
            i === j
              ? `i++ (${i}): arr[${i}] (${beforeI}) stays in <= zone`
              : `i++ (${i}): arr[${i}] ↔ arr[${j}]  ⇒  ${beforeI} ↔ ${beforeJ}`,
          expressionTone: 'swap',
          description:
            i === j
              ? `Increment i to ${i} (self-swap on index ${i})`
              : `Increment i to ${i} and swap arr[${i}] ↔ arr[${j}] (${beforeI} ↔ ${beforeJ})`,
          inlineData: {
            low,
            high,
            pivot,
            i,
            j,
            swapText: i === j ? `i = ${i} (same slot)` : `${beforeI} ↔ ${beforeJ}`,
          },
        });
      }
    }

    const p = i + 1;
    const beforeP = work[p].value;
    const beforeHigh = work[high].value;
    if (p !== high) {
      const temp = work[p];
      work[p] = work[high];
      work[high] = temp;
      swapsCount += 1;
    }
    sortedSet.add(p);

    pushStep({
      action: 'swap',
      lineKey: 'place_pivot',
      comparing: null,
      swapping: p === high ? [p] : [p, high],
      accentIndices: [],
      flipRange: null,
      activeRange: { ...rangeBracket, tone: 'swap' },
      variables: buildVariables(low, high, pivot, i, null, null, 'swap'),
      pointers: buildPointers(low, i, null, p, 'none', 'swap'),
      expression:
        p === high
          ? `arr[${p}] (${beforeHigh}) is already at final pivot index ${p}`
          : `arr[${p}] ↔ arr[${high}]  ⇒  place pivot ${beforeHigh} at index ${p}`,
      expressionTone: 'swap',
      description: `Place pivot ${beforeHigh} at final index ${p}`,
      inlineData: {
        low,
        high,
        pivot,
        i,
        p,
        swapText: p === high ? `pivot at ${p}` : `${beforeP} ↔ ${beforeHigh}`,
      },
    });

    pushStep({
      action: 'select',
      lineKey: 'return_p',
      comparing: null,
      swapping: null,
      accentIndices: [p],
      flipRange: null,
      activeRange: rangeBracket,
      variables: buildVariables(low, high, pivot, i, null, null, 'accent'),
      pointers: [{ index: p, label: 'p', tone: 'accent' }],
      expression: `return ${p}  ⇒  pivot ${pivot} locked at index ${p}`,
      expressionTone: 'accent',
      description: `Partition complete: pivot locked at p = ${p}`,
      inlineData: { low, high, pivot, i, p },
    });

    if (low < p - 1) {
      pushStep({
        action: 'outer-loop',
        lineKey: 'recurse_left',
        comparing: null,
        swapping: null,
        accentIndices: [],
        flipRange: null,
        activeRange: { start: low, end: p - 1, label: `left [${low}..${p - 1}]`, tone: 'none' },
        variables: buildVariables(low, p - 1, null, null, null, null),
        pointers: [],
        expression: `quickSort(arr, ${low}, ${p - 1})`,
        expressionTone: 'default',
        description: `Recurse on left subarray [${low}..${p - 1}]`,
        inlineData: { low, high, p, rangeText: `[${low}..${p - 1}]` },
      });
      sortRange(low, p - 1);
    } else if (low === p - 1 && low >= 0 && low < n) {
      sortedSet.add(low);
    }

    if (p + 1 < high) {
      pushStep({
        action: 'outer-loop',
        lineKey: 'recurse_right',
        comparing: null,
        swapping: null,
        accentIndices: [],
        flipRange: null,
        activeRange: { start: p + 1, end: high, label: `right [${p + 1}..${high}]`, tone: 'none' },
        variables: buildVariables(p + 1, high, null, null, null, null),
        pointers: [],
        expression: `quickSort(arr, ${p + 1}, ${high})`,
        expressionTone: 'default',
        description: `Recurse on right subarray [${p + 1}..${high}]`,
        inlineData: { low, high, p, rangeText: `[${p + 1}..${high}]` },
      });
      sortRange(p + 1, high);
    } else if (p + 1 === high && high >= 0 && high < n) {
      sortedSet.add(high);
    }
  };

  sortRange(0, n - 1);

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
    activeRange: null,
    variables: buildVariables(0, n - 1, null, null, null, null),
    pointers: [],
    expression: `Sorted ${n} elements`,
    expressionTone: 'done',
    description: `Array sorted in ${comparisonsCount} comparisons and ${swapsCount} swaps`,
    inlineData: { low: 0, high: n - 1 },
  });

  return steps;
}

export const quickSortAlgorithm: AlgorithmDefinition = {
  id: 'quick-sort',
  name: 'Quick Sort',
  timeComplexity: 'O(n log n)',
  spaceComplexity: 'O(log n)',
  secondaryStatLabel: 'Swaps',
  generateSteps: generateQuickSortSteps,
  implementations: {
    go: goImplementation,
  },
  explanation: {
    tagline:
      'Memilih satu elemen pivot, mempartisi array menjadi elemen <= pivot di kiri dan > pivot di kanan, lalu mengulanginya secara rekursif.',
    overview:
      'Quick Sort menerapkan strategi Divide and Conquer secara in-place. Pada partisi skema Lomuto ini, elemen paling kanan (arr[high]) dipilih sebagai pivot. Pointer j memindai rentang [low..high-1]; setiap elemen yang lebih kecil atau sama dengan pivot ditukar ke zona kiri (pointer i). Di akhir partisi, pivot diletakkan tepat di indeks p = i + 1 sehingga posisi p langsung terkunci permanen.',
    howItWorks: [
      {
        title: 'Pilih pivot (arr[high])',
        detail:
          'Elemen terakhir pada rentang aktif [low..high] dijadikan pivot, sementara batas zona <= pivot dimulai dari i = low - 1.',
      },
      {
        title: 'Partisi dengan pointer j',
        detail:
          'Loop j bergerak dari low hingga high - 1. Jika arr[j] <= pivot, nilai i dinaikkan lalu arr[i] dan arr[j] ditukar.',
      },
      {
        title: 'Kunci posisi pivot di p = i + 1',
        detail:
          'Setelah loop selesai, arr[i+1] ditukar dengan pivot arr[high]. Kini seluruh elemen di kiri p <= pivot dan di kanan p > pivot.',
      },
      {
        title: 'Rekursi kiri dan kanan',
        detail:
          'Panggil quickSort secara terpisah pada sub-array kiri [low..p-1] dan sub-array kanan [p+1..high] hingga semua sub-array berukuran <= 1.',
      },
    ],
    complexity: {
      best: 'O(n log n)',
      average: 'O(n log n)',
      worst: 'O(n²)',
      space: 'O(log n)',
      stable: false,
      inPlace: true,
    },
    notes: [
      'Salah satu algoritma sorting tercepat di dunia nyata karena efisiensi cache dan loop dalamnya yang sangat ringan.',
      'Pemilihan pivot berpengaruh besar: pada skema Lomuto (pivot = elemen terakhir), array yang sudah terurut justru memicu worst-case O(n²).',
      'Tidak stable karena pertukaran jarak jauh selama partisi dapat mengubah urutan relatif elemen bernilai sama.',
    ],
    bigO: {
      summary:
        'Rata-rata bekerja dalam O(n log n) karena tiap partisi membagi masalah menjadi dua bagian, tetapi partisi yang timpang dapat menurunkannya ke O(n²).',
      timeFormula: 'Average: T(n) = 2T(n/2) + O(n)  →  O(n log n)  |  Worst: T(n) = T(n-1) + O(n)  →  O(n²)',
      timeDerivation:
        'Jika pivot membagi array mendekati dua bagian seimbang, kedalaman pohon rekursi adalah log₂ n dan tiap level memindai total n elemen, menghasilkan O(n log n). Namun jika pivot selalu elemen terkecil atau terbesar (seperti pada data sudah terurut dengan pivot akhir), kedalaman rekursi menjadi n level sehingga totalnya n(n - 1) / 2 → O(n²).',
      cases: [
        {
          label: 'Best',
          notation: 'O(n log n)',
          condition: 'Pivot selalu membagi rentang tepat di tengah',
          explanation:
            'Pohon rekursi seimbang sempurna setinggi log₂ n dengan total kerja linear O(n) di setiap level.',
        },
        {
          label: 'Average',
          notation: 'O(n log n)',
          condition: 'Urutan elemen acak',
          explanation:
            'Meskipun pembagian tidak selalu tepat 50:50, rasio pembagian tetap menjaga tinggi pohon logaritmik O(log n).',
        },
        {
          label: 'Worst',
          notation: 'O(n²)',
          condition: 'Array sudah terurut / terbalik dengan pivot akhir (Lomuto)',
          explanation:
            'Setiap partisi hanya mengurangi ukuran masalah sebesar 1 elemen, membentuk n level rekursi dan O(n²) perbandingan.',
        },
      ],
      spaceExplanation:
        'Partisi dilakukan secara in-place di slice arr, namun pemanggilan rekursif memakai call stack sedalam O(log n) pada kasus rata-rata (atau O(n) pada worst-case).',
      growthLabel:
        'Pertumbuhan O(n log n) jauh meninggalkan algoritma O(n²) begitu ukuran n mencapai ratusan ke atas.',
      growthPoints: [
        { n: 10, operations: '~33', note: 'Sedikit lebih cepat atau setara O(n²)' },
        { n: 100, operations: '~664', note: 'Sekitar 7× lebih sedikit dari O(n²)' },
        { n: 1000, operations: '~9.966', note: 'Sekitar 50× lebih cepat dari O(n²)' },
        { n: 10000, operations: '~132.877', note: 'Sekitar 375× lebih hemat operasi dari O(n²)' },
      ],
      describeCurrentRun: (n, comparisons, swaps) =>
        `Array saat ini (n = ${n}): selesai dalam ${comparisons} perbandingan dan ${swaps} swap (estimasi n log₂ n ≈ ${Math.round(n * Math.log2(Math.max(2, n)))}).`,
    },
  },
};
