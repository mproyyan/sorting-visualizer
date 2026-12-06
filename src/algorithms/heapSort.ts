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
  'func heapify(arr []int, size, root int) {',
  '    for {',
  '        largest := root',
  '        left, right := 2*root+1, 2*root+2',
  '        if left < size && arr[left] > arr[largest] {',
  '            largest = left',
  '        }',
  '        if right < size && arr[right] > arr[largest] {',
  '            largest = right',
  '        }',
  '        if largest == root {',
  '            break',
  '        }',
  '        arr[root], arr[largest] = arr[largest], arr[root]',
  '        root = largest',
  '    }',
  '}',
  '',
  'func heapSort(arr []int) {',
  '    n := len(arr)',
  '',
  '    for i := n/2 - 1; i >= 0; i-- {',
  '        heapify(arr, n, i)',
  '    }',
  '    for i := n - 1; i > 0; i-- {',
  '        arr[0], arr[i] = arr[i], arr[0]',
  '        heapify(arr, i, 0)',
  '    }',
  '}',
];

const GO_LINE_MAP: Record<string, number> = {
  signature: 19,
  init_n: 20,
  build_loop: 22,
  build_heapify: 23,
  extract_loop: 25,
  extract_swap: 26,
  extract_heapify: 27,
  sift_init: 3,
  compare_left: 5,
  set_left: 6,
  compare_right: 8,
  set_right: 9,
  sift_break: 12,
  sift_swap: 14,
  done: 29,
};

function getGoInlineAnnotations(step: SortStep): Record<number, string> {
  const annotations: Record<number, string> = {};
  const data = step.inlineData ?? {};

  if (data.n !== null && data.n !== undefined && step.lineKey !== 'signature') {
    annotations[20] = `n = ${data.n}`;
  }
  if (step.lineKey === 'build_loop' && data.i !== undefined) {
    annotations[22] = `i = ${data.i}`;
  }
  if (step.lineKey === 'build_heapify' && data.root !== undefined) {
    annotations[23] = `size = ${data.size}, root = ${data.root}`;
  }
  if (step.lineKey === 'extract_loop' && data.i !== undefined) {
    annotations[25] = `i = ${data.i}`;
  }
  if (step.lineKey === 'extract_swap' && data.swapText) {
    annotations[26] = String(data.swapText);
  }
  if (step.lineKey === 'extract_heapify' && data.size !== undefined) {
    annotations[27] = `size = ${data.size}, root = 0`;
  }
  if (data.root !== null && data.root !== undefined && data.largest !== null && data.largest !== undefined) {
    annotations[3] = `largest = ${data.largest}`;
  }
  if (data.left !== null && data.left !== undefined && data.right !== null && data.right !== undefined) {
    annotations[4] = `L = ${data.left}, R = ${data.right}`;
  }
  if (step.lineKey === 'compare_left' && data.compareText) {
    annotations[5] = String(data.compareText);
  }
  if (step.lineKey === 'set_left' && data.largest !== undefined) {
    annotations[6] = `largest ← ${data.largest}`;
  }
  if (step.lineKey === 'compare_right' && data.compareText) {
    annotations[8] = String(data.compareText);
  }
  if (step.lineKey === 'set_right' && data.largest !== undefined) {
    annotations[9] = `largest ← ${data.largest}`;
  }
  if (step.lineKey === 'sift_break') {
    annotations[12] = 'heap property ok';
  }
  if (step.lineKey === 'sift_swap' && data.swapText) {
    annotations[14] = String(data.swapText);
  }
  if (step.lineKey === 'done') {
    annotations[29] = 'sorted';
  }

  return annotations;
}

const goImplementation: CodeImplementation = {
  language: 'go',
  filename: 'heap_sort.go',
  lines: GO_SOURCE_LINES,
  lineMap: GO_LINE_MAP,
  getInlineAnnotations: getGoInlineAnnotations,
};

function cloneArray(items: ArrayElement[]): ArrayElement[] {
  return items.map((item) => ({ ...item }));
}

function buildVariables(
  size: number | null,
  root: number | null,
  largest: number | null,
  left: number | null,
  right: number | null,
  largestVal: number | null,
  rootHighlight: HighlightTone = 'none',
  largestHighlight: HighlightTone = 'none',
): WatchVariable[] {
  return [
    { name: 'size', value: size },
    { name: 'root', value: root, highlight: rootHighlight },
    { name: 'largest', value: largest, highlight: largestHighlight },
    { name: 'left', value: left },
    { name: 'right', value: right },
    {
      name: 'arr[largest]',
      subtitle: largest !== null ? `arr[${largest}]` : undefined,
      value: largestVal,
      highlight: largestHighlight,
    },
  ];
}

function buildHeapPointers(
  size: number,
  root: number | null,
  left: number | null,
  right: number | null,
  rootTone: HighlightTone = 'accent',
  leftTone: HighlightTone = 'none',
  rightTone: HighlightTone = 'none',
): PointerMarker[] {
  const markers: PointerMarker[] = [];
  if (root !== null) {
    markers.push({ index: root, label: 'root', tone: rootTone });
  }
  if (left !== null && left < size) {
    markers.push({ index: left, label: 'L', tone: leftTone });
  }
  if (right !== null && right < size) {
    markers.push({ index: right, label: 'R', tone: rightTone });
  }
  return markers;
}

export function generateHeapSortSteps(values: number[]): SortStep[] {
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

  const siftDown = (size: number, startRoot: number, heapBracket: ActiveRange) => {
    let root = startRoot;

    while (true) {
      let largest = root;
      const left = 2 * root + 1;
      const right = 2 * root + 2;

      pushStep({
        action: 'select',
        lineKey: 'sift_init',
        comparing: null,
        swapping: null,
        accentIndices: [root],
        flipRange: null,
        activeRange: heapBracket,
        variables: buildVariables(
          size,
          root,
          largest,
          left < size ? left : null,
          right < size ? right : null,
          work[largest].value,
          'accent',
          'accent',
        ),
        pointers: buildHeapPointers(size, root, left, right),
        expression: `root = ${root}, left = ${left}, right = ${right}`,
        expressionTone: 'accent',
        description: `Heapify node root = ${root} (value ${work[root].value}) in heap size ${size}`,
        inlineData: { n, size, root, largest, left, right },
      });

      if (left < size) {
        const leftVal = work[left].value;
        const largestVal = work[largest].value;
        const leftBigger = leftVal > largestVal;
        comparisonsCount += 1;

        pushStep({
          action: 'compare',
          lineKey: 'compare_left',
          comparing: [left, largest],
          swapping: null,
          accentIndices: [root],
          flipRange: null,
          activeRange: heapBracket,
          variables: buildVariables(
            size,
            root,
            largest,
            left,
            right < size ? right : null,
            largestVal,
            'none',
            'compare',
          ),
          pointers: buildHeapPointers(size, root, left, right, 'compare', 'compare'),
          expression: `arr[${left}] > arr[${largest}]  ⇒  ${leftVal} > ${largestVal}  ⇒  ${leftBigger ? 'true' : 'false'}`,
          expressionTone: leftBigger ? 'compare' : 'default',
          description: `Compare left child arr[${left}] (${leftVal}) > arr[${largest}] (${largestVal}) → ${leftBigger ? 'true' : 'false'}`,
          inlineData: {
            n,
            size,
            root,
            largest,
            left,
            right,
            compareText: `${leftVal} > ${largestVal} → ${leftBigger ? 'true' : 'false'}`,
          },
        });

        if (leftBigger) {
          largest = left;
          pushStep({
            action: 'select',
            lineKey: 'set_left',
            comparing: null,
            swapping: null,
            accentIndices: [largest],
            flipRange: null,
            activeRange: heapBracket,
            variables: buildVariables(
              size,
              root,
              largest,
              left,
              right < size ? right : null,
              work[largest].value,
              'none',
              'accent',
            ),
            pointers: buildHeapPointers(size, root, left, right, 'none', 'accent'),
            expression: `largest = ${left}  ⇒  arr[${left}] = ${work[largest].value}`,
            expressionTone: 'accent',
            description: `Set largest = ${left} (value ${work[largest].value})`,
            inlineData: { n, size, root, largest, left, right },
          });
        }
      }

      if (right < size) {
        const rightVal = work[right].value;
        const largestVal = work[largest].value;
        const rightBigger = rightVal > largestVal;
        comparisonsCount += 1;

        pushStep({
          action: 'compare',
          lineKey: 'compare_right',
          comparing: [right, largest],
          swapping: null,
          accentIndices: [largest],
          flipRange: null,
          activeRange: heapBracket,
          variables: buildVariables(
            size,
            root,
            largest,
            left < size ? left : null,
            right,
            largestVal,
            'none',
            'compare',
          ),
          pointers: buildHeapPointers(
            size,
            root,
            left,
            right,
            largest === root ? 'compare' : 'none',
            largest === left ? 'compare' : 'none',
            'compare',
          ),
          expression: `arr[${right}] > arr[${largest}]  ⇒  ${rightVal} > ${largestVal}  ⇒  ${rightBigger ? 'true' : 'false'}`,
          expressionTone: rightBigger ? 'compare' : 'default',
          description: `Compare right child arr[${right}] (${rightVal}) > arr[${largest}] (${largestVal}) → ${rightBigger ? 'true' : 'false'}`,
          inlineData: {
            n,
            size,
            root,
            largest,
            left,
            right,
            compareText: `${rightVal} > ${largestVal} → ${rightBigger ? 'true' : 'false'}`,
          },
        });

        if (rightBigger) {
          largest = right;
          pushStep({
            action: 'select',
            lineKey: 'set_right',
            comparing: null,
            swapping: null,
            accentIndices: [largest],
            flipRange: null,
            activeRange: heapBracket,
            variables: buildVariables(
              size,
              root,
              largest,
              left < size ? left : null,
              right,
              work[largest].value,
              'none',
              'accent',
            ),
            pointers: buildHeapPointers(size, root, left, right, 'none', 'none', 'accent'),
            expression: `largest = ${right}  ⇒  arr[${right}] = ${work[largest].value}`,
            expressionTone: 'accent',
            description: `Set largest = ${right} (value ${work[largest].value})`,
            inlineData: { n, size, root, largest, left, right },
          });
        }
      }

      if (largest === root) {
        pushStep({
          action: 'init',
          lineKey: 'sift_break',
          comparing: null,
          swapping: null,
          accentIndices: [root],
          flipRange: null,
          activeRange: heapBracket,
          variables: buildVariables(
            size,
            root,
            largest,
            left < size ? left : null,
            right < size ? right : null,
            work[largest].value,
          ),
          pointers: [{ index: root, label: 'root', tone: 'none' }],
          expression: `largest == root (${root})  ⇒  max-heap property satisfied`,
          expressionTone: 'default',
          description: `Node ${root} satisfies max-heap property, stop sifting`,
          inlineData: { n, size, root, largest },
        });
        break;
      }

      const beforeRoot = work[root].value;
      const beforeLargest = work[largest].value;
      const temp = work[root];
      work[root] = work[largest];
      work[largest] = temp;
      swapsCount += 1;

      pushStep({
        action: 'swap',
        lineKey: 'sift_swap',
        comparing: null,
        swapping: [root, largest],
        accentIndices: [],
        flipRange: null,
        activeRange: heapBracket,
        variables: buildVariables(
          size,
          root,
          largest,
          left < size ? left : null,
          right < size ? right : null,
          work[largest].value,
          'swap',
          'swap',
        ),
        pointers: [
          { index: root, label: 'root', tone: 'swap' },
          { index: largest, label: 'max', tone: 'swap' },
        ],
        expression: `arr[${root}] ↔ arr[${largest}]  ⇒  ${beforeRoot} ↔ ${beforeLargest}`,
        expressionTone: 'swap',
        description: `Swap arr[${root}] (${beforeRoot}) and arr[${largest}] (${beforeLargest})`,
        inlineData: {
          n,
          size,
          root,
          largest,
          swapText: `${beforeRoot} ↔ ${beforeLargest}`,
        },
      });

      root = largest;
    }
  };

  pushStep({
    action: 'start',
    lineKey: 'signature',
    comparing: null,
    swapping: null,
    accentIndices: [],
    flipRange: null,
    activeRange: null,
    variables: buildVariables(null, null, null, null, null, null),
    pointers: [],
    expression: 'Waiting for step execution',
    expressionTone: 'default',
    description: `Enter heapSort with ${n} elements`,
    inlineData: {},
  });

  pushStep({
    action: 'init',
    lineKey: 'init_n',
    comparing: null,
    swapping: null,
    accentIndices: [],
    flipRange: null,
    activeRange: null,
    variables: buildVariables(n, null, null, null, null, null),
    pointers: [],
    expression: `n := len(arr)  ⇒  ${n}`,
    expressionTone: 'default',
    description: `Initialize array length n = ${n}`,
    inlineData: { n },
  });

  const buildBracket: ActiveRange = {
    start: 0,
    end: Math.max(0, n - 1),
    label: `build max-heap [0..${Math.max(0, n - 1)}]`,
    tone: 'accent',
  };

  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    pushStep({
      action: 'outer-loop',
      lineKey: 'build_loop',
      comparing: null,
      swapping: null,
      accentIndices: [i],
      flipRange: null,
      activeRange: buildBracket,
      variables: buildVariables(n, i, null, null, null, null, 'accent'),
      pointers: [{ index: i, label: 'i', tone: 'accent' }],
      expression: `Build max-heap: subtree root i = ${i}`,
      expressionTone: 'default',
      description: `Build heap: sift down subtree rooted at i = ${i}`,
      inlineData: { n, i },
    });

    pushStep({
      action: 'init',
      lineKey: 'build_heapify',
      comparing: null,
      swapping: null,
      accentIndices: [i],
      flipRange: null,
      activeRange: buildBracket,
      variables: buildVariables(n, i, null, null, null, null, 'accent'),
      pointers: [{ index: i, label: 'root', tone: 'accent' }],
      expression: `heapify(arr, ${n}, ${i})`,
      expressionTone: 'default',
      description: `Call heapify(arr, size=${n}, root=${i})`,
      inlineData: { n, size: n, root: i },
    });

    siftDown(n, i, buildBracket);
  }

  for (let i = n - 1; i > 0; i--) {
    const extractBracket: ActiveRange = {
      start: 0,
      end: i,
      label: `heap [0..${i}]`,
      tone: 'none',
    };

    pushStep({
      action: 'outer-loop',
      lineKey: 'extract_loop',
      comparing: null,
      swapping: null,
      accentIndices: [0],
      flipRange: null,
      activeRange: extractBracket,
      variables: buildVariables(i + 1, 0, null, null, null, work[0].value, 'accent'),
      pointers: [
        { index: 0, label: 'max', tone: 'accent' },
        { index: i, label: 'i', tone: 'none' },
      ],
      expression: `Extract max arr[0] (${work[0].value}) into index ${i}`,
      expressionTone: 'default',
      description: `Move heap root arr[0] (${work[0].value}) to end index ${i}`,
      inlineData: { n, i },
    });

    const beforeZero = work[0].value;
    const beforeEnd = work[i].value;
    const temp = work[0];
    work[0] = work[i];
    work[i] = temp;
    swapsCount += 1;
    sortedSet.add(i);

    pushStep({
      action: 'swap',
      lineKey: 'extract_swap',
      comparing: null,
      swapping: [0, i],
      accentIndices: [],
      flipRange: null,
      activeRange: extractBracket,
      variables: buildVariables(i, 0, null, null, null, work[0].value, 'swap'),
      pointers: [
        { index: 0, label: '0', tone: 'swap' },
        { index: i, label: 'i', tone: 'swap' },
      ],
      expression: `arr[0] ↔ arr[${i}]  ⇒  ${beforeZero} ↔ ${beforeEnd} (lock ${beforeZero} at ${i})`,
      expressionTone: 'swap',
      description: `Swap arr[0] (${beforeZero}) with arr[${i}] (${beforeEnd}), locking ${beforeZero}`,
      inlineData: { n, i, swapText: `${beforeZero} ↔ ${beforeEnd}` },
    });

    const reducedBracket: ActiveRange = {
      start: 0,
      end: i - 1,
      label: `heap [0..${i - 1}]`,
      tone: 'none',
    };

    pushStep({
      action: 'init',
      lineKey: 'extract_heapify',
      comparing: null,
      swapping: null,
      accentIndices: [0],
      flipRange: null,
      activeRange: reducedBracket,
      variables: buildVariables(i, 0, null, null, null, work[0].value, 'accent'),
      pointers: [{ index: 0, label: 'root', tone: 'accent' }],
      expression: `heapify(arr, ${i}, 0)  ⇒  restore max-heap on [0..${i - 1}]`,
      expressionTone: 'default',
      description: `Restore max-heap on reduced size ${i}`,
      inlineData: { n, size: i, root: 0 },
    });

    siftDown(i, 0, reducedBracket);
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
    activeRange: null,
    variables: buildVariables(n, null, null, null, null, null),
    pointers: [],
    expression: `Sorted ${n} elements`,
    expressionTone: 'done',
    description: `Array sorted in ${comparisonsCount} comparisons and ${swapsCount} swaps`,
    inlineData: { n },
  });

  return steps;
}

export const heapSortAlgorithm: AlgorithmDefinition = {
  id: 'heap-sort',
  name: 'Heap Sort',
  timeComplexity: 'O(n log n)',
  spaceComplexity: 'O(1)',
  secondaryStatLabel: 'Swaps',
  generateSteps: generateHeapSortSteps,
  implementations: {
    go: goImplementation,
  },
  explanation: {
    tagline:
      'Menyusun array menjadi struktur Max-Heap lalu mengekstrak elemen terbesar dari root satu per satu ke ujung kanan.',
    overview:
      'Heap Sort memandang array sebagai pohon biner hampir penuh (binary heap) tanpa membuat node pointer baru: anak kiri dari indeks root berada di 2*root + 1 dan anak kanan di 2*root + 2. Fase pertama membangun Max-Heap sehingga elemen terbesar selalu berada di arr[0]. Fase kedua berulang kali menukar arr[0] ke belakang dan memperbaiki heap (heapify) pada sisa array.',
    howItWorks: [
      {
        title: 'Bangun Max-Heap (Build Heap)',
        detail:
          'Mulai dari node non-daun terakhir (n/2 - 1) mundur hingga 0, panggil heapify agar setiap parent >= kedua anaknya.',
      },
      {
        title: 'Bandingkan parent dengan anak kiri & kanan',
        detail:
          'Di dalam heapify, nilai pada root dibandingkan dengan left (2*root+1) dan right (2*root+2) selama masih dalam batas size.',
      },
      {
        title: 'Turunkan node (sift down)',
        detail:
          'Jika salah satu anak lebih besar, tukar posisinya dengan root dan lanjutkan pemeriksaan ke bawah sampai sifat heap terpenuhi.',
      },
      {
        title: 'Ekstrak maksimum ke ujung kanan',
        detail:
          'Tukar root arr[0] dengan elemen terakhir heap arr[i], kunci indeks i sebagai sorted, lalu heapify ulang rentang [0..i-1].',
      },
    ],
    complexity: {
      best: 'O(n log n)',
      average: 'O(n log n)',
      worst: 'O(n log n)',
      space: 'O(1)',
      stable: false,
      inPlace: true,
    },
    notes: [
      'Menjamin batas waktu terburuk O(n log n) — tidak memiliki skenario worst-case O(n²) seperti Quick Sort standar.',
      'Implementasi heapify iteratif membuat penggunaan memori tambahan benar-benar O(1) tanpa call stack rekursi.',
      'Tidak stable karena pertukaran root dengan ujung heap mengubah urutan relatif elemen bernilai sama.',
    ],
    bigO: {
      summary:
        'Heap Sort memadukan efisiensi waktu O(n log n) yang konsisten di semua kondisi dengan memori tambahan O(1).',
      timeFormula: 'Build Heap: O(n)  +  (n - 1) × Heapify: O(log n)  →  O(n log n)',
      timeDerivation:
        'Fase Build Heap ternyata hanya memakan waktu linear O(n) karena sebagian besar node berada di dekat daun dengan tinggi sift-down sangat kecil. Selanjutnya, terdapat n - 1 kali ekstraksi root yang masing-masing memperbaiki pohon setinggi ⌊log₂ n⌋, sehingga totalnya O(n + n log n) = O(n log n).',
      cases: [
        {
          label: 'Best',
          notation: 'O(n log n)',
          condition: 'Semua elemen berbeda / acak',
          explanation:
            'Meski elemen sudah terurut menaik, membangun Max-Heap tetap membalik susunannya dan setiap ekstraksi masih melalui jalur setinggi log n (hanya jika seluruh nilai identik baru O(n)).',
        },
        {
          label: 'Average',
          notation: 'O(n log n)',
          condition: 'Urutan elemen acak',
          explanation:
            'Setiap ekstraksi rata-rata melakukan sift-down mendekati kedalaman penuh log₂ i.',
        },
        {
          label: 'Worst',
          notation: 'O(n log n)',
          condition: 'Input apa pun',
          explanation:
            'Tinggi binary heap selalu terjaga di ⌊log₂ n⌋ sehingga biaya heapify tidak pernah lebih buruk dari 2 log₂ n perbandingan per ekstraksi.',
        },
      ],
      spaceExplanation:
        'Pohon direpresentasikan secara implisit lewat indeks array (2*root+1 dan 2*root+2) dan heapify ditulis memakai loop iteratif, sehingga ruang tambahan konstan O(1).',
      growthLabel:
        'Waktu eksekusi selalu konsisten O(n log n) tanpa risiko melambat menjadi O(n²).',
      growthPoints: [
        { n: 10, operations: '~40', note: 'Build heap O(n) + ~10 ekstraksi' },
        { n: 100, operations: '~800', note: 'Stabil di bawah 1.000 operasi perbandingan' },
        { n: 1000, operations: '~13.000', note: 'Aman dari worst-case kuadratik' },
        { n: 10000, operations: '~170.000', note: 'Jauh lebih cepat daripada algoritma O(n²)' },
      ],
      describeCurrentRun: (n, comparisons, swaps) =>
        `Array saat ini (n = ${n}): ${comparisons} perbandingan dan ${swaps} swap untuk build heap + ${Math.max(0, n - 1)} ekstraksi.`,
    },
  },
};
