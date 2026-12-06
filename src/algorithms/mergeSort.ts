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
  'func merge(arr []int, left, mid, right int) {',
  '    tmp := make([]int, 0, right-left+1)',
  '    i, j := left, mid+1',
  '',
  '    for i <= mid && j <= right {',
  '        if arr[i] <= arr[j] {',
  '            tmp = append(tmp, arr[i])',
  '            i++',
  '        } else {',
  '            tmp = append(tmp, arr[j])',
  '            j++',
  '        }',
  '    }',
  '    for i <= mid {',
  '        tmp = append(tmp, arr[i])',
  '        i++',
  '    }',
  '    for j <= right {',
  '        tmp = append(tmp, arr[j])',
  '        j++',
  '    }',
  '    copy(arr[left:right+1], tmp)',
  '}',
  '',
  'func mergeSort(arr []int, left, right int) {',
  '    if left >= right {',
  '        return',
  '    }',
  '    mid := left + (right-left)/2',
  '    mergeSort(arr, left, mid)',
  '    mergeSort(arr, mid+1, right)',
  '    merge(arr, left, mid, right)',
  '}',
];

const GO_LINE_MAP: Record<string, number> = {
  signature: 25,
  compute_mid: 29,
  recurse_left: 30,
  recurse_right: 31,
  call_merge: 32,
  merge_init: 3,
  merge_compare: 6,
  take_left: 7,
  take_right: 10,
  drain_left: 15,
  drain_right: 19,
  copy_back: 22,
  done: 33,
};

function getGoInlineAnnotations(step: SortStep): Record<number, string> {
  const annotations: Record<number, string> = {};
  const data = step.inlineData ?? {};

  if (data.rangeText && (step.lineKey === 'compute_mid' || step.lineKey === 'signature')) {
    annotations[25] = String(data.rangeText);
  }
  if (step.lineKey === 'compute_mid' && data.mid !== undefined) {
    annotations[29] = `mid = ${data.mid}`;
  }
  if (step.lineKey === 'recurse_left' && data.subRange) {
    annotations[30] = String(data.subRange);
  }
  if (step.lineKey === 'recurse_right' && data.subRange) {
    annotations[31] = String(data.subRange);
  }
  if (step.lineKey === 'call_merge' && data.mergeText) {
    annotations[32] = String(data.mergeText);
  }
  if (step.lineKey === 'merge_init' && data.i !== undefined && data.j !== undefined) {
    annotations[3] = `i = ${data.i}, j = ${data.j}`;
  }
  if (step.lineKey === 'merge_compare' && data.compareText) {
    annotations[6] = String(data.compareText);
  }
  if (step.lineKey === 'take_left' && data.tmpText) {
    annotations[7] = String(data.tmpText);
  }
  if (step.lineKey === 'take_right' && data.tmpText) {
    annotations[10] = String(data.tmpText);
  }
  if (step.lineKey === 'drain_left' && data.tmpText) {
    annotations[15] = String(data.tmpText);
  }
  if (step.lineKey === 'drain_right' && data.tmpText) {
    annotations[19] = String(data.tmpText);
  }
  if (step.lineKey === 'copy_back' && data.copyText) {
    annotations[22] = String(data.copyText);
  }
  if (step.lineKey === 'done') {
    annotations[33] = 'sorted';
  }

  return annotations;
}

const goImplementation: CodeImplementation = {
  language: 'go',
  filename: 'merge_sort.go',
  lines: GO_SOURCE_LINES,
  lineMap: GO_LINE_MAP,
  getInlineAnnotations: getGoInlineAnnotations,
};

function cloneArray(items: ArrayElement[]): ArrayElement[] {
  return items.map((item) => ({ ...item }));
}

function formatTmp(tmp: ArrayElement[]): string {
  return `[${tmp.map((item) => item.value).join(', ')}]`;
}

function rangeIndices(start: number, end: number): number[] {
  return Array.from({ length: end - start + 1 }, (_, offset) => start + offset);
}

function buildVariables(
  left: number | null,
  right: number | null,
  mid: number | null,
  i: number | null,
  j: number | null,
  arrI: number | null,
  arrJ: number | null,
  iHighlight: HighlightTone = 'none',
  jHighlight: HighlightTone = 'none',
): WatchVariable[] {
  return [
    {
      name: 'range',
      value: left !== null && right !== null ? `${left}..${right}` : null,
    },
    { name: 'mid', value: mid },
    { name: 'i', value: i },
    { name: 'j', value: j },
    {
      name: 'arr[i]',
      subtitle: i !== null ? `arr[${i}]` : undefined,
      value: arrI,
      highlight: iHighlight,
    },
    {
      name: 'arr[j]',
      subtitle: j !== null ? `arr[${j}]` : undefined,
      value: arrJ,
      highlight: jHighlight,
    },
  ];
}

function buildMergePointers(
  i: number | null,
  mid: number,
  j: number | null,
  right: number,
  iTone: HighlightTone = 'none',
  jTone: HighlightTone = 'none',
): PointerMarker[] {
  const markers: PointerMarker[] = [];
  if (i !== null && i <= mid) {
    markers.push({ index: i, label: 'i', tone: iTone });
  }
  if (j !== null && j <= right) {
    markers.push({ index: j, label: 'j', tone: jTone });
  }
  return markers;
}

export function generateMergeSortSteps(values: number[]): SortStep[] {
  const work: ArrayElement[] = values.map((value, idx) => ({ id: idx, value }));
  const n = work.length;
  const sortedSet = new Set<number>();
  const steps: SortStep[] = [];
  let comparisonsCount = 0;
  let writesCount = 0;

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
      swapsCount: writesCount,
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
    variables: buildVariables(0, Math.max(0, n - 1), null, null, null, null, null),
    pointers: [],
    expression: `mergeSort(arr, 0, ${Math.max(0, n - 1)})`,
    expressionTone: 'default',
    description: `Enter mergeSort on range [0..${Math.max(0, n - 1)}]`,
    inlineData: { rangeText: `0..${Math.max(0, n - 1)}` },
  });

  const sortRange = (left: number, right: number) => {
    if (left >= right) {
      return;
    }

    const mid = left + Math.floor((right - left) / 2);
    const splitBracket: ActiveRange = {
      start: left,
      end: right,
      label: `split [${left}..${right}]`,
      tone: 'none',
    };

    pushStep({
      action: 'init',
      lineKey: 'compute_mid',
      comparing: null,
      swapping: null,
      accentIndices: [],
      flipRange: null,
      activeRange: splitBracket,
      variables: buildVariables(left, right, mid, null, null, null, null),
      pointers: [{ index: mid, label: 'mid', tone: 'accent' }],
      expression: `mid := ${left} + (${right} - ${left}) / 2  ⇒  ${mid}`,
      expressionTone: 'default',
      description: `Split [${left}..${right}] at mid = ${mid}`,
      inlineData: { mid, rangeText: `${left}..${right}` },
    });

    if (left < mid) {
      pushStep({
        action: 'outer-loop',
        lineKey: 'recurse_left',
        comparing: null,
        swapping: null,
        accentIndices: [],
        flipRange: null,
        activeRange: { start: left, end: mid, label: `left [${left}..${mid}]`, tone: 'none' },
        variables: buildVariables(left, mid, null, null, null, null, null),
        pointers: [],
        expression: `mergeSort(arr, ${left}, ${mid})`,
        expressionTone: 'default',
        description: `Sort left half [${left}..${mid}]`,
        inlineData: { subRange: `[${left}..${mid}]` },
      });
      sortRange(left, mid);
    }

    if (mid + 1 < right) {
      pushStep({
        action: 'outer-loop',
        lineKey: 'recurse_right',
        comparing: null,
        swapping: null,
        accentIndices: [],
        flipRange: null,
        activeRange: { start: mid + 1, end: right, label: `right [${mid + 1}..${right}]`, tone: 'none' },
        variables: buildVariables(mid + 1, right, null, null, null, null, null),
        pointers: [],
        expression: `mergeSort(arr, ${mid + 1}, ${right})`,
        expressionTone: 'default',
        description: `Sort right half [${mid + 1}..${right}]`,
        inlineData: { subRange: `[${mid + 1}..${right}]` },
      });
      sortRange(mid + 1, right);
    }

    const mergeBracket: ActiveRange = {
      start: left,
      end: right,
      label: `merge [${left}..${mid} | ${mid + 1}..${right}]`,
      tone: 'accent',
    };

    pushStep({
      action: 'init',
      lineKey: 'call_merge',
      comparing: null,
      swapping: null,
      accentIndices: [],
      flipRange: null,
      activeRange: mergeBracket,
      variables: buildVariables(left, right, mid, null, null, null, null),
      pointers: [],
      expression: `merge(arr, ${left}, ${mid}, ${right})`,
      expressionTone: 'accent',
      description: `Merge sorted halves [${left}..${mid}] and [${mid + 1}..${right}]`,
      inlineData: { mergeText: `[${left}..${mid}] + [${mid + 1}..${right}]` },
    });

    const tmp: ArrayElement[] = [];
    let i = left;
    let j = mid + 1;

    pushStep({
      action: 'init',
      lineKey: 'merge_init',
      comparing: null,
      swapping: null,
      accentIndices: [],
      flipRange: null,
      activeRange: mergeBracket,
      variables: buildVariables(
        left,
        right,
        mid,
        i,
        j,
        work[i].value,
        work[j].value,
      ),
      pointers: buildMergePointers(i, mid, j, right),
      expression: `i = ${i}, j = ${j}, tmp = []`,
      expressionTone: 'default',
      description: `Initialize merge pointers i = ${i}, j = ${j}`,
      inlineData: { i, j },
    });

    while (i <= mid && j <= right) {
      const valI = work[i].value;
      const valJ = work[j].value;
      const pickLeft = valI <= valJ;
      comparisonsCount += 1;

      pushStep({
        action: 'compare',
        lineKey: 'merge_compare',
        comparing: [i, j],
        swapping: null,
        accentIndices: [],
        flipRange: null,
        activeRange: { ...mergeBracket, tone: 'compare' },
        variables: buildVariables(
          left,
          right,
          mid,
          i,
          j,
          valI,
          valJ,
          'compare',
          'compare',
        ),
        pointers: buildMergePointers(i, mid, j, right, 'compare', 'compare'),
        expression: `arr[${i}] <= arr[${j}]  ⇒  ${valI} <= ${valJ}  ⇒  ${pickLeft ? 'true (take left)' : 'false (take right)'}`,
        expressionTone: 'compare',
        description: `Compare arr[${i}] (${valI}) <= arr[${j}] (${valJ}) → take ${pickLeft ? valI : valJ}`,
        inlineData: {
          i,
          j,
          compareText: `${valI} <= ${valJ} → ${pickLeft ? 'true' : 'false'}`,
        },
      });

      if (pickLeft) {
        tmp.push(work[i]);
        const pickedIdx = i;
        i += 1;

        pushStep({
          action: 'select',
          lineKey: 'take_left',
          comparing: null,
          swapping: null,
          accentIndices: [pickedIdx],
          flipRange: null,
          activeRange: mergeBracket,
          variables: buildVariables(
            left,
            right,
            mid,
            i <= mid ? i : null,
            j <= right ? j : null,
            i <= mid ? work[i].value : null,
            j <= right ? work[j].value : null,
            'accent',
          ),
          pointers: buildMergePointers(i, mid, j, right),
          expression: `tmp = ${formatTmp(tmp)}  (appended arr[${pickedIdx}] = ${valI})`,
          expressionTone: 'accent',
          description: `Append ${valI} from left half to tmp`,
          inlineData: { tmpText: `tmp = ${formatTmp(tmp)}` },
        });
      } else {
        tmp.push(work[j]);
        const pickedIdx = j;
        j += 1;

        pushStep({
          action: 'select',
          lineKey: 'take_right',
          comparing: null,
          swapping: null,
          accentIndices: [pickedIdx],
          flipRange: null,
          activeRange: mergeBracket,
          variables: buildVariables(
            left,
            right,
            mid,
            i <= mid ? i : null,
            j <= right ? j : null,
            i <= mid ? work[i].value : null,
            j <= right ? work[j].value : null,
            'none',
            'accent',
          ),
          pointers: buildMergePointers(i, mid, j, right),
          expression: `tmp = ${formatTmp(tmp)}  (appended arr[${pickedIdx}] = ${valJ})`,
          expressionTone: 'accent',
          description: `Append ${valJ} from right half to tmp`,
          inlineData: { tmpText: `tmp = ${formatTmp(tmp)}` },
        });
      }
    }

    while (i <= mid) {
      const valI = work[i].value;
      const pickedIdx = i;
      tmp.push(work[i]);
      i += 1;

      pushStep({
        action: 'select',
        lineKey: 'drain_left',
        comparing: null,
        swapping: null,
        accentIndices: [pickedIdx],
        flipRange: null,
        activeRange: mergeBracket,
        variables: buildVariables(
          left,
          right,
          mid,
          i <= mid ? i : null,
          null,
          i <= mid ? work[i].value : null,
          null,
          'accent',
        ),
        pointers: buildMergePointers(i, mid, j, right),
        expression: `Drain left: tmp = ${formatTmp(tmp)}`,
        expressionTone: 'accent',
        description: `Copy remaining left element ${valI} to tmp`,
        inlineData: { tmpText: `tmp = ${formatTmp(tmp)}` },
      });
    }

    while (j <= right) {
      const valJ = work[j].value;
      const pickedIdx = j;
      tmp.push(work[j]);
      j += 1;

      pushStep({
        action: 'select',
        lineKey: 'drain_right',
        comparing: null,
        swapping: null,
        accentIndices: [pickedIdx],
        flipRange: null,
        activeRange: mergeBracket,
        variables: buildVariables(
          left,
          right,
          mid,
          null,
          j <= right ? j : null,
          null,
          j <= right ? work[j].value : null,
          'none',
          'accent',
        ),
        pointers: buildMergePointers(i, mid, j, right),
        expression: `Drain right: tmp = ${formatTmp(tmp)}`,
        expressionTone: 'accent',
        description: `Copy remaining right element ${valJ} to tmp`,
        inlineData: { tmpText: `tmp = ${formatTmp(tmp)}` },
      });
    }

    for (let k = 0; k < tmp.length; k++) {
      work[left + k] = tmp[k];
    }
    writesCount += tmp.length;

    if (left === 0 && right === n - 1) {
      for (let idx = 0; idx < n; idx++) {
        sortedSet.add(idx);
      }
    }

    pushStep({
      action: 'write',
      lineKey: 'copy_back',
      comparing: null,
      swapping: rangeIndices(left, right),
      accentIndices: [],
      flipRange: null,
      activeRange: {
        start: left,
        end: right,
        label: `merged [${left}..${right}]`,
        tone: 'swap',
      },
      variables: buildVariables(left, right, mid, null, null, null, null),
      pointers: [],
      expression: `copy(arr[${left}:${right + 1}], tmp)  ⇒  ${formatTmp(tmp)}`,
      expressionTone: 'swap',
      description: `Write merged buffer ${formatTmp(tmp)} back to arr[${left}..${right}]`,
      inlineData: { copyText: `arr[${left}..${right}] ← ${formatTmp(tmp)}` },
    });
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
    variables: buildVariables(0, Math.max(0, n - 1), null, null, null, null, null),
    pointers: [],
    expression: `Sorted ${n} elements`,
    expressionTone: 'done',
    description: `Array sorted in ${comparisonsCount} comparisons and ${writesCount} buffer writes`,
    inlineData: {},
  });

  return steps;
}

export const mergeSortAlgorithm: AlgorithmDefinition = {
  id: 'merge-sort',
  name: 'Merge Sort',
  timeComplexity: 'O(n log n)',
  spaceComplexity: 'O(n)',
  secondaryStatLabel: 'Writes',
  generateSteps: generateMergeSortSteps,
  implementations: {
    go: goImplementation,
  },
  explanation: {
    tagline:
      'Membagi array menjadi dua bagian secara rekursif hingga ukuran 1, lalu menggabungkannya kembali dalam keadaan terurut.',
    overview:
      'Merge Sort adalah algoritma Divide and Conquer murni yang menjamin waktu eksekusi O(n log n) di semua kasus serta bersifat stable. Array terus dibelah dua pada titik tengah mid hingga tersisa sub-array tunggal (yang otomatis terurut), lalu fungsi merge menyatukan dua potongan terurut menjadi satu slice sementara tmp sebelum menyalinnya kembali ke arr.',
    howItWorks: [
      {
        title: 'Belah dua di titik tengah (mid)',
        detail:
          'Selama left < right, hitung mid = left + (right - left) / 2 lalu bagi rentang menjadi [left..mid] dan [mid+1..right].',
      },
      {
        title: 'Urutkan kiri dan kanan secara rekursif',
        detail:
          'Proses pembelahan berlanjut sampai mencapai base case sub-array berjumlah 1 elemen.',
      },
      {
        title: 'Gabungkan ke buffer tmp (two pointers i & j)',
        detail:
          'Bandingkan arr[i] <= arr[j] dari kedua belahan. Nilai yang lebih kecil dimasukkan ke tmp (penggunaan <= menjaga sifat stable).',
      },
      {
        title: 'Salin sisa & copy kembali ke arr',
        detail:
          'Sisa elemen di belahan kiri atau kanan ditambahkan ke tmp, lalu seluruh isi tmp disalin kembali ke arr[left:right+1].',
      },
    ],
    complexity: {
      best: 'O(n log n)',
      average: 'O(n log n)',
      worst: 'O(n log n)',
      space: 'O(n)',
      stable: true,
      inPlace: false,
    },
    notes: [
      'Menjamin kompleksitas waktu O(n log n) di semua skenario (tidak pernah jatuh ke O(n²)) dan bersifat stable.',
      'Kekurangannya terletak pada kebutuhan memori tambahan O(n) untuk menampung buffer sementara tmp saat proses penggabungan.',
      'Sangat cocok untuk mengurutkan linked list (bisa dilakukan tanpa extra array) maupun external sorting untuk file besar di disk.',
    ],
    bigO: {
      summary:
        'Pembelahan seimbang menghasilkan pohon rekursi setinggi log₂ n yang selalu konsisten O(n log n), dengan kompromi ruang ekstra O(n).',
      timeFormula: 'T(n) = 2T(n / 2) + O(n)  →  O(n log n)  (Best, Average, Worst)',
      timeDerivation:
        'Karena array selalu dibelah tepat di tengah (mid), kedalaman pohon rekursi selalu ⌈log₂ n⌉ level. Pada setiap level, fungsi merge memproses total maksimal n elemen dalam satu sapuan linear, sehingga total waktu di semua kondisi selalu O(n log n).',
      cases: [
        {
          label: 'Best',
          notation: 'O(n log n)',
          condition: 'Array sudah terurut menaik',
          explanation:
            'Merge Sort tetap membelah array hingga elemen tunggal dan menggabungkannya kembali; setiap merge hanya menghabiskan satu sisi setengah panjangnya.',
        },
        {
          label: 'Average',
          notation: 'O(n log n)',
          condition: 'Urutan elemen acak',
          explanation:
            'Kedalaman pembelahan dan total penyalinan buffer selalu seragam O(n log n).',
        },
        {
          label: 'Worst',
          notation: 'O(n log n)',
          condition: 'Susunan memicu perbandingan maksimal di tiap merge',
          explanation:
            'Setiap panggilan merge membandingkan hampir seluruh elemen dari kedua belahan (m + k - 1 perbandingan), namun batas asimtotiknya tetap kokoh di O(n log n).',
        },
      ],
      spaceExplanation:
        'Fungsi merge mengalokasikan slice sementara tmp berukuran hingga n elemen, ditambah call stack rekursi sedalam O(log n). Total memori tambahan adalah O(n).',
      growthLabel:
        'Pertumbuhan waktu O(n log n) sangat stabil, diimbangi alokasi memori tambahan linear O(n).',
      growthPoints: [
        { n: 10, operations: '~34', note: 'Butuh ruang ekstra ~10 elemen' },
        { n: 100, operations: '~664', note: 'Jauh lebih konsisten dibanding Quick Sort pada input terurut' },
        { n: 1000, operations: '~9.966', note: 'Stabil dan tetap menjaga urutan elemen kembar' },
        { n: 10000, operations: '~132.877', note: 'Ideal bila kestabilan & jaminan O(n log n) diutamakan' },
      ],
      describeCurrentRun: (n, comparisons, writes) =>
        `Array saat ini (n = ${n}): ${comparisons} perbandingan dan ${writes} penulisan buffer untuk menggabungkan semua sub-array.`,
    },
  },
};
