export type AlgorithmKey =
  | 'traversal'
  | 'linear_search'
  | 'binary_search'
  | 'insertion'
  | 'deletion'
  | 'reverse'
  | 'min_max'
  | 'two_pointers'
  | 'sliding_window'
  | 'prefix_sums'
  | 'kadane'
  | 'string_palindrome'
  | 'string_reverse'
  | 'string_sliding_window'
  | 'string_kmp_prefix'
  | 'sll_traversal'
  | 'sll_insert_head'
  | 'sll_reverse'
  | 'sll_fast_slow'
  | 'dll_bidirectional'
  | 'dll_insert_delete'
  | 'dll_lru_move_to_front'
  | 'cll_traversal'
  | 'cll_insert_tail'
  | 'cll_josephus'
  | 'stack_push_pop'
  | 'stack_valid_parens'
  | 'stack_monotonic_nge'
  | 'queue_enqueue_dequeue'
  | 'queue_two_stacks'
  | 'queue_bfs_levels'
  | 'merge_sort'
  | 'quick_sort'
  | 'bubble_sort'
  | 'insertion_sort'
  | 'selection_sort';

export interface ExecutionStep {
  stepIndex: number;
  iteration: number;
  line: number;
  loopCondition: string;
  currentIndex: number | null;
  currentElement: number | string | null;
  pointers: Record<string, number>;
  variables: Record<string, string | number | boolean | null>;
  arrayState: Array<number | string>;
  changedIndices: number[];
  output: string[];
  explanation: string;
}

export interface ExecutionTrace {
  algorithm: AlgorithmKey | 'custom';
  title: string;
  inputSummary: string;
  initialArray: Array<number | string>;
  referenceCode: string;
  mermaidFlowchart: string;
  steps: ExecutionStep[];
  finalResult: string;
}

export interface DryRunInput {
  algorithm: AlgorithmKey;
  array?: number[];
  text?: string;
  target?: number;
  index?: number;
  value?: number;
  windowSize?: number;
}

function buildTraversalTrace(arr: number[]): ExecutionTrace {
  const steps: ExecutionStep[] = [];
  const output: string[] = [];
  const referenceCode = [
    'def traverse_array(arr):',
    '    output = []',
    '    for i in range(len(arr)):',
    '        val = arr[i]',
    '        output.append(val)',
    '    return output',
  ].join('\n');

  steps.push({
    stepIndex: 0,
    iteration: 0,
    line: 2,
    loopCondition: `i < ${arr.length} (not started)`,
    currentIndex: null,
    currentElement: null,
    pointers: {},
    variables: { n: arr.length, i: null, val: null },
    arrayState: [...arr],
    changedIndices: [],
    output: [],
    explanation: `Initialize traversal on array of length ${arr.length}.`,
  });

  for (let i = 0; i < arr.length; i += 1) {
    const val = arr[i];
    output.push(String(val));
    steps.push({
      stepIndex: steps.length,
      iteration: i + 1,
      line: 5,
      loopCondition: `i < ${arr.length} (${i} < ${arr.length} -> true)`,
      currentIndex: i,
      currentElement: val,
      pointers: { i },
      variables: { n: arr.length, i, val },
      arrayState: [...arr],
      changedIndices: [i],
      output: [...output],
      explanation: `Iteration ${i + 1}: read arr[${i}] = ${val} and append to output.`,
    });
  }

  steps.push({
    stepIndex: steps.length,
    iteration: arr.length + 1,
    line: 6,
    loopCondition: `i < ${arr.length} (${arr.length} < ${arr.length} -> false)`,
    currentIndex: null,
    currentElement: null,
    pointers: {},
    variables: { n: arr.length, i: arr.length, val: null },
    arrayState: [...arr],
    changedIndices: [],
    output: [...output],
    explanation: `Loop terminates because i (${arr.length}) == n (${arr.length}). Return output [${output.join(', ')}].`,
  });

  return {
    algorithm: 'traversal',
    title: 'Array Traversal',
    inputSummary: `arr = [${arr.join(', ')}]`,
    initialArray: [...arr],
    referenceCode,
    mermaidFlowchart: `flowchart TD
  A["Start: i = 0"] --> B{"i < len(arr)?"}
  B -- Yes --> C["Read arr[i] & emit"]
  C --> D["i = i + 1"]
  D --> B
  B -- No --> E["Return output"]`,
    steps,
    finalResult: `[${output.join(', ')}]`,
  };
}

function buildBinarySearchTrace(rawArr: number[], target: number): ExecutionTrace {
  const arr = [...rawArr].sort((a, b) => a - b);
  const steps: ExecutionStep[] = [];
  const referenceCode = [
    'def binary_search(arr, target):',
    '    left, right = 0, len(arr) - 1',
    '    while left <= right:',
    '        mid = left + (right - left) // 2',
    '        if arr[mid] == target: return mid',
    '        if arr[mid] < target: left = mid + 1',
    '        else: right = mid - 1',
    '    return -1',
  ].join('\n');

  let left = 0;
  let right = arr.length - 1;
  let foundIndex = -1;
  let iter = 0;

  steps.push({
    stepIndex: 0,
    iteration: 0,
    line: 2,
    loopCondition: `left <= right (${left} <= ${right})`,
    currentIndex: null,
    currentElement: null,
    pointers: arr.length > 0 ? { left, right } : {},
    variables: { target, left, right, mid: null },
    arrayState: [...arr],
    changedIndices: [],
    output: [],
    explanation: `Initialize left = ${left}, right = ${right} searching for target = ${target} in sorted array.`,
  });

  while (left <= right) {
    iter += 1;
    const mid = left + Math.floor((right - left) / 2);
    const val = arr[mid];

    if (val === target) {
      foundIndex = mid;
      steps.push({
        stepIndex: steps.length,
        iteration: iter,
        line: 5,
        loopCondition: `left <= right (${left} <= ${right} -> true)`,
        currentIndex: mid,
        currentElement: val,
        pointers: { left, mid, right },
        variables: { target, left, right, mid, 'arr[mid]': val },
        arrayState: [...arr],
        changedIndices: [mid],
        output: [`Found at index ${mid}`],
        explanation: `mid = ${mid}, arr[${mid}] = ${val} == ${target}. Target found! Return ${mid}.`,
      });
      break;
    }

    if (val < target) {
      const nextLeft = mid + 1;
      steps.push({
        stepIndex: steps.length,
        iteration: iter,
        line: 6,
        loopCondition: `left <= right (${left} <= ${right} -> true)`,
        currentIndex: mid,
        currentElement: val,
        pointers: { left, mid, right },
        variables: { target, left, right, mid, 'arr[mid]': val },
        arrayState: [...arr],
        changedIndices: [mid],
        output: [],
        explanation: `mid = ${mid}, arr[${mid}] = ${val} < ${target}. Discard left half: set left = ${nextLeft}.`,
      });
      left = nextLeft;
    } else {
      const nextRight = mid - 1;
      steps.push({
        stepIndex: steps.length,
        iteration: iter,
        line: 7,
        loopCondition: `left <= right (${left} <= ${right} -> true)`,
        currentIndex: mid,
        currentElement: val,
        pointers: { left, mid, right },
        variables: { target, left, right, mid, 'arr[mid]': val },
        arrayState: [...arr],
        changedIndices: [mid],
        output: [],
        explanation: `mid = ${mid}, arr[${mid}] = ${val} > ${target}. Discard right half: set right = ${nextRight}.`,
      });
      right = nextRight;
    }
  }

  if (foundIndex === -1) {
    steps.push({
      stepIndex: steps.length,
      iteration: iter + 1,
      line: 8,
      loopCondition: `left <= right (${left} <= ${right} -> false)`,
      currentIndex: null,
      currentElement: null,
      pointers: {},
      variables: { target, left, right, mid: null },
      arrayState: [...arr],
      changedIndices: [],
      output: ['Not found (-1)'],
      explanation: `Search interval exhausted (left ${left} > right ${right}). Return -1.`,
    });
  }

  return {
    algorithm: 'binary_search',
    title: 'Binary Search',
    inputSummary: `arr = [${arr.join(', ')}], target = ${target}`,
    initialArray: [...arr],
    referenceCode,
    mermaidFlowchart: `flowchart TD
  A["left = 0, right = n - 1"] --> B{"left <= right?"}
  B -- Yes --> C["mid = left + (right - left) // 2"]
  C --> D{"arr[mid] == target?"}
  D -- Yes --> E["Return mid"]
  D -- No --> F{"arr[mid] < target?"}
  F -- Yes --> G["left = mid + 1"]
  F -- No --> H["right = mid - 1"]
  G --> B
  H --> B
  B -- No --> I["Return -1"]`,
    steps,
    finalResult: foundIndex >= 0 ? `Index ${foundIndex}` : '-1 (Not found)',
  };
}

function buildReverseTrace(rawArr: number[]): ExecutionTrace {
  const arr = [...rawArr];
  const steps: ExecutionStep[] = [];
  const referenceCode = [
    'def reverse_array(arr):',
    '    left, right = 0, len(arr) - 1',
    '    while left < right:',
    '        arr[left], arr[right] = arr[right], arr[left]',
    '        left += 1',
    '        right -= 1',
    '    return arr',
  ].join('\n');

  let left = 0;
  let right = arr.length - 1;
  let iter = 0;

  steps.push({
    stepIndex: 0,
    iteration: 0,
    line: 2,
    loopCondition: `left < right (${left} < ${right})`,
    currentIndex: null,
    currentElement: null,
    pointers: arr.length > 0 ? { left, right } : {},
    variables: { left, right },
    arrayState: [...arr],
    changedIndices: [],
    output: [],
    explanation: `Initialize two pointers at ends: left = ${left}, right = ${right}.`,
  });

  while (left < right) {
    iter += 1;
    const lVal = arr[left];
    const rVal = arr[right];
    arr[left] = rVal;
    arr[right] = lVal;

    steps.push({
      stepIndex: steps.length,
      iteration: iter,
      line: 4,
      loopCondition: `left < right (${left} < ${right} -> true)`,
      currentIndex: left,
      currentElement: arr[left],
      pointers: { left, right },
      variables: { left, right, swapped: `${lVal} <-> ${rVal}` },
      arrayState: [...arr],
      changedIndices: [left, right],
      output: [`Swapped index ${left} and ${right}`],
      explanation: `Swap arr[${left}] (${lVal}) and arr[${right}] (${rVal}), then move left -> ${left + 1}, right -> ${right - 1}.`,
    });

    left += 1;
    right -= 1;
  }

  steps.push({
    stepIndex: steps.length,
    iteration: iter + 1,
    line: 7,
    loopCondition: `left < right (${left} < ${right} -> false)`,
    currentIndex: null,
    currentElement: null,
    pointers: {},
    variables: { left, right },
    arrayState: [...arr],
    changedIndices: [],
    output: [`Result: [${arr.join(', ')}]`],
    explanation: `Pointers met or crossed (left = ${left}, right = ${right}). Reversal complete.`,
  });

  return {
    algorithm: 'reverse',
    title: 'In-Place Array Reversal',
    inputSummary: `arr = [${rawArr.join(', ')}]`,
    initialArray: [...rawArr],
    referenceCode,
    mermaidFlowchart: `flowchart TD
  A["left = 0, right = n - 1"] --> B{"left < right?"}
  B -- Yes --> C["Swap arr[left] and arr[right]"]
  C --> D["left++, right--"]
  D --> B
  B -- No --> E["Return reversed arr"]`,
    steps,
    finalResult: `[${arr.join(', ')}]`,
  };
}

function buildSlidingWindowTrace(arr: number[], kRaw: number): ExecutionTrace {
  const k = Math.max(1, Math.min(kRaw, Math.max(1, arr.length)));
  const steps: ExecutionStep[] = [];
  const referenceCode = [
    'def max_window_sum(arr, k):',
    '    window_sum = sum(arr[:k])',
    '    best = window_sum',
    '    for right in range(k, len(arr)):',
    '        window_sum += arr[right] - arr[right - k]',
    '        best = max(best, window_sum)',
    '    return best',
  ].join('\n');

  let windowSum = 0;
  for (let i = 0; i < Math.min(k, arr.length); i += 1) {
    windowSum += arr[i];
  }
  let best = windowSum;

  steps.push({
    stepIndex: 0,
    iteration: 0,
    line: 3,
    loopCondition: `Initial window [0..${Math.max(0, k - 1)}]`,
    currentIndex: k - 1,
    currentElement: arr[k - 1] ?? null,
    pointers: arr.length > 0 ? { left: 0, right: Math.max(0, k - 1) } : {},
    variables: { k, windowSum, best },
    arrayState: [...arr],
    changedIndices: Array.from({ length: Math.min(k, arr.length) }, (_, idx) => idx),
    output: [`Initial window sum = ${windowSum}`],
    explanation: `Compute sum of first ${k} elements: windowSum = ${windowSum}, best = ${best}.`,
  });

  for (let right = k; right < arr.length; right += 1) {
    const outIdx = right - k;
    windowSum += arr[right] - arr[outIdx];
    best = Math.max(best, windowSum);

    steps.push({
      stepIndex: steps.length,
      iteration: right - k + 1,
      line: 6,
      loopCondition: `right < ${arr.length} (${right} < ${arr.length} -> true)`,
      currentIndex: right,
      currentElement: arr[right],
      pointers: { left: outIdx + 1, right },
      variables: {
        k,
        entering: arr[right],
        leaving: arr[outIdx],
        windowSum,
        best,
      },
      arrayState: [...arr],
      changedIndices: [outIdx, right],
      output: [`Window [${outIdx + 1}..${right}] sum = ${windowSum}`],
      explanation: `Slide window right: add arr[${right}] (${arr[right]}), subtract arr[${outIdx}] (${arr[outIdx]}). windowSum = ${windowSum}, best = ${best}.`,
    });
  }

  steps.push({
    stepIndex: steps.length,
    iteration: Math.max(1, arr.length - k + 1),
    line: 7,
    loopCondition: `right < ${arr.length} (false)`,
    currentIndex: null,
    currentElement: null,
    pointers: {},
    variables: { k, windowSum, best },
    arrayState: [...arr],
    changedIndices: [],
    output: [`Max window sum = ${best}`],
    explanation: `Sliding window complete. Maximum sum of size ${k} is ${best}.`,
  });

  return {
    algorithm: 'sliding_window',
    title: 'Fixed Sliding Window Max Sum',
    inputSummary: `arr = [${arr.join(', ')}], k = ${k}`,
    initialArray: [...arr],
    referenceCode,
    mermaidFlowchart: `flowchart TD
  A["window_sum = sum(arr[:k]), best = window_sum"] --> B{"right < len(arr)?"}
  B -- Yes --> C["window_sum += arr[right] - arr[right - k]"]
  C --> D["best = max(best, window_sum), right++"]
  D --> B
  B -- No --> E["Return best"]`,
    steps,
    finalResult: String(best),
  };
}

function buildLinearSearchTrace(arr: number[], target: number): ExecutionTrace {
  const steps: ExecutionStep[] = [];
  const referenceCode = [
    'def linear_search(arr, target):',
    '    for i in range(len(arr)):',
    '        if arr[i] == target:',
    '            return i',
    '    return -1',
  ].join('\n');

  let found = -1;
  for (let i = 0; i < arr.length; i += 1) {
    const match = arr[i] === target;
    steps.push({
      stepIndex: steps.length,
      iteration: i + 1,
      line: match ? 4 : 3,
      loopCondition: `i < ${arr.length} (${i} < ${arr.length} -> true)`,
      currentIndex: i,
      currentElement: arr[i],
      pointers: { i },
      variables: { target, i, 'arr[i]': arr[i], match },
      arrayState: [...arr],
      changedIndices: [i],
      output: match ? [`Found at index ${i}`] : [],
      explanation: match
        ? `arr[${i}] = ${arr[i]} == ${target}. Match found! Return ${i}.`
        : `arr[${i}] = ${arr[i]} != ${target}. Continue to index ${i + 1}.`,
    });
    if (match) {
      found = i;
      break;
    }
  }

  if (found === -1) {
    steps.push({
      stepIndex: steps.length,
      iteration: arr.length + 1,
      line: 5,
      loopCondition: `i < ${arr.length} (false)`,
      currentIndex: null,
      currentElement: null,
      pointers: {},
      variables: { target, i: arr.length },
      arrayState: [...arr],
      changedIndices: [],
      output: ['Not found (-1)'],
      explanation: `Checked all elements without finding ${target}. Return -1.`,
    });
  }

  return {
    algorithm: 'linear_search',
    title: 'Linear Search',
    inputSummary: `arr = [${arr.join(', ')}], target = ${target}`,
    initialArray: [...arr],
    referenceCode,
    mermaidFlowchart: `flowchart TD
  A["i = 0"] --> B{"i < len(arr)?"}
  B -- Yes --> C{"arr[i] == target?"}
  C -- Yes --> D["Return i"]
  C -- No --> E["i++"]
  E --> B
  B -- No --> F["Return -1"]`,
    steps,
    finalResult: found >= 0 ? `Index ${found}` : '-1',
  };
}

function buildMinMaxTrace(arr: number[]): ExecutionTrace {
  const steps: ExecutionStep[] = [];
  const referenceCode = [
    'def find_min_max(arr):',
    '    min_val = max_val = arr[0]',
    '    for i in range(1, len(arr)):',
    '        if arr[i] < min_val: min_val = arr[i]',
    '        if arr[i] > max_val: max_val = arr[i]',
    '    return min_val, max_val',
  ].join('\n');

  let minVal = arr[0] ?? 0;
  let maxVal = arr[0] ?? 0;

  steps.push({
    stepIndex: 0,
    iteration: 0,
    line: 2,
    loopCondition: 'Initialize from arr[0]',
    currentIndex: arr.length > 0 ? 0 : null,
    currentElement: arr[0] ?? null,
    pointers: arr.length > 0 ? { i: 0 } : {},
    variables: { minVal, maxVal },
    arrayState: [...arr],
    changedIndices: arr.length > 0 ? [0] : [],
    output: [],
    explanation: `Initialize minVal = ${minVal}, maxVal = ${maxVal} from arr[0].`,
  });

  for (let i = 1; i < arr.length; i += 1) {
    const val = arr[i];
    if (val < minVal) minVal = val;
    if (val > maxVal) maxVal = val;
    steps.push({
      stepIndex: steps.length,
      iteration: i,
      line: 5,
      loopCondition: `i < ${arr.length} (${i} < ${arr.length} -> true)`,
      currentIndex: i,
      currentElement: val,
      pointers: { i },
      variables: { i, val, minVal, maxVal },
      arrayState: [...arr],
      changedIndices: [i],
      output: [`min=${minVal}, max=${maxVal}`],
      explanation: `Compare arr[${i}] = ${val}: minVal = ${minVal}, maxVal = ${maxVal}.`,
    });
  }

  return {
    algorithm: 'min_max',
    title: 'Find Minimum & Maximum',
    inputSummary: `arr = [${arr.join(', ')}]`,
    initialArray: [...arr],
    referenceCode,
    mermaidFlowchart: `flowchart TD
  A["min_val = max_val = arr[0]"] --> B{"i < len(arr)?"}
  B -- Yes --> C["Update min_val & max_val"]
  C --> D["i++"]
  D --> B
  B -- No --> E["Return (min_val, max_val)"]`,
    steps,
    finalResult: `min=${minVal}, max=${maxVal}`,
  };
}

function buildPrefixSumsTrace(arr: number[]): ExecutionTrace {
  const prefix = [0];
  const steps: ExecutionStep[] = [];
  const referenceCode = [
    'def build_prefix(arr):',
    '    prefix = [0] * (len(arr) + 1)',
    '    for i in range(len(arr)):',
    '        prefix[i + 1] = prefix[i] + arr[i]',
    '    return prefix',
  ].join('\n');

  steps.push({
    stepIndex: 0,
    iteration: 0,
    line: 2,
    loopCondition: 'Initialize prefix[0] = 0',
    currentIndex: null,
    currentElement: null,
    pointers: {},
    variables: { prefix: '[0]' },
    arrayState: [...arr],
    changedIndices: [],
    output: ['prefix = [0]'],
    explanation: 'Initialize prefix array with leading 0.',
  });

  for (let i = 0; i < arr.length; i += 1) {
    const nextVal = prefix[i] + arr[i];
    prefix.push(nextVal);
    steps.push({
      stepIndex: steps.length,
      iteration: i + 1,
      line: 4,
      loopCondition: `i < ${arr.length} (${i} < ${arr.length} -> true)`,
      currentIndex: i,
      currentElement: arr[i],
      pointers: { i },
      variables: { i, 'arr[i]': arr[i], [`prefix[${i + 1}]`]: nextVal },
      arrayState: [...prefix],
      changedIndices: [i + 1],
      output: [`prefix[${i + 1}] = ${nextVal}`],
      explanation: `prefix[${i + 1}] = prefix[${i}] (${prefix[i]}) + arr[${i}] (${arr[i]}) = ${nextVal}.`,
    });
  }

  return {
    algorithm: 'prefix_sums',
    title: 'Prefix Sums',
    inputSummary: `arr = [${arr.join(', ')}]`,
    initialArray: [...arr],
    referenceCode,
    mermaidFlowchart: `flowchart TD
  A["prefix = [0]"] --> B{"i < len(arr)?"}
  B -- Yes --> C["prefix[i+1] = prefix[i] + arr[i]"]
  C --> D["i++"]
  D --> B
  B -- No --> E["Return prefix"]`,
    steps,
    finalResult: `[${prefix.join(', ')}]`,
  };
}

function buildKadaneTrace(arr: number[]): ExecutionTrace {
  const steps: ExecutionStep[] = [];
  const referenceCode = [
    'def max_subarray(arr):',
    '    current = best = arr[0]',
    '    for i in range(1, len(arr)):',
    '        current = max(arr[i], current + arr[i])',
    '        best = max(best, current)',
    '    return best',
  ].join('\n');

  let current = arr[0] ?? 0;
  let best = arr[0] ?? 0;

  steps.push({
    stepIndex: 0,
    iteration: 0,
    line: 2,
    loopCondition: 'Initialize current = best = arr[0]',
    currentIndex: 0,
    currentElement: arr[0] ?? null,
    pointers: { i: 0 },
    variables: { current, best },
    arrayState: [...arr],
    changedIndices: [0],
    output: [`best = ${best}`],
    explanation: `Start Kadane's algorithm with current = ${current}, best = ${best}.`,
  });

  for (let i = 1; i < arr.length; i += 1) {
    const x = arr[i];
    current = Math.max(x, current + x);
    best = Math.max(best, current);
    steps.push({
      stepIndex: steps.length,
      iteration: i,
      line: 5,
      loopCondition: `i < ${arr.length} (${i} < ${arr.length} -> true)`,
      currentIndex: i,
      currentElement: x,
      pointers: { i },
      variables: { i, 'arr[i]': x, current, best },
      arrayState: [...arr],
      changedIndices: [i],
      output: [`current=${current}, best=${best}`],
      explanation: `At index ${i} (${x}): current = max(${x}, prev + ${x}) = ${current}, best = ${best}.`,
    });
  }

  return {
    algorithm: 'kadane',
    title: "Kadane's Maximum Subarray",
    inputSummary: `arr = [${arr.join(', ')}]`,
    initialArray: [...arr],
    referenceCode,
    mermaidFlowchart: `flowchart TD
  A["current = best = arr[0]"] --> B{"i < len(arr)?"}
  B -- Yes --> C["current = max(arr[i], current + arr[i])"]
  C --> D["best = max(best, current), i++"]
  D --> B
  B -- No --> E["Return best"]`,
    steps,
    finalResult: String(best),
  };
}

function buildTwoPointersDedupTrace(rawArr: number[]): ExecutionTrace {
  const arr = [...rawArr].sort((a, b) => a - b);
  const steps: ExecutionStep[] = [];
  const referenceCode = [
    'def remove_duplicates(arr):',
    '    write = 1',
    '    for read in range(1, len(arr)):',
    '        if arr[read] != arr[write - 1]:',
    '            arr[write] = arr[read]',
    '            write += 1',
    '    return write',
  ].join('\n');

  let write = arr.length > 0 ? 1 : 0;
  steps.push({
    stepIndex: 0,
    iteration: 0,
    line: 2,
    loopCondition: 'Initialize write = 1',
    currentIndex: 0,
    currentElement: arr[0] ?? null,
    pointers: arr.length > 1 ? { write, read: 1 } : {},
    variables: { write, read: 1 },
    arrayState: [...arr],
    changedIndices: [],
    output: [],
    explanation: `Sorted array: [${arr.join(', ')}]. Start write = ${write}.`,
  });

  for (let read = 1; read < arr.length; read += 1) {
    const isUnique = arr[read] !== arr[write - 1];
    if (isUnique) {
      arr[write] = arr[read];
      steps.push({
        stepIndex: steps.length,
        iteration: read,
        line: 5,
        loopCondition: `read < ${arr.length} (${read} < ${arr.length} -> true)`,
        currentIndex: read,
        currentElement: arr[read],
        pointers: { write, read },
        variables: { read, write: write + 1, 'arr[read]': arr[read] },
        arrayState: [...arr],
        changedIndices: [write],
        output: [`Unique count = ${write + 1}`],
        explanation: `arr[${read}] (${arr[read]}) != arr[${write - 1}]. Copy to arr[${write}] and advance write to ${write + 1}.`,
      });
      write += 1;
    } else {
      steps.push({
        stepIndex: steps.length,
        iteration: read,
        line: 4,
        loopCondition: `read < ${arr.length} (${read} < ${arr.length} -> true)`,
        currentIndex: read,
        currentElement: arr[read],
        pointers: { write, read },
        variables: { read, write, 'arr[read]': arr[read] },
        arrayState: [...arr],
        changedIndices: [],
        output: [`Skipped duplicate ${arr[read]}`],
        explanation: `arr[${read}] (${arr[read]}) == arr[${write - 1}]. Duplicate skipped.`,
      });
    }
  }

  return {
    algorithm: 'two_pointers',
    title: 'Two Pointers (Deduplicate Sorted Array)',
    inputSummary: `arr = [${rawArr.join(', ')}]`,
    initialArray: [...rawArr],
    referenceCode,
    mermaidFlowchart: `flowchart TD
  A["write = 1, read = 1"] --> B{"read < len(arr)?"}
  B -- Yes --> C{"arr[read] != arr[write - 1]?"}
  C -- Yes --> D["arr[write] = arr[read], write++"]
  C -- No --> E["Skip duplicate"]
  D --> F["read++"]
  E --> F
  F --> B
  B -- No --> G["Return write"]`,
    steps,
    finalResult: `${write} unique elements`,
  };
}

function buildInsertionTrace(rawArr: number[], indexRaw: number, value: number): ExecutionTrace {
  const arr = [...rawArr];
  const index = Math.max(0, Math.min(indexRaw, arr.length));
  arr.push(0);
  const steps: ExecutionStep[] = [];
  const referenceCode = [
    'def insert_at(arr, index, value):',
    '    arr.append(0)',
    '    for i in range(len(arr) - 1, index, -1):',
    '        arr[i] = arr[i - 1]',
    '    arr[index] = value',
    '    return arr',
  ].join('\n');

  steps.push({
    stepIndex: 0,
    iteration: 0,
    line: 2,
    loopCondition: `Insert ${value} at index ${index}`,
    currentIndex: index,
    currentElement: null,
    pointers: { index },
    variables: { index, value },
    arrayState: [...arr],
    changedIndices: [arr.length - 1],
    output: [],
    explanation: `Append placeholder slot at end of array before shifting elements right.`,
  });

  for (let i = arr.length - 1; i > index; i -= 1) {
    arr[i] = arr[i - 1];
    steps.push({
      stepIndex: steps.length,
      iteration: arr.length - i,
      line: 4,
      loopCondition: `i > ${index} (${i} > ${index} -> true)`,
      currentIndex: i,
      currentElement: arr[i],
      pointers: { i, index },
      variables: { i, index, value },
      arrayState: [...arr],
      changedIndices: [i],
      output: [`Shifted arr[${i - 1}] -> arr[${i}]`],
      explanation: `Shift arr[${i - 1}] (${arr[i]}) right to arr[${i}].`,
    });
  }

  arr[index] = value;
  steps.push({
    stepIndex: steps.length,
    iteration: steps.length,
    line: 5,
    loopCondition: `i > ${index} (false)`,
    currentIndex: index,
    currentElement: value,
    pointers: { index },
    variables: { index, value },
    arrayState: [...arr],
    changedIndices: [index],
    output: [`Inserted ${value} at index ${index}`],
    explanation: `Write value ${value} into arr[${index}]. Result: [${arr.join(', ')}].`,
  });

  return {
    algorithm: 'insertion',
    title: 'Array Insertion',
    inputSummary: `arr = [${rawArr.join(', ')}], index = ${index}, value = ${value}`,
    initialArray: [...rawArr],
    referenceCode,
    mermaidFlowchart: `flowchart TD
  A["Expand array by 1 slot"] --> B{"i > index?"}
  B -- Yes --> C["arr[i] = arr[i - 1], i--"]
  C --> B
  B -- No --> D["arr[index] = value"]`,
    steps,
    finalResult: `[${arr.join(', ')}]`,
  };
}

function buildDeletionTrace(rawArr: number[], indexRaw: number): ExecutionTrace {
  const arr = [...rawArr];
  const index = Math.max(0, Math.min(indexRaw, Math.max(0, arr.length - 1)));
  const steps: ExecutionStep[] = [];
  const referenceCode = [
    'def delete_at(arr, index):',
    '    for i in range(index, len(arr) - 1):',
    '        arr[i] = arr[i + 1]',
    '    arr.pop()',
    '    return arr',
  ].join('\n');

  steps.push({
    stepIndex: 0,
    iteration: 0,
    line: 1,
    loopCondition: `Delete element at index ${index}`,
    currentIndex: index,
    currentElement: arr[index] ?? null,
    pointers: arr.length > 0 ? { index } : {},
    variables: { index },
    arrayState: [...arr],
    changedIndices: [index],
    output: [],
    explanation: `Prepare to delete arr[${index}] (${arr[index]}) by shifting subsequent elements left.`,
  });

  for (let i = index; i < arr.length - 1; i += 1) {
    arr[i] = arr[i + 1];
    steps.push({
      stepIndex: steps.length,
      iteration: i - index + 1,
      line: 3,
      loopCondition: `i < ${arr.length - 1} (${i} < ${arr.length - 1} -> true)`,
      currentIndex: i,
      currentElement: arr[i],
      pointers: { i },
      variables: { i, index },
      arrayState: [...arr],
      changedIndices: [i],
      output: [`Shifted arr[${i + 1}] -> arr[${i}]`],
      explanation: `Copy arr[${i + 1}] (${arr[i]}) left into arr[${i}].`,
    });
  }

  arr.pop();
  steps.push({
    stepIndex: steps.length,
    iteration: steps.length,
    line: 4,
    loopCondition: 'Pop trailing duplicate slot',
    currentIndex: null,
    currentElement: null,
    pointers: {},
    variables: { index, newLength: arr.length },
    arrayState: [...arr],
    changedIndices: [],
    output: [`Result: [${arr.join(', ')}]`],
    explanation: `Pop last element. Deletion complete: [${arr.join(', ')}].`,
  });

  return {
    algorithm: 'deletion',
    title: 'Array Deletion',
    inputSummary: `arr = [${rawArr.join(', ')}], index = ${index}`,
    initialArray: [...rawArr],
    referenceCode,
    mermaidFlowchart: `flowchart TD
  A["i = index"] --> B{"i < len(arr) - 1?"}
  B -- Yes --> C["arr[i] = arr[i + 1], i++"]
  C --> B
  B -- No --> D["arr.pop()"]`,
    steps,
    finalResult: `[${arr.join(', ')}]`,
  };
}

function buildStringPalindromeTrace(rawText: string): ExecutionTrace {
  const chars = rawText.split('');
  const steps: ExecutionStep[] = [];
  const referenceCode = [
    'def is_palindrome(s):',
    '    left, right = 0, len(s) - 1',
    '    while left < right:',
    '        if s[left] != s[right]:',
    '            return False',
    '        left += 1; right -= 1',
    '    return True',
  ].join('\n');

  let left = 0;
  let right = chars.length - 1;
  let isPal = true;
  let iter = 0;

  steps.push({
    stepIndex: 0,
    iteration: 0,
    line: 2,
    loopCondition: `left < right (${left} < ${right})`,
    currentIndex: null,
    currentElement: null,
    pointers: chars.length > 0 ? { left, right } : {},
    variables: { left, right, isPalindrome: true },
    arrayState: [...chars],
    changedIndices: [],
    output: [],
    explanation: `Initialize converging pointers on "${rawText}": left = ${left}, right = ${right}.`,
  });

  while (left < right) {
    iter += 1;
    const match = chars[left] === chars[right];
    steps.push({
      stepIndex: steps.length,
      iteration: iter,
      line: match ? 6 : 5,
      loopCondition: `left < right (${left} < ${right} -> true)`,
      currentIndex: left,
      currentElement: chars[left],
      pointers: { left, right },
      variables: { left, right, 's[left]': chars[left], 's[right]': chars[right], match },
      arrayState: [...chars],
      changedIndices: [left, right],
      output: [match ? `Matched '${chars[left]}' == '${chars[right]}'` : `Mismatch '${chars[left]}' != '${chars[right]}'`],
      explanation: match
        ? `s[${left}] ('${chars[left]}') == s[${right}] ('${chars[right]}'). Advance inward.`
        : `s[${left}] ('${chars[left]}') != s[${right}] ('${chars[right]}'). Not a palindrome; return False.`,
    });

    if (!match) {
      isPal = false;
      break;
    }
    left += 1;
    right -= 1;
  }

  if (isPal) {
    steps.push({
      stepIndex: steps.length,
      iteration: iter + 1,
      line: 7,
      loopCondition: `left < right (${left} < ${right} -> false)`,
      currentIndex: null,
      currentElement: null,
      pointers: {},
      variables: { left, right, isPalindrome: true },
      arrayState: [...chars],
      changedIndices: [],
      output: ['Result: True'],
      explanation: `Pointers met without mismatch. "${rawText}" is a palindrome.`,
    });
  }

  return {
    algorithm: 'string_palindrome',
    title: 'Palindrome Check (Two Pointers)',
    inputSummary: `s = "${rawText}"`,
    initialArray: [...chars],
    referenceCode,
    mermaidFlowchart: `flowchart TD
  A["left = 0, right = len(s) - 1"] --> B{"left < right?"}
  B -- Yes --> C{"s[left] == s[right]?"}
  C -- No --> D["Return False"]
  C -- Yes --> E["left++, right--"]
  E --> B
  B -- No --> F["Return True"]`,
    steps,
    finalResult: isPal ? 'True' : 'False',
  };
}

function buildStringReverseTrace(rawText: string): ExecutionTrace {
  const chars = rawText.split('');
  const steps: ExecutionStep[] = [];
  const referenceCode = [
    'def reverse_string(chars):',
    '    left, right = 0, len(chars) - 1',
    '    while left < right:',
    '        chars[left], chars[right] = chars[right], chars[left]',
    '        left += 1; right -= 1',
    '    return "".join(chars)',
  ].join('\n');

  let left = 0;
  let right = chars.length - 1;
  let iter = 0;

  steps.push({
    stepIndex: 0,
    iteration: 0,
    line: 2,
    loopCondition: `left < right (${left} < ${right})`,
    currentIndex: null,
    currentElement: null,
    pointers: chars.length > 0 ? { left, right } : {},
    variables: { left, right },
    arrayState: [...chars],
    changedIndices: [],
    output: [],
    explanation: `Initialize left = ${left}, right = ${right} on character array.`,
  });

  while (left < right) {
    iter += 1;
    const tmp = chars[left];
    chars[left] = chars[right];
    chars[right] = tmp;

    steps.push({
      stepIndex: steps.length,
      iteration: iter,
      line: 4,
      loopCondition: `left < right (${left} < ${right} -> true)`,
      currentIndex: left,
      currentElement: chars[left],
      pointers: { left, right },
      variables: { left, right, swapped: `${tmp} <-> ${chars[left]}` },
      arrayState: [...chars],
      changedIndices: [left, right],
      output: [`Current: "${chars.join('')}"`],
      explanation: `Swap chars[${left}] and chars[${right}].`,
    });

    left += 1;
    right -= 1;
  }

  return {
    algorithm: 'string_reverse',
    title: 'In-Place String Reversal',
    inputSummary: `s = "${rawText}"`,
    initialArray: rawText.split(''),
    referenceCode,
    mermaidFlowchart: `flowchart TD
  A["left = 0, right = n - 1"] --> B{"left < right?"}
  B -- Yes --> C["Swap chars[left] and chars[right]"]
  C --> D["left++, right--"]
  D --> B
  B -- No --> E["Return reversed string"]`,
    steps,
    finalResult: `"${chars.join('')}"`,
  };
}

function buildStringSlidingWindowTrace(rawText: string): ExecutionTrace {
  const chars = rawText.split('');
  const steps: ExecutionStep[] = [];
  const referenceCode = [
    'def length_of_longest_substring(s):',
    '    last_seen = {}',
    '    left = best = 0',
    '    for right, ch in enumerate(s):',
    '        if ch in last_seen and last_seen[ch] >= left:',
    '            left = last_seen[ch] + 1',
    '        last_seen[ch] = right',
    '        best = max(best, right - left + 1)',
    '    return best',
  ].join('\n');

  const lastSeen: Record<string, number> = {};
  let left = 0;
  let best = 0;

  steps.push({
    stepIndex: 0,
    iteration: 0,
    line: 3,
    loopCondition: 'Initialize left = 0, best = 0',
    currentIndex: null,
    currentElement: null,
    pointers: chars.length > 0 ? { left: 0, right: 0 } : {},
    variables: { left, best, window: '' },
    arrayState: [...chars],
    changedIndices: [],
    output: [],
    explanation: `Find longest substring without repeating characters in "${rawText}".`,
  });

  for (let right = 0; right < chars.length; right += 1) {
    const ch = chars[right];
    if (ch in lastSeen && lastSeen[ch] >= left) {
      left = lastSeen[ch] + 1;
    }
    lastSeen[ch] = right;
    best = Math.max(best, right - left + 1);

    steps.push({
      stepIndex: steps.length,
      iteration: right + 1,
      line: 8,
      loopCondition: `right < ${chars.length} (${right} < ${chars.length} -> true)`,
      currentIndex: right,
      currentElement: ch,
      pointers: { left, right },
      variables: {
        left,
        right,
        char: ch,
        window: chars.slice(left, right + 1).join(''),
        best,
      },
      arrayState: [...chars],
      changedIndices: [right],
      output: [`Window "${chars.slice(left, right + 1).join('')}", best = ${best}`],
      explanation: `Process '${ch}' at ${right}: window is [${left}..${right}] ("${chars.slice(left, right + 1).join('')}"), best = ${best}.`,
    });
  }

  return {
    algorithm: 'string_sliding_window',
    title: 'Longest Substring Without Repeating Characters',
    inputSummary: `s = "${rawText}"`,
    initialArray: [...chars],
    referenceCode,
    mermaidFlowchart: `flowchart TD
  A["left = 0, best = 0, last_seen = {}"] --> B{"right < len(s)?"}
  B -- Yes --> C{"s[right] in window?"}
  C -- Yes --> D["left = last_seen[s[right]] + 1"]
  C -- No --> E["Update last_seen & best"]
  D --> E
  E --> B
  B -- No --> F["Return best"]`,
    steps,
    finalResult: String(best),
  };
}

function buildKmpPrefixTrace(pattern: string): ExecutionTrace {
  const chars = pattern.split('');
  const lps = new Array<number>(chars.length).fill(0);
  const steps: ExecutionStep[] = [];
  const referenceCode = [
    'def build_lps(pattern):',
    '    lps = [0] * len(pattern)',
    '    length, i = 0, 1',
    '    while i < len(pattern):',
    '        if pattern[i] == pattern[length]:',
    '            length += 1; lps[i] = length; i += 1',
    '        elif length != 0: length = lps[length - 1]',
    '        else: lps[i] = 0; i += 1',
    '    return lps',
  ].join('\n');

  let length = 0;
  let i = 1;
  let iter = 0;

  steps.push({
    stepIndex: 0,
    iteration: 0,
    line: 3,
    loopCondition: 'Initialize lps[0] = 0, length = 0, i = 1',
    currentIndex: 0,
    currentElement: chars[0] ?? null,
    pointers: chars.length > 1 ? { length: 0, i: 1 } : {},
    variables: { length, i, lps: `[${lps.join(', ')}]` },
    arrayState: [...chars],
    changedIndices: [],
    output: [`LPS = [${lps.join(', ')}]`],
    explanation: `Build KMP Longest Prefix Suffix (LPS) table for pattern "${pattern}".`,
  });

  while (i < chars.length) {
    iter += 1;
    if (chars[i] === chars[length]) {
      length += 1;
      lps[i] = length;
      steps.push({
        stepIndex: steps.length,
        iteration: iter,
        line: 6,
        loopCondition: `i < ${chars.length} (${i} < ${chars.length} -> true)`,
        currentIndex: i,
        currentElement: chars[i],
        pointers: { length: length - 1, i },
        variables: { length, i, lps: `[${lps.join(', ')}]` },
        arrayState: [...chars],
        changedIndices: [i],
        output: [`lps[${i}] = ${length}`],
        explanation: `pattern[${i}] ('${chars[i]}') == pattern[${length - 1}]: set lps[${i}] = ${length}, advance i to ${i + 1}.`,
      });
      i += 1;
    } else if (length !== 0) {
      length = lps[length - 1];
      steps.push({
        stepIndex: steps.length,
        iteration: iter,
        line: 7,
        loopCondition: `Mismatch with length > 0`,
        currentIndex: i,
        currentElement: chars[i],
        pointers: { length, i },
        variables: { length, i, lps: `[${lps.join(', ')}]` },
        arrayState: [...chars],
        changedIndices: [],
        output: [`Fallback length = ${length}`],
        explanation: `Mismatch at i = ${i}: fall back length to lps[prev] = ${length}.`,
      });
    } else {
      lps[i] = 0;
      steps.push({
        stepIndex: steps.length,
        iteration: iter,
        line: 8,
        loopCondition: `Mismatch with length == 0`,
        currentIndex: i,
        currentElement: chars[i],
        pointers: { length: 0, i },
        variables: { length: 0, i, lps: `[${lps.join(', ')}]` },
        arrayState: [...chars],
        changedIndices: [i],
        output: [`lps[${i}] = 0`],
        explanation: `Mismatch at i = ${i} with length = 0: set lps[${i}] = 0, advance i to ${i + 1}.`,
      });
      i += 1;
    }
  }

  return {
    algorithm: 'string_kmp_prefix',
    title: 'KMP Prefix Table (LPS)',
    inputSummary: `pattern = "${pattern}"`,
    initialArray: [...chars],
    referenceCode,
    mermaidFlowchart: `flowchart TD
  A["length = 0, i = 1"] --> B{"i < len(pattern)?"}
  B -- Yes --> C{"pattern[i] == pattern[length]?"}
  C -- Yes --> D["length++, lps[i] = length, i++"]
  C -- No --> E{"length != 0?"}
  E -- Yes --> F["length = lps[length - 1]"]
  E -- No --> G["lps[i] = 0, i++"]`,
    steps,
    finalResult: `[${lps.join(', ')}]`,
  };
}

function buildSllTraversalTrace(arr: number[]): ExecutionTrace {
  const steps: ExecutionStep[] = [];
  const output: string[] = [];
  const referenceCode = [
    'def traverse_list(head):',
    '    curr = head',
    '    while curr is not None:',
    '        emit(curr.val)',
    '        curr = curr.next',
  ].join('\n');

  steps.push({
    stepIndex: 0,
    iteration: 0,
    line: 2,
    loopCondition: 'curr = head',
    currentIndex: arr.length > 0 ? 0 : null,
    currentElement: arr[0] ?? null,
    pointers: arr.length > 0 ? { curr: 0 } : {},
    variables: { curr: arr[0] ?? null },
    arrayState: [...arr],
    changedIndices: [],
    output: [],
    explanation: `Start at head node (${arr[0] ?? 'null'}).`,
  });

  for (let i = 0; i < arr.length; i += 1) {
    output.push(String(arr[i]));
    steps.push({
      stepIndex: steps.length,
      iteration: i + 1,
      line: 4,
      loopCondition: `curr != null (node ${arr[i]})`,
      currentIndex: i,
      currentElement: arr[i],
      pointers: { curr: i },
      variables: { 'curr.val': arr[i], next: arr[i + 1] ?? 'null' },
      arrayState: [...arr],
      changedIndices: [i],
      output: [...output],
      explanation: `Visit node with value ${arr[i]}, then follow curr = curr.next.`,
    });
  }

  return {
    algorithm: 'sll_traversal',
    title: 'Singly Linked List Traversal',
    inputSummary: `list = [${arr.join(' -> ')}]`,
    initialArray: [...arr],
    referenceCode,
    mermaidFlowchart: `flowchart TD
  A["curr = head"] --> B{"curr != null?"}
  B -- Yes --> C["Process curr.val; curr = curr.next"]
  C --> B
  B -- No --> D["Done"]`,
    steps,
    finalResult: `[${output.join(' -> ')}]`,
  };
}

function buildSllInsertHeadTrace(arr: number[], value: number): ExecutionTrace {
  const referenceCode = [
    'def insert_at_head(head, val):',
    '    new_node = ListNode(val)',
    '    new_node.next = head',
    '    head = new_node',
    '    return head',
  ].join('\n');

  const result = [value, ...arr];
  const steps: ExecutionStep[] = [
    {
      stepIndex: 0,
      iteration: 0,
      line: 2,
      loopCondition: `Create newNode(${value})`,
      currentIndex: 0,
      currentElement: arr[0] ?? null,
      pointers: arr.length > 0 ? { head: 0 } : {},
      variables: { newNode: value, head: arr[0] ?? null },
      arrayState: [...arr],
      changedIndices: [],
      output: [],
      explanation: `Allocate newNode(${value}) while head points to ${arr[0] ?? 'null'}.`,
    },
    {
      stepIndex: 1,
      iteration: 1,
      line: 3,
      loopCondition: 'newNode.next = head',
      currentIndex: 0,
      currentElement: value,
      pointers: { newNode: 0, oldHead: 1 },
      variables: { 'newNode.next': arr[0] ?? null, head: arr[0] ?? null },
      arrayState: [...result],
      changedIndices: [0],
      output: [`Linked ${value} -> ${arr[0] ?? 'null'}`],
      explanation: `Point newNode.next to old head (${arr[0] ?? 'null'}).`,
    },
    {
      stepIndex: 2,
      iteration: 2,
      line: 4,
      loopCondition: 'head = newNode',
      currentIndex: 0,
      currentElement: value,
      pointers: { head: 0 },
      variables: { head: value },
      arrayState: [...result],
      changedIndices: [0],
      output: [`New list: ${result.join(' -> ')}`],
      explanation: `Update head = newNode(${value}) in O(1) time with zero shifts.`,
    },
  ];

  return {
    algorithm: 'sll_insert_head',
    title: 'Insert at Head (Singly Linked List)',
    inputSummary: `list = [${arr.join(' -> ')}], val = ${value}`,
    initialArray: [...arr],
    referenceCode,
    mermaidFlowchart: `flowchart LR
  A["newNode = Node(val)"] --> B["newNode.next = head"]
  B --> C["head = newNode (O(1))"]`,
    steps,
    finalResult: `[${result.join(' -> ')}]`,
  };
}

function buildSllReverseTrace(rawArr: number[]): ExecutionTrace {
  const arr = [...rawArr];
  const steps: ExecutionStep[] = [];
  const referenceCode = [
    'def reverse_list(head):',
    '    prev, curr = None, head',
    '    while curr is not None:',
    '        nxt = curr.next',
    '        curr.next = prev',
    '        prev = curr; curr = nxt',
    '    return prev',
  ].join('\n');

  steps.push({
    stepIndex: 0,
    iteration: 0,
    line: 2,
    loopCondition: 'prev = null, curr = head',
    currentIndex: arr.length > 0 ? 0 : null,
    currentElement: arr[0] ?? null,
    pointers: arr.length > 0 ? { curr: 0 } : {},
    variables: { prev: null, curr: arr[0] ?? null, next: arr[1] ?? null },
    arrayState: [...arr],
    changedIndices: [],
    output: [],
    explanation: `Initialize prev = null and curr = head (${arr[0] ?? 'null'}).`,
  });

  const reversedPrefix: number[] = [];
  for (let i = 0; i < arr.length; i += 1) {
    const val = arr[i];
    reversedPrefix.unshift(val);
    const display = [...reversedPrefix, ...arr.slice(i + 1)];
    steps.push({
      stepIndex: steps.length,
      iteration: i + 1,
      line: 5,
      loopCondition: `curr != null (node ${val})`,
      currentIndex: 0,
      currentElement: val,
      pointers: { prev: 0, ...(i + 1 < arr.length ? { curr: i + 1 } : {}) },
      variables: {
        prev: val,
        curr: arr[i + 1] ?? null,
        reversedSoFar: `[${reversedPrefix.join(' -> ')}]`,
      },
      arrayState: display,
      changedIndices: [0],
      output: [`Reversed prefix: ${reversedPrefix.join(' -> ')}`],
      explanation: `Reverse pointer of ${val} to point to previous node, advance prev = ${val}, curr = ${arr[i + 1] ?? 'null'}.`,
    });
  }

  return {
    algorithm: 'sll_reverse',
    title: 'In-Place Singly Linked List Reversal',
    inputSummary: `list = [${rawArr.join(' -> ')}]`,
    initialArray: [...rawArr],
    referenceCode,
    mermaidFlowchart: `flowchart TD
  A["prev = null, curr = head"] --> B{"curr != null?"}
  B -- Yes --> C["nxt = curr.next; curr.next = prev"]
  C --> D["prev = curr; curr = nxt"]
  D --> B
  B -- No --> E["Return prev"]`,
    steps,
    finalResult: `[${reversedPrefix.join(' -> ')}]`,
  };
}

function buildSllFastSlowTrace(arr: number[]): ExecutionTrace {
  const steps: ExecutionStep[] = [];
  const referenceCode = [
    'def middle_node(head):',
    '    slow = fast = head',
    '    while fast is not None and fast.next is not None:',
    '        slow = slow.next',
    '        fast = fast.next.next',
    '    return slow',
  ].join('\n');

  let slow = 0;
  let fast = 0;
  let iter = 0;

  steps.push({
    stepIndex: 0,
    iteration: 0,
    line: 2,
    loopCondition: 'slow = fast = head',
    currentIndex: arr.length > 0 ? 0 : null,
    currentElement: arr[0] ?? null,
    pointers: arr.length > 0 ? { slow: 0, fast: 0 } : {},
    variables: { slowIdx: 0, fastIdx: 0, 'slow.val': arr[0] ?? null },
    arrayState: [...arr],
    changedIndices: [],
    output: [],
    explanation: `Start both slow and fast pointers at head (${arr[0] ?? 'null'}).`,
  });

  while (fast < arr.length && fast + 1 < arr.length) {
    iter += 1;
    slow += 1;
    fast += 2;
    steps.push({
      stepIndex: steps.length,
      iteration: iter,
      line: 5,
      loopCondition: `fast != null && fast.next != null`,
      currentIndex: slow,
      currentElement: arr[slow],
      pointers: { slow, ...(fast < arr.length ? { fast } : {}) },
      variables: {
        slowIdx: slow,
        fastIdx: fast < arr.length ? fast : 'null',
        'slow.val': arr[slow],
      },
      arrayState: [...arr],
      changedIndices: [slow],
      output: [`slow at index ${slow} (${arr[slow]})`],
      explanation: `Advance slow by 1 (-> ${arr[slow]}) and fast by 2 (-> ${arr[fast] ?? 'null'}).`,
    });
  }

  return {
    algorithm: 'sll_fast_slow',
    title: 'Fast & Slow Pointers (Middle Node)',
    inputSummary: `list = [${arr.join(' -> ')}]`,
    initialArray: [...arr],
    referenceCode,
    mermaidFlowchart: `flowchart TD
  A["slow = head, fast = head"] --> B{"fast != null && fast.next != null?"}
  B -- Yes --> C["slow = slow.next; fast = fast.next.next"]
  C --> B
  B -- No --> D["Return slow"]`,
    steps,
    finalResult: `Middle node: ${arr[slow] ?? 'null'} (index ${slow})`,
  };
}

function buildDllBidirectionalTrace(arr: number[]): ExecutionTrace {
  const steps: ExecutionStep[] = [];
  const output: string[] = [];
  const referenceCode = [
    'def traverse_bidirectional(head, tail):',
    '    curr = head',
    '    while curr is not None:',
    '        emit(curr.val); curr = curr.next',
    '    curr = tail',
    '    while curr is not None:',
    '        emit(curr.val); curr = curr.prev',
  ].join('\n');

  steps.push({
    stepIndex: 0,
    iteration: 0,
    line: 2,
    loopCondition: 'Start forward traversal from head',
    currentIndex: arr.length > 0 ? 0 : null,
    currentElement: arr[0] ?? null,
    pointers: arr.length > 0 ? { head: 0, curr: 0, tail: arr.length - 1 } : {},
    variables: { direction: 'forward', curr: arr[0] ?? null },
    arrayState: [...arr],
    changedIndices: [],
    output: [],
    explanation: `Initialize curr = head (${arr[0] ?? 'null'}) with tail at ${arr[arr.length - 1] ?? 'null'}.`,
  });

  for (let i = 0; i < arr.length; i += 1) {
    output.push(`-> ${arr[i]}`);
    steps.push({
      stepIndex: steps.length,
      iteration: i + 1,
      line: 4,
      loopCondition: `Forward: curr != null (${arr[i]})`,
      currentIndex: i,
      currentElement: arr[i],
      pointers: { curr: i, tail: arr.length - 1 },
      variables: { direction: 'forward', curr: arr[i] },
      arrayState: [...arr],
      changedIndices: [i],
      output: [...output],
      explanation: `Forward step: visit ${arr[i]} and move curr = curr.next.`,
    });
  }

  for (let i = arr.length - 1; i >= 0; i -= 1) {
    output.push(`<- ${arr[i]}`);
    steps.push({
      stepIndex: steps.length,
      iteration: steps.length,
      line: 7,
      loopCondition: `Backward: curr != null (${arr[i]})`,
      currentIndex: i,
      currentElement: arr[i],
      pointers: { head: 0, curr: i },
      variables: { direction: 'backward', curr: arr[i] },
      arrayState: [...arr],
      changedIndices: [i],
      output: [...output],
      explanation: `Backward step via prev pointer: visit ${arr[i]} and move curr = curr.prev.`,
    });
  }

  return {
    algorithm: 'dll_bidirectional',
    title: 'Doubly Linked List Bidirectional Traversal',
    inputSummary: `dll = [${arr.join(' <-> ')}]`,
    initialArray: [...arr],
    referenceCode,
    mermaidFlowchart: `flowchart LR
  A["curr = head"] --> B["Walk .next until null"]
  B --> C["curr = tail"]
  C --> D["Walk .prev until null"]`,
    steps,
    finalResult: output.join(' '),
  };
}

function buildDllInsertDeleteTrace(rawArr: number[], indexRaw: number): ExecutionTrace {
  const arr = [...rawArr];
  const idx = Math.max(0, Math.min(indexRaw, Math.max(0, arr.length - 1)));
  const removed = arr[idx];
  const after = arr.filter((_, i) => i !== idx);
  const referenceCode = [
    'def remove_node(node):',
    '    prev_node = node.prev',
    '    next_node = node.next',
    '    prev_node.next = next_node',
    '    next_node.prev = prev_node',
  ].join('\n');

  const steps: ExecutionStep[] = [
    {
      stepIndex: 0,
      iteration: 0,
      line: 2,
      loopCondition: `Target node = ${removed} at index ${idx}`,
      currentIndex: idx,
      currentElement: removed,
      pointers: {
        ...(idx > 0 ? { prev: idx - 1 } : {}),
        node: idx,
        ...(idx + 1 < arr.length ? { next: idx + 1 } : {}),
      },
      variables: { node: removed, prev: arr[idx - 1] ?? 'sentinel', next: arr[idx + 1] ?? 'sentinel' },
      arrayState: [...arr],
      changedIndices: [idx],
      output: [],
      explanation: `Given direct reference to node(${removed}), capture prev and next in O(1).`,
    },
    {
      stepIndex: 1,
      iteration: 1,
      line: 4,
      loopCondition: 'prev_node.next = next_node',
      currentIndex: idx > 0 ? idx - 1 : null,
      currentElement: arr[idx - 1] ?? null,
      pointers: { ...(idx > 0 ? { prev: idx - 1 } : {}), ...(idx + 1 < arr.length ? { next: idx + 1 } : {}) },
      variables: { 'prev.next': arr[idx + 1] ?? 'sentinel', 'next.prev': arr[idx - 1] ?? 'sentinel' },
      arrayState: [...after],
      changedIndices: [],
      output: [`Unlinked node(${removed}) in O(1)`],
      explanation: `Bypass node(${removed}) by linking prev.next = next and next.prev = prev.`,
    },
  ];

  return {
    algorithm: 'dll_insert_delete',
    title: 'O(1) Node Unlinking in Doubly Linked List',
    inputSummary: `dll = [${rawArr.join(' <-> ')}], remove(${removed})`,
    initialArray: [...rawArr],
    referenceCode,
    mermaidFlowchart: `flowchart LR
  A["Capture prev = node.prev, next = node.next"] --> B["prev.next = next"]
  B --> C["next.prev = prev (O(1))"]`,
    steps,
    finalResult: `[${after.join(' <-> ')}]`,
  };
}

function buildDllLruTrace(rawArr: number[]): ExecutionTrace {
  const arr = [...rawArr];
  const accessed = arr[arr.length - 1] ?? 10;
  const moved = [accessed, ...arr.slice(0, -1)];
  const referenceCode = [
    'def move_to_front(head, node):',
    '    unlink(node)          # O(1)',
    '    insert_after(head, node) # O(1)',
  ].join('\n');

  const steps: ExecutionStep[] = [
    {
      stepIndex: 0,
      iteration: 0,
      line: 1,
      loopCondition: `Cache hit on key ${accessed}`,
      currentIndex: arr.length - 1,
      currentElement: accessed,
      pointers: { mru: 0, target: arr.length - 1 },
      variables: { hitKey: accessed, order: `[${arr.join(', ')}]` },
      arrayState: [...arr],
      changedIndices: [arr.length - 1],
      output: [`Cache hit(${accessed})`],
      explanation: `Key ${accessed} is currently at the LRU position (index ${arr.length - 1}).`,
    },
    {
      stepIndex: 1,
      iteration: 1,
      line: 2,
      loopCondition: 'Unlink target in O(1)',
      currentIndex: null,
      currentElement: null,
      pointers: { mru: 0 },
      variables: { unlinked: accessed },
      arrayState: arr.slice(0, -1),
      changedIndices: [],
      output: [`Unlinked ${accessed}`],
      explanation: `Unlink ${accessed} using its prev/next pointers in O(1).`,
    },
    {
      stepIndex: 2,
      iteration: 2,
      line: 3,
      loopCondition: 'Insert at MRU front in O(1)',
      currentIndex: 0,
      currentElement: accessed,
      pointers: { mru: 0, lru: moved.length - 1 },
      variables: { mru: accessed, lru: moved[moved.length - 1] },
      arrayState: [...moved],
      changedIndices: [0],
      output: [`MRU order: [${moved.join(', ')}]`],
      explanation: `Insert ${accessed} right after head sentinel. Total LRU update: O(1).`,
    },
  ];

  return {
    algorithm: 'dll_lru_move_to_front',
    title: 'LRU Cache Move-to-Front (DLL)',
    inputSummary: `cache = [${rawArr.join(' <-> ')}], get(${accessed})`,
    initialArray: [...rawArr],
    referenceCode,
    mermaidFlowchart: `flowchart LR
  A["Map lookup -> node in O(1)"] --> B["Unlink node in O(1)"]
  B --> C["Insert after head sentinel in O(1)"]`,
    steps,
    finalResult: `[${moved.join(' <-> ')}]`,
  };
}

function buildCllTraversalTrace(arr: number[]): ExecutionTrace {
  const steps: ExecutionStep[] = [];
  const output: string[] = [];
  const referenceCode = [
    'def traverse_cll(head):',
    '    if head is None: return',
    '    curr = head',
    '    while True:',
    '        emit(curr.val)',
    '        curr = curr.next',
    '        if curr is head: break',
  ].join('\n');

  steps.push({
    stepIndex: 0,
    iteration: 0,
    line: 3,
    loopCondition: 'curr = head (ring start)',
    currentIndex: arr.length > 0 ? 0 : null,
    currentElement: arr[0] ?? null,
    pointers: arr.length > 0 ? { head: 0, curr: 0, tail: arr.length - 1 } : {},
    variables: { head: arr[0] ?? null, curr: arr[0] ?? null, wrapped: false },
    arrayState: [...arr],
    changedIndices: [],
    output: [],
    explanation: `Start at head (${arr[0] ?? 'null'}); tail (${arr[arr.length - 1] ?? 'null'}) links back to head.`,
  });

  for (let i = 0; i < arr.length; i += 1) {
    output.push(String(arr[i]));
    const nextIdx = (i + 1) % arr.length;
    const wrapped = nextIdx === 0;
    steps.push({
      stepIndex: steps.length,
      iteration: i + 1,
      line: wrapped ? 7 : 5,
      loopCondition: wrapped ? 'curr.next == head -> break' : `curr != head`,
      currentIndex: i,
      currentElement: arr[i],
      pointers: { head: 0, curr: i },
      variables: { 'curr.val': arr[i], nextNode: arr[nextIdx], wrapped },
      arrayState: [...arr],
      changedIndices: [i],
      output: [...output],
      explanation: wrapped
        ? `Visit ${arr[i]}; curr.next wraps back to head (${arr[0]}), so terminate loop.`
        : `Visit ${arr[i]} and advance curr = curr.next (${arr[nextIdx]}).`,
    });
  }

  return {
    algorithm: 'cll_traversal',
    title: 'Circular Linked List Traversal',
    inputSummary: `ring = [${arr.join(' -> ')} -> (head)]`,
    initialArray: [...arr],
    referenceCode,
    mermaidFlowchart: `flowchart TD
  A["curr = head"] --> B["Process curr.val; curr = curr.next"]
  B --> C{"curr == head?"}
  C -- No --> B
  C -- Yes --> D["Stop (full ring visited)"]`,
    steps,
    finalResult: `[${output.join(' -> ')}]`,
  };
}

function buildCllInsertTailTrace(arr: number[], value: number): ExecutionTrace {
  const after = [...arr, value];
  const referenceCode = [
    'def insert_tail_cll(tail, val):',
    '    node = Node(val)',
    '    node.next = tail.next  # point to head',
    '    tail.next = node',
    '    return node            # new tail',
  ].join('\n');

  const steps: ExecutionStep[] = [
    {
      stepIndex: 0,
      iteration: 0,
      line: 2,
      loopCondition: `Create node(${value}), head = ${arr[0] ?? value}`,
      currentIndex: arr.length - 1,
      currentElement: arr[arr.length - 1] ?? null,
      pointers: arr.length > 0 ? { head: 0, tail: arr.length - 1 } : {},
      variables: { newNode: value, head: arr[0] ?? value, tail: arr[arr.length - 1] ?? null },
      arrayState: [...arr],
      changedIndices: [],
      output: [],
      explanation: `With a tail pointer, head is tail.next (${arr[0] ?? 'null'}).`,
    },
    {
      stepIndex: 1,
      iteration: 1,
      line: 4,
      loopCondition: 'node.next = head; tail.next = node',
      currentIndex: after.length - 1,
      currentElement: value,
      pointers: { head: 0, oldTail: Math.max(0, arr.length - 1), newTail: after.length - 1 },
      variables: { 'node.next': after[0], newTail: value },
      arrayState: [...after],
      changedIndices: [after.length - 1],
      output: [`Inserted ${value} at tail in O(1)`],
      explanation: `Link ${value}.next -> head (${after[0]}), oldTail.next -> ${value}, and return ${value} as new tail.`,
    },
  ];

  return {
    algorithm: 'cll_insert_tail',
    title: 'O(1) Tail Insertion in Circular List',
    inputSummary: `ring = [${arr.join(' -> ')}], val = ${value}`,
    initialArray: [...arr],
    referenceCode,
    mermaidFlowchart: `flowchart LR
  A["node.next = tail.next (head)"] --> B["tail.next = node"]
  B --> C["tail = node (O(1))"]`,
    steps,
    finalResult: `[${after.join(' -> ')} -> (head)]`,
  };
}

function buildCllJosephusTrace(rawArr: number[], kRaw: number): ExecutionTrace {
  const ring = [...rawArr];
  const k = Math.max(1, kRaw);
  const steps: ExecutionStep[] = [];
  const referenceCode = [
    'def josephus_cll(n, k):',
    '    # Simulate circular elimination of every k-th node',
    '    idx = 0',
    '    while len(ring) > 1:',
    '        idx = (idx + k - 1) % len(ring)',
    '        ring.pop(idx)',
    '    return ring[0]',
  ].join('\n');

  let idx = 0;
  let iter = 0;

  steps.push({
    stepIndex: 0,
    iteration: 0,
    line: 3,
    loopCondition: `Start Josephus with k = ${k}`,
    currentIndex: 0,
    currentElement: ring[0] ?? null,
    pointers: ring.length > 0 ? { start: 0 } : {},
    variables: { k, remaining: ring.length },
    arrayState: [...ring],
    changedIndices: [],
    output: [],
    explanation: `Circular ring of ${ring.length} players, eliminating every ${k}-th player.`,
  });

  while (ring.length > 1) {
    iter += 1;
    idx = (idx + k - 1) % ring.length;
    const eliminated = ring[idx];
    ring.splice(idx, 1);
    if (idx >= ring.length) idx = 0;

    steps.push({
      stepIndex: steps.length,
      iteration: iter,
      line: 6,
      loopCondition: `remaining = ${ring.length} > 1`,
      currentIndex: ring.length > 0 ? idx : null,
      currentElement: ring[idx] ?? null,
      pointers: ring.length > 0 ? { nextStart: idx } : {},
      variables: { k, eliminated, remaining: ring.length },
      arrayState: [...ring],
      changedIndices: [],
      output: [`Eliminated ${eliminated}`],
      explanation: `Eliminate ${eliminated}; ${ring.length} left, next count starts at ${ring[idx]}.`,
    });
  }

  return {
    algorithm: 'cll_josephus',
    title: 'Josephus Circular Elimination',
    inputSummary: `players = [${rawArr.join(', ')}], k = ${k}`,
    initialArray: [...rawArr],
    referenceCode,
    mermaidFlowchart: `flowchart TD
  A["Start at head"] --> B{"len(ring) > 1?"}
  B -- Yes --> C["Advance k - 1 steps; unlink k-th node"]
  C --> B
  B -- No --> D["Return survivor"]`,
    steps,
    finalResult: `Survivor: ${ring[0] ?? 'none'}`,
  };
}

function buildStackPushPopTrace(rawArr: number[], pushVal: number): ExecutionTrace {
  const stack = [...rawArr];
  const referenceCode = [
    'stack = initial_items',
    'stack.push(val)',
    'top = stack.peek()',
    'popped = stack.pop()',
  ].join('\n');

  const steps: ExecutionStep[] = [
    {
      stepIndex: 0,
      iteration: 0,
      line: 1,
      loopCondition: `initial top = ${stack.length - 1}`,
      currentIndex: stack.length > 0 ? stack.length - 1 : null,
      currentElement: stack.length > 0 ? stack[stack.length - 1] : null,
      pointers: stack.length > 0 ? { top: stack.length - 1 } : {},
      variables: { size: stack.length, topVal: stack[stack.length - 1] ?? null },
      arrayState: [...stack],
      changedIndices: [],
      output: [],
      explanation: `Initial stack has ${stack.length} elements; top is at index ${stack.length - 1}.`,
    },
    {
      stepIndex: 1,
      iteration: 1,
      line: 2,
      loopCondition: `push(${pushVal})`,
      currentIndex: stack.length,
      currentElement: pushVal,
      pointers: { top: stack.length },
      variables: { pushed: pushVal, size: stack.length + 1 },
      arrayState: [...stack, pushVal],
      changedIndices: [stack.length],
      output: [`push(${pushVal})`],
      explanation: `Push ${pushVal} onto the top of the stack in O(1).`,
    },
    {
      stepIndex: 2,
      iteration: 2,
      line: 4,
      loopCondition: `pop() -> ${pushVal}`,
      currentIndex: stack.length > 0 ? stack.length - 1 : null,
      currentElement: stack.length > 0 ? stack[stack.length - 1] : null,
      pointers: stack.length > 0 ? { top: stack.length - 1 } : {},
      variables: { popped: pushVal, size: stack.length },
      arrayState: [...stack],
      changedIndices: [],
      output: [`push(${pushVal})`, `pop() -> ${pushVal}`],
      explanation: `Pop removes and returns ${pushVal} (LIFO), restoring the previous top.`,
    },
  ];

  return {
    algorithm: 'stack_push_pop',
    title: 'Stack Push & Pop (LIFO)',
    inputSummary: `stack = [${rawArr.join(', ')}], pushVal = ${pushVal}`,
    initialArray: [...rawArr],
    referenceCode,
    mermaidFlowchart: `flowchart TD
  A["push(val) at top"] --> B["peek() inspects top"]
  B --> C["pop() removes top (LIFO)"]`,
    steps,
    finalResult: `Popped ${pushVal}; stack = [${stack.join(', ')}]`,
  };
}

function buildStackValidParensTrace(text: string): ExecutionTrace {
  const chars = text.split('');
  const stack: string[] = [];
  const pairs: Record<string, string> = { '(': ')', '[': ']', '{': '}' };
  const steps: ExecutionStep[] = [];
  const referenceCode = [
    'for ch in s:',
    '    if ch in "([{": stack.push(pairs[ch])',
    '    elif not stack or stack.pop() != ch: return False',
    'return len(stack) == 0',
  ].join('\n');

  let valid = true;
  for (let i = 0; i < chars.length; i += 1) {
    const ch = chars[i];
    if (pairs[ch]) {
      stack.push(pairs[ch]);
      steps.push({
        stepIndex: steps.length,
        iteration: i + 1,
        line: 2,
        loopCondition: `i < ${chars.length} (ch='${ch}')`,
        currentIndex: stack.length - 1,
        currentElement: pairs[ch],
        pointers: stack.length > 0 ? { top: stack.length - 1 } : {},
        variables: { ch, expectedClose: pairs[ch], stackSize: stack.length },
        arrayState: [...stack],
        changedIndices: [stack.length - 1],
        output: [`push '${pairs[ch]}'`],
        explanation: `Opener '${ch}' pushes expected closer '${pairs[ch]}' onto stack.`,
      });
    } else {
      const expected = stack.pop();
      const matched = expected === ch;
      if (!matched) valid = false;
      steps.push({
        stepIndex: steps.length,
        iteration: i + 1,
        line: 3,
        loopCondition: `pop() == '${ch}' -> ${matched}`,
        currentIndex: stack.length > 0 ? stack.length - 1 : null,
        currentElement: ch,
        pointers: stack.length > 0 ? { top: stack.length - 1 } : {},
        variables: { ch, popped: expected ?? 'empty', matched },
        arrayState: [...stack],
        changedIndices: [],
        output: [matched ? `matched '${ch}'` : `mismatch '${ch}'`],
        explanation: matched
          ? `Closer '${ch}' matches top of stack.`
          : `Mismatch on '${ch}' (expected '${expected ?? 'none'}').`,
      });
      if (!matched) break;
    }
  }

  const isBalanced = valid && stack.length === 0;
  if (steps.length === 0) {
    steps.push({
      stepIndex: 0,
      iteration: 0,
      line: 4,
      loopCondition: 'empty string',
      currentIndex: null,
      currentElement: null,
      pointers: {},
      variables: { valid: true },
      arrayState: [],
      changedIndices: [],
      output: ['valid = true'],
      explanation: 'Empty input has balanced brackets.',
    });
  }

  return {
    algorithm: 'stack_valid_parens',
    title: 'Stack Bracket Matching',
    inputSummary: `s = "${text}"`,
    initialArray: chars,
    referenceCode,
    mermaidFlowchart: `flowchart TD
  A["Read char ch"] --> B{"Opener?"}
  B -- Yes --> C["Push expected closer"]
  B -- No --> D{"Top == ch?"}
  D -- No --> E["Return false"]`,
    steps,
    finalResult: `valid = ${isBalanced}`,
  };
}

function buildStackMonotonicNgeTrace(rawArr: number[]): ExecutionTrace {
  const arr = [...rawArr];
  const ans = new Array<number>(arr.length).fill(0);
  const st: number[] = [];
  const steps: ExecutionStep[] = [];
  const referenceCode = [
    'for i, val in enumerate(temps):',
    '    while st and val > temps[st[-1]]:',
    '        prev = st.pop(); ans[prev] = i - prev',
    '    st.append(i)',
  ].join('\n');

  for (let i = 0; i < arr.length; i += 1) {
    const resolved: string[] = [];
    while (st.length > 0 && arr[i] > arr[st[st.length - 1]]) {
      const prev = st.pop()!;
      ans[prev] = i - prev;
      resolved.push(`ans[${prev}]=${ans[prev]}`);
    }
    st.push(i);
    steps.push({
      stepIndex: i,
      iteration: i + 1,
      line: resolved.length > 0 ? 3 : 4,
      loopCondition: `i = ${i}, val = ${arr[i]}`,
      currentIndex: i,
      currentElement: arr[i],
      pointers: { i, stackTopIdx: st[st.length - 1] },
      variables: { stackIndices: st.join(','), resolved: resolved.join(', ') || 'none' },
      arrayState: [...ans],
      changedIndices: resolved.length > 0 ? [i] : [],
      output: resolved.length > 0 ? resolved : [`push idx ${i}`],
      explanation:
        resolved.length > 0
          ? `Value ${arr[i]} at i=${i} resolved ${resolved.join(', ')}; pushed ${i}.`
          : `Pushed index ${i} (${arr[i]}) preserving decreasing stack.`,
    });
  }

  return {
    algorithm: 'stack_monotonic_nge',
    title: 'Monotonic Stack (Next Greater)',
    inputSummary: `temps = [${arr.join(', ')}]`,
    initialArray: [...arr],
    referenceCode,
    mermaidFlowchart: `flowchart TD
  A["val = temps[i]"] --> B{"val > temps[st.top]?"}
  B -- Yes --> C["pop prev; ans[prev] = i - prev"]
  C --> B
  B -- No --> D["push i"]`,
    steps,
    finalResult: `ans = [${ans.join(', ')}]`,
  };
}

function buildQueueEnqueueDequeueTrace(rawArr: number[], enqueueVal: number): ExecutionTrace {
  const queue = [...rawArr];
  const referenceCode = [
    'q = initial_items',
    'q.enqueue(val)',
    'front = q.peek()',
    'dequeued = q.dequeue()',
  ].join('\n');

  const afterEnqueue = [...queue, enqueueVal];
  const dequeued = afterEnqueue[0];
  const afterDequeue = afterEnqueue.slice(1);

  const steps: ExecutionStep[] = [
    {
      stepIndex: 0,
      iteration: 0,
      line: 1,
      loopCondition: `front = 0, rear = ${Math.max(0, queue.length - 1)}`,
      currentIndex: queue.length > 0 ? 0 : null,
      currentElement: queue[0] ?? null,
      pointers: queue.length > 0 ? { front: 0, rear: queue.length - 1 } : {},
      variables: { size: queue.length, frontVal: queue[0] ?? null },
      arrayState: [...queue],
      changedIndices: [],
      output: [],
      explanation: `Initial FIFO queue has ${queue.length} items.`,
    },
    {
      stepIndex: 1,
      iteration: 1,
      line: 2,
      loopCondition: `enqueue(${enqueueVal}) at rear`,
      currentIndex: afterEnqueue.length - 1,
      currentElement: enqueueVal,
      pointers: { front: 0, rear: afterEnqueue.length - 1 },
      variables: { enqueued: enqueueVal, size: afterEnqueue.length },
      arrayState: afterEnqueue,
      changedIndices: [afterEnqueue.length - 1],
      output: [`enqueue(${enqueueVal})`],
      explanation: `Append ${enqueueVal} to the rear of the queue in O(1).`,
    },
    {
      stepIndex: 2,
      iteration: 2,
      line: 4,
      loopCondition: `dequeue() -> ${dequeued}`,
      currentIndex: afterDequeue.length > 0 ? 0 : null,
      currentElement: afterDequeue[0] ?? null,
      pointers: afterDequeue.length > 0 ? { front: 0, rear: afterDequeue.length - 1 } : {},
      variables: { dequeued, size: afterDequeue.length },
      arrayState: afterDequeue,
      changedIndices: [],
      output: [`enqueue(${enqueueVal})`, `dequeue() -> ${dequeued}`],
      explanation: `Dequeue removes the oldest element ${dequeued} from the front (FIFO).`,
    },
  ];

  return {
    algorithm: 'queue_enqueue_dequeue',
    title: 'Queue Enqueue & Dequeue (FIFO)',
    inputSummary: `queue = [${rawArr.join(', ')}], enqueueVal = ${enqueueVal}`,
    initialArray: [...rawArr],
    referenceCode,
    mermaidFlowchart: `flowchart LR
  A["dequeue() from front"] --> B["Queue Elements"] --> C["enqueue(val) at rear"]`,
    steps,
    finalResult: `Dequeued ${dequeued}; queue = [${afterDequeue.join(', ')}]`,
  };
}

function buildQueueTwoStacksTrace(rawArr: number[]): ExecutionTrace {
  const inStack = [...rawArr];
  const outStack = [...inStack].reverse();
  const frontVal = outStack[outStack.length - 1];
  const referenceCode = [
    'def shift():',
    '    if not outStack:',
    '        while inStack: outStack.append(inStack.pop())',
    'def dequeue(): shift(); return outStack.pop()',
  ].join('\n');

  const steps: ExecutionStep[] = [
    {
      stepIndex: 0,
      iteration: 0,
      line: 1,
      loopCondition: `inStack = [${inStack.join(', ')}], outStack = []`,
      currentIndex: inStack.length > 0 ? inStack.length - 1 : null,
      currentElement: inStack[inStack.length - 1] ?? null,
      pointers: inStack.length > 0 ? { inTop: inStack.length - 1 } : {},
      variables: { inSize: inStack.length, outSize: 0 },
      arrayState: [...inStack],
      changedIndices: [],
      output: [],
      explanation: `Elements [${inStack.join(', ')}] were pushed into inStack; outStack is empty.`,
    },
    {
      stepIndex: 1,
      iteration: 1,
      line: 3,
      loopCondition: 'Pour inStack -> outStack',
      currentIndex: outStack.length > 0 ? outStack.length - 1 : null,
      currentElement: frontVal ?? null,
      pointers: outStack.length > 0 ? { outTop: outStack.length - 1 } : {},
      variables: { inSize: 0, outSize: outStack.length, nextFifo: frontVal ?? null },
      arrayState: [...outStack],
      changedIndices: outStack.map((_, idx) => idx),
      output: [`poured ${outStack.length} items to outStack`],
      explanation: `Pouring reverses order so oldest item (${frontVal}) sits at outStack top.`,
    },
    {
      stepIndex: 2,
      iteration: 2,
      line: 4,
      loopCondition: `outStack.pop() -> ${frontVal}`,
      currentIndex: outStack.length > 1 ? outStack.length - 2 : null,
      currentElement: outStack[outStack.length - 2] ?? null,
      pointers: outStack.length > 1 ? { outTop: outStack.length - 2 } : {},
      variables: { dequeued: frontVal ?? null, outSize: Math.max(0, outStack.length - 1) },
      arrayState: outStack.slice(0, -1),
      changedIndices: [],
      output: [`dequeued ${frontVal}`],
      explanation: `Popping outStack returns ${frontVal} in FIFO order.`,
    },
  ];

  return {
    algorithm: 'queue_two_stacks',
    title: 'Queue Using Two Stacks',
    inputSummary: `enqueued = [${rawArr.join(', ')}]`,
    initialArray: [...rawArr],
    referenceCode,
    mermaidFlowchart: `flowchart LR
  IN["inStack"] -->|"Pour when outStack empty"| OUT["outStack"] --> D["FIFO dequeue()"]`,
    steps,
    finalResult: `Dequeued ${frontVal}; remaining outStack = [${outStack.slice(0, -1).join(', ')}]`,
  };
}

function buildQueueBfsLevelsTrace(rawArr: number[]): ExecutionTrace {
  const tree = [...rawArr];
  const steps: ExecutionStep[] = [];
  const levels: number[][] = [];
  const referenceCode = [
    'q = deque([0])',
    'while q:',
    '    level_size = len(q)',
    '    for _ in range(level_size):',
    '        idx = q.popleft(); enqueue children',
  ].join('\n');

  const q: number[] = tree.length > 0 ? [0] : [];
  let wave = 0;
  while (q.length > 0) {
    const levelSize = q.length;
    const levelVals: number[] = [];
    for (let i = 0; i < levelSize; i += 1) {
      const idx = q.shift()!;
      levelVals.push(tree[idx]);
      const left = 2 * idx + 1;
      const right = 2 * idx + 2;
      if (left < tree.length) q.push(left);
      if (right < tree.length) q.push(right);
    }
    levels.push(levelVals);
    steps.push({
      stepIndex: wave,
      iteration: wave + 1,
      line: 3,
      loopCondition: `level ${wave}: levelSize = ${levelSize}`,
      currentIndex: q.length > 0 ? 0 : null,
      currentElement: levelVals[0] ?? null,
      pointers: q.length > 0 ? { front: 0, rear: q.length - 1 } : {},
      variables: { level: wave, processed: `[${levelVals.join(', ')}]`, nextQueueSize: q.length },
      arrayState: q.map((idx) => tree[idx]),
      changedIndices: [],
      output: [`Level ${wave}: [${levelVals.join(', ')}]`],
      explanation: `Processed ${levelSize} node(s) at level ${wave}; queue now holds ${q.length} node(s) for next level.`,
    });
    wave += 1;
  }

  return {
    algorithm: 'queue_bfs_levels',
    title: 'BFS Level-Order Queue',
    inputSummary: `tree = [${tree.join(', ')}]`,
    initialArray: [...tree],
    referenceCode,
    mermaidFlowchart: `flowchart TD
  A["Snapshot levelSize = len(q)"] --> B["Dequeue levelSize nodes"]
  B --> C["Enqueue children for next level"]`,
    steps,
    finalResult: levels.map((lvl) => `[${lvl.join(', ')}]`).join(' -> '),
  };
}

function buildMergeSortTrace(rawArr: number[]): ExecutionTrace {
  const arr = [...rawArr];
  const steps: ExecutionStep[] = [];
  const referenceCode = [
    'def merge_sort(arr, left, right):',
    '    if left >= right: return',
    '    mid = left + (right - left) // 2',
    '    merge_sort(arr, left, mid)',
    '    merge_sort(arr, mid + 1, right)',
    '    merge(arr, left, mid, right)',
  ].join('\n');

  steps.push({
    stepIndex: 0,
    iteration: 0,
    line: 1,
    loopCondition: `left < right (0 < ${arr.length - 1})`,
    currentIndex: null,
    currentElement: null,
    pointers: { left: 0, right: arr.length - 1 },
    variables: { n: arr.length, left: 0, right: arr.length - 1, mid: null },
    arrayState: [...arr],
    changedIndices: [],
    output: [],
    explanation: `Initialize Merge Sort on [${arr.join(', ')}].`,
  });

  let iter = 0;

  function mergeSort(l: number, r: number) {
    if (l >= r) return;
    const mid = l + Math.floor((r - l) / 2);
    iter += 1;
    steps.push({
      stepIndex: steps.length,
      iteration: iter,
      line: 3,
      loopCondition: `left < right (${l} < ${r} -> true)`,
      currentIndex: mid,
      currentElement: arr[mid],
      pointers: { left: l, mid, right: r },
      variables: { left: l, mid, right: r },
      arrayState: [...arr],
      changedIndices: [],
      output: [],
      explanation: `Split range [${l}..${r}] at mid = ${mid} into [${l}..${mid}] and [${mid + 1}..${r}].`,
    });

    mergeSort(l, mid);
    mergeSort(mid + 1, r);

    const leftPart = arr.slice(l, mid + 1);
    const rightPart = arr.slice(mid + 1, r + 1);
    let i = 0;
    let j = 0;
    let k = l;
    const changed: number[] = [];

    while (i < leftPart.length && j < rightPart.length) {
      if (leftPart[i] <= rightPart[j]) {
        arr[k] = leftPart[i];
        i += 1;
      } else {
        arr[k] = rightPart[j];
        j += 1;
      }
      changed.push(k);
      k += 1;
    }
    while (i < leftPart.length) {
      arr[k] = leftPart[i];
      changed.push(k);
      i += 1;
      k += 1;
    }
    while (j < rightPart.length) {
      arr[k] = rightPart[j];
      changed.push(k);
      j += 1;
      k += 1;
    }

    iter += 1;
    steps.push({
      stepIndex: steps.length,
      iteration: iter,
      line: 6,
      loopCondition: `merge([${l}..${mid}], [${mid + 1}..${r}])`,
      currentIndex: l,
      currentElement: arr[l],
      pointers: { left: l, mid, right: r },
      variables: { left: l, mid, right: r },
      arrayState: [...arr],
      changedIndices: changed,
      output: [`Merged [${l}..${r}] -> [${arr.slice(l, r + 1).join(', ')}]`],
      explanation: `Merge sorted halves [${leftPart.join(', ')}] and [${rightPart.join(', ')}] into [${arr.slice(l, r + 1).join(', ')}].`,
    });
  }

  mergeSort(0, arr.length - 1);

  return {
    algorithm: 'merge_sort',
    title: 'Merge Sort (Divide & Conquer)',
    inputSummary: `arr = [${rawArr.join(', ')}]`,
    initialArray: [...rawArr],
    referenceCode,
    mermaidFlowchart: `flowchart TD
  A["mergeSort(arr, left, right)"] --> B{"left < right?"}
  B -- No --> C["Base case: 1 element"]
  B -- Yes --> D["mid = (left + right) / 2"]
  D --> E["Sort left half & right half"]
  E --> F["Merge two sorted halves in O(n)"]`,
    steps,
    finalResult: `[${arr.join(', ')}]`,
  };
}

function buildQuickSortTrace(rawArr: number[]): ExecutionTrace {
  const arr = [...rawArr];
  const steps: ExecutionStep[] = [];
  const referenceCode = [
    'def quick_sort(arr, low, high):',
    '    if low >= high: return',
    '    p = partition(arr, low, high)',
    '    quick_sort(arr, low, p - 1)',
    '    quick_sort(arr, p + 1, high)',
  ].join('\n');

  steps.push({
    stepIndex: 0,
    iteration: 0,
    line: 1,
    loopCondition: `low < high (0 < ${arr.length - 1})`,
    currentIndex: null,
    currentElement: null,
    pointers: { low: 0, high: arr.length - 1 },
    variables: { low: 0, high: arr.length - 1, pivot: null },
    arrayState: [...arr],
    changedIndices: [],
    output: [],
    explanation: `Initialize Quick Sort on [${arr.join(', ')}].`,
  });

  let iter = 0;

  function quickSort(low: number, high: number) {
    if (low >= high) return;
    const pivot = arr[high];
    let i = low - 1;
    const changed: number[] = [];

    for (let j = low; j < high; j += 1) {
      if (arr[j] <= pivot) {
        i += 1;
        [arr[i], arr[j]] = [arr[j], arr[i]];
        changed.push(i, j);
      }
    }
    [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
    const p = i + 1;
    changed.push(p, high);

    iter += 1;
    steps.push({
      stepIndex: steps.length,
      iteration: iter,
      line: 3,
      loopCondition: `partition([${low}..${high}], pivot=${pivot})`,
      currentIndex: p,
      currentElement: arr[p],
      pointers: { low, pivot: p, high },
      variables: { low, high, pivot, pivotIdx: p },
      arrayState: [...arr],
      changedIndices: Array.from(new Set(changed)),
      output: [`Pivot ${pivot} placed at index ${p}`],
      explanation: `Partitioned [${low}..${high}] around pivot ${pivot}: placed at index ${p}.`,
    });

    quickSort(low, p - 1);
    quickSort(p + 1, high);
  }

  quickSort(0, arr.length - 1);

  return {
    algorithm: 'quick_sort',
    title: 'Quick Sort (Lomuto Partition)',
    inputSummary: `arr = [${rawArr.join(', ')}]`,
    initialArray: [...rawArr],
    referenceCode,
    mermaidFlowchart: `flowchart TD
  A["quickSort(low, high)"] --> B{"low < high?"}
  B -- Yes --> C["Partition around pivot -> p"]
  C --> D["quickSort(low, p - 1) & quickSort(p + 1, high)"]
  B -- No --> E["Return"]`,
    steps,
    finalResult: `[${arr.join(', ')}]`,
  };
}

function buildBubbleSortTrace(rawArr: number[]): ExecutionTrace {
  const arr = [...rawArr];
  const steps: ExecutionStep[] = [];
  const referenceCode = [
    'def bubble_sort(arr):',
    '    n = len(arr)',
    '    for i in range(n - 1):',
    '        for j in range(n - 1 - i):',
    '            if arr[j] > arr[j + 1]:',
    '                arr[j], arr[j + 1] = arr[j + 1], arr[j]',
  ].join('\n');

  steps.push({
    stepIndex: 0,
    iteration: 0,
    line: 2,
    loopCondition: `n = ${arr.length}`,
    currentIndex: null,
    currentElement: null,
    pointers: {},
    variables: { n: arr.length, i: 0, j: null },
    arrayState: [...arr],
    changedIndices: [],
    output: [],
    explanation: `Initialize Bubble Sort on [${arr.join(', ')}].`,
  });

  let iter = 0;
  for (let i = 0; i < arr.length - 1; i += 1) {
    let swapped = false;
    for (let j = 0; j < arr.length - 1 - i; j += 1) {
      iter += 1;
      const didSwap = arr[j] > arr[j + 1];
      if (didSwap) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swapped = true;
      }
      steps.push({
        stepIndex: steps.length,
        iteration: iter,
        line: didSwap ? 6 : 5,
        loopCondition: `arr[${j}] > arr[${j + 1}] -> ${didSwap}`,
        currentIndex: j,
        currentElement: arr[j],
        pointers: { j, next: j + 1 },
        variables: { i, j, swapped },
        arrayState: [...arr],
        changedIndices: didSwap ? [j, j + 1] : [],
        output: didSwap ? [`Swapped indices ${j} and ${j + 1}`] : [],
        explanation: didSwap
          ? `Swapped ${arr[j + 1]} and ${arr[j]} at indices ${j}, ${j + 1}.`
          : `Indices ${j} and ${j + 1} already in order.`,
      });
    }
    if (!swapped) break;
  }

  return {
    algorithm: 'bubble_sort',
    title: 'Bubble Sort',
    inputSummary: `arr = [${rawArr.join(', ')}]`,
    initialArray: [...rawArr],
    referenceCode,
    mermaidFlowchart: `flowchart TD
  A["Pass i = 0..n-2"] --> B["Compare arr[j] & arr[j+1]"]
  B -- "arr[j] > arr[j+1]" --> C["Swap adjacent elements"]
  C --> B`,
    steps,
    finalResult: `[${arr.join(', ')}]`,
  };
}

function buildInsertionSortTrace(rawArr: number[]): ExecutionTrace {
  const arr = [...rawArr];
  const steps: ExecutionStep[] = [];
  const referenceCode = [
    'def insertion_sort(arr):',
    '    for i in range(1, len(arr)):',
    '        key = arr[i]',
    '        j = i - 1',
    '        while j >= 0 and arr[j] > key:',
    '            arr[j + 1] = arr[j]; j -= 1',
    '        arr[j + 1] = key',
  ].join('\n');

  steps.push({
    stepIndex: 0,
    iteration: 0,
    line: 1,
    loopCondition: `i = 1..${arr.length - 1}`,
    currentIndex: 0,
    currentElement: arr[0],
    pointers: { sortedEnd: 0 },
    variables: { i: null, key: null, j: null },
    arrayState: [...arr],
    changedIndices: [],
    output: [],
    explanation: `Initialize Insertion Sort on [${arr.join(', ')}].`,
  });

  for (let i = 1; i < arr.length; i += 1) {
    const key = arr[i];
    let j = i - 1;
    const changed: number[] = [];
    while (j >= 0 && arr[j] > key) {
      arr[j + 1] = arr[j];
      changed.push(j + 1);
      j -= 1;
    }
    arr[j + 1] = key;
    changed.push(j + 1);

    steps.push({
      stepIndex: steps.length,
      iteration: i,
      line: 7,
      loopCondition: `insert key=${key} at index ${j + 1}`,
      currentIndex: j + 1,
      currentElement: key,
      pointers: { i, insertPos: j + 1 },
      variables: { i, key, insertPos: j + 1 },
      arrayState: [...arr],
      changedIndices: Array.from(new Set(changed)),
      output: [`Inserted ${key} at index ${j + 1}`],
      explanation: `Shifted larger elements right and inserted key ${key} at index ${j + 1}.`,
    });
  }

  return {
    algorithm: 'insertion_sort',
    title: 'Insertion Sort',
    inputSummary: `arr = [${rawArr.join(', ')}]`,
    initialArray: [...rawArr],
    referenceCode,
    mermaidFlowchart: `flowchart TD
  A["Pick key = arr[i]"] --> B{"j >= 0 and arr[j] > key?"}
  B -- Yes --> C["Shift arr[j] right, j--"]
  C --> B
  B -- No --> D["Place key at arr[j + 1]"]`,
    steps,
    finalResult: `[${arr.join(', ')}]`,
  };
}

function buildSelectionSortTrace(rawArr: number[]): ExecutionTrace {
  const arr = [...rawArr];
  const steps: ExecutionStep[] = [];
  const referenceCode = [
    'def selection_sort(arr):',
    '    for i in range(len(arr) - 1):',
    '        min_idx = i',
    '        for j in range(i + 1, len(arr)):',
    '            if arr[j] < arr[min_idx]: min_idx = j',
    '        arr[i], arr[min_idx] = arr[min_idx], arr[i]',
  ].join('\n');

  steps.push({
    stepIndex: 0,
    iteration: 0,
    line: 1,
    loopCondition: `i = 0..${arr.length - 2}`,
    currentIndex: 0,
    currentElement: arr[0],
    pointers: { i: 0 },
    variables: { i: 0, min_idx: null },
    arrayState: [...arr],
    changedIndices: [],
    output: [],
    explanation: `Initialize Selection Sort on [${arr.join(', ')}].`,
  });

  for (let i = 0; i < arr.length - 1; i += 1) {
    let minIdx = i;
    for (let j = i + 1; j < arr.length; j += 1) {
      if (arr[j] < arr[minIdx]) minIdx = j;
    }
    [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];

    steps.push({
      stepIndex: steps.length,
      iteration: i + 1,
      line: 6,
      loopCondition: `min_idx = ${minIdx}`,
      currentIndex: i,
      currentElement: arr[i],
      pointers: { i, min_idx: minIdx },
      variables: { i, min_idx: minIdx, minVal: arr[i] },
      arrayState: [...arr],
      changedIndices: i === minIdx ? [i] : [i, minIdx],
      output: [`Placed min ${arr[i]} at index ${i}`],
      explanation: `Found minimum ${arr[i]} at index ${minIdx} and swapped into index ${i}.`,
    });
  }

  return {
    algorithm: 'selection_sort',
    title: 'Selection Sort',
    inputSummary: `arr = [${rawArr.join(', ')}]`,
    initialArray: [...rawArr],
    referenceCode,
    mermaidFlowchart: `flowchart TD
  A["i = 0..n-2"] --> B["Find min_idx in [i..n-1]"]
  B --> C["Swap arr[i] and arr[min_idx]"]`,
    steps,
    finalResult: `[${arr.join(', ')}]`,
  };
}

export function generateExecutionTrace(input: DryRunInput): ExecutionTrace {
  const arr = (input.array && input.array.length > 0 ? input.array : [10, 20, 30, 40]).slice(
    0,
    16,
  );
  const text = (input.text && input.text.trim().length > 0 ? input.text.trim() : 'abca').slice(
    0,
    16,
  );

  switch (input.algorithm) {
    case 'traversal':
      return buildTraversalTrace(arr);
    case 'linear_search':
      return buildLinearSearchTrace(arr, input.target ?? arr[Math.floor(arr.length / 2)] ?? 30);
    case 'binary_search':
      return buildBinarySearchTrace(arr, input.target ?? arr[Math.floor(arr.length / 2)] ?? 30);
    case 'insertion':
      return buildInsertionTrace(arr, input.index ?? 1, input.value ?? 99);
    case 'deletion':
      return buildDeletionTrace(arr, input.index ?? 1);
    case 'reverse':
      return buildReverseTrace(arr);
    case 'min_max':
      return buildMinMaxTrace(arr);
    case 'two_pointers':
      return buildTwoPointersDedupTrace(arr);
    case 'sliding_window':
      return buildSlidingWindowTrace(arr, input.windowSize ?? 3);
    case 'prefix_sums':
      return buildPrefixSumsTrace(arr);
    case 'kadane':
      return buildKadaneTrace(arr);
    case 'string_palindrome':
      return buildStringPalindromeTrace(input.text ?? 'racecar');
    case 'string_reverse':
      return buildStringReverseTrace(input.text ?? 'hello');
    case 'string_sliding_window':
      return buildStringSlidingWindowTrace(text === 'abca' ? 'abcabcbb' : text);
    case 'string_kmp_prefix':
      return buildKmpPrefixTrace(input.text ?? 'ababaca');
    case 'sll_traversal':
      return buildSllTraversalTrace(arr);
    case 'sll_insert_head':
      return buildSllInsertHeadTrace(arr, input.value ?? 5);
    case 'sll_reverse':
      return buildSllReverseTrace(arr);
    case 'sll_fast_slow':
      return buildSllFastSlowTrace(arr);
    case 'dll_bidirectional':
      return buildDllBidirectionalTrace(arr);
    case 'dll_insert_delete':
      return buildDllInsertDeleteTrace(arr, input.index ?? 1);
    case 'dll_lru_move_to_front':
      return buildDllLruTrace(arr);
    case 'cll_traversal':
      return buildCllTraversalTrace(arr);
    case 'cll_insert_tail':
      return buildCllInsertTailTrace(arr, input.value ?? 50);
    case 'cll_josephus':
      return buildCllJosephusTrace(arr, input.windowSize ?? 2);
    case 'stack_push_pop':
      return buildStackPushPopTrace(arr, input.value ?? 40);
    case 'stack_valid_parens':
      return buildStackValidParensTrace(input.text ?? '([{}])');
    case 'stack_monotonic_nge':
      return buildStackMonotonicNgeTrace(arr);
    case 'queue_enqueue_dequeue':
      return buildQueueEnqueueDequeueTrace(arr, input.value ?? 40);
    case 'queue_two_stacks':
      return buildQueueTwoStacksTrace(arr);
    case 'queue_bfs_levels':
      return buildQueueBfsLevelsTrace(arr);
    case 'merge_sort':
      return buildMergeSortTrace(arr);
    case 'quick_sort':
      return buildQuickSortTrace(arr);
    case 'bubble_sort':
      return buildBubbleSortTrace(arr);
    case 'insertion_sort':
      return buildInsertionSortTrace(arr);
    case 'selection_sort':
      return buildSelectionSortTrace(arr);
  }
}

export function validateExecutionTrace(trace: ExecutionTrace): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  if (!trace.steps || trace.steps.length === 0) {
    errors.push('Execution trace contains zero steps.');
  }
  for (let i = 0; i < trace.steps.length; i += 1) {
    const step = trace.steps[i];
    if (step.stepIndex !== i) {
      errors.push(`Step ${i} has mismatched stepIndex ${step.stepIndex}.`);
    }
    if (step.line < 1) {
      errors.push(`Step ${i} has invalid line number ${step.line}.`);
    }
    if (
      step.currentIndex !== null &&
      (step.currentIndex < 0 || step.currentIndex >= step.arrayState.length)
    ) {
      errors.push(`Step ${i} currentIndex ${step.currentIndex} is out of bounds.`);
    }
  }
  return { valid: errors.length === 0, errors };
}
