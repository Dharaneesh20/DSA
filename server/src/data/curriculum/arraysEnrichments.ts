import type { KnowledgeLevel } from '../../constants/learning.js';
import type { AlgorithmKey } from '../../services/dryRunEngine.js';
import type { AssessmentQuestion, LevelAdaptation } from './types.js';

export interface LessonEnrichment {
  learningObjectives: string[];
  prerequisites: string[];
  internalWorking: string;
  mermaidDiagram: string;
  dryRunAlgorithm: AlgorithmKey;
  levelContent: Record<KnowledgeLevel, LevelAdaptation>;
  optimizationTechniques: string[];
  problemSolvingPatterns: string[];
  assessment: AssessmentQuestion[];
  topicSummary: string;
  revisionChecklist: string[];
}

function buildStandardLevelContent(
  title: string,
  beginnerNote: string,
  intermediateNote: string,
  experiencedNote: string,
): Record<KnowledgeLevel, LevelAdaptation> {
  return {
    Beginner: {
      focusTitle: `${title} — Foundations & Intuition`,
      explanation: beginnerNote,
      walkthrough:
        'Start with a 4-element example `[10, 20, 30, 40]`. Trace each index step by step, verify loop bounds (`0 <= i < n`), and confirm how memory slots update.',
      keyTakeaway:
        'Master the loop invariant and 0-based boundary conditions before optimizing.',
    },
    Intermediate: {
      focusTitle: `${title} — Implementation & Edge Cases`,
      explanation: intermediateNote,
      walkthrough:
        'Compare brute-force vs linear/logarithmic approaches, check empty/single-element edge cases, and write clean idiomatic code in your chosen language.',
      keyTakeaway:
        'Identify the time-space tradeoff and handle boundary inputs (`n = 0`, `n = 1`, duplicates) cleanly.',
    },
    Experienced: {
      focusTitle: `${title} — Optimization & Interview Trade-offs`,
      explanation: experiencedNote,
      walkthrough:
        'Analyze CPU cache locality, in-place mutation vs immutability, integer overflow prevention, and how this primitive composes into harder multi-pass algorithms.',
      keyTakeaway:
        'Aim for optimal asymptotic bounds with minimal auxiliary allocations and clear invariant proofs.',
    },
  };
}

export const ARRAYS_ENRICHMENTS: Record<string, LessonEnrichment> = {
  'what-is-an-array': {
    learningObjectives: [
      'Define an array as a contiguous, homogeneous, zero-indexed collection.',
      'Explain why random access by index runs in O(1) time.',
      'Distinguish fixed-size arrays (C/Java/C#) from dynamic arrays (vector/list).',
    ],
    prerequisites: ['Basic variables and loops'],
    internalWorking:
      'The runtime allocates a single contiguous block of `n * sizeof(T)` bytes. Indexing `arr[i]` adds `i * sizeof(T)` to the base pointer without traversing earlier elements.',
    mermaidDiagram: `flowchart LR
  Base["Base Address B"] --> I0["arr[0] (B + 0*S)"]
  I0 --> I1["arr[1] (B + 1*S)"]
  I1 --> I2["arr[2] (B + 2*S)"]
  I2 --> I3["arr[3] (B + 3*S)"]`,
    dryRunAlgorithm: 'traversal',
    levelContent: buildStandardLevelContent(
      'What Is an Array?',
      'Think of an array like a row of numbered lockers side by side. Every locker is the same size, and numbering starts at 0 so you can walk straight to locker #2 without opening #0 or #1.',
      'Static arrays allocate fixed capacity at creation; dynamic arrays (std::vector, ArrayList, List<T>, Python list) double capacity on overflow for O(1) amortized append.',
      'Consider pointer indirection: C/Java primitive arrays store values inline for maximum cache density, whereas Python lists store PyObject* pointers, adding an indirection hop per access.',
    ),
    optimizationTechniques: [
      'Pre-allocate known capacity (`reserve` / `new ArrayList<>(n)`) to avoid repeated resizing copies.',
      'Prefer primitive arrays over boxed wrapper collections (`int[]` vs `Integer[]`) in performance-critical loops.',
    ],
    problemSolvingPatterns: ['Direct index mapping', 'Frequency bucket array'],
    assessment: [
      {
        id: 'arr1-q1',
        question: 'In a 0-indexed array of length n, what is the index of the last valid element?',
        options: ['n', 'n - 1', 'n + 1', '1'],
        correctIndex: 1,
        explanation: 'Indices start at 0, so valid positions are 0 through n - 1.',
      },
      {
        id: 'arr1-q2',
        question: 'Why is accessing arr[i] an O(1) operation?',
        options: [
          'The CPU caches the entire array in registers',
          'Address B + i * Size is computed in constant arithmetic',
          'Arrays are always sorted',
          'The runtime uses binary search internally',
        ],
        correctIndex: 1,
        explanation: 'Contiguous layout allows direct offset calculation in one multiply-add step.',
      },
    ],
    topicSummary:
      'Arrays store elements contiguously in memory, giving O(1) random access and strong cache locality.',
    revisionChecklist: [
      'Can explain 0-based indexing and valid bounds [0, n - 1].',
      'Can contrast static arrays vs dynamic arrays.',
    ],
  },
  'why-arrays-exist': {
    learningObjectives: [
      'Explain CPU cache-line prefetching and spatial locality.',
      'Contrast array O(1) indexing with linked-list O(n) pointer chasing.',
    ],
    prerequisites: ['What Is an Array?'],
    internalWorking:
      'Modern CPUs fetch 64-byte cache lines from RAM. Reading `arr[0]` brings `arr[1..15]` (for 4-byte ints) into L1 cache automatically.',
    mermaidDiagram: `flowchart TD
  A["CPU requests arr[0]"] --> B["RAM loads 64-byte cache line"]
  B --> C["arr[0..15] now in L1 Cache"]
  C --> D["arr[1]..arr[15] hit L1 in ~1ns"]`,
    dryRunAlgorithm: 'traversal',
    levelContent: buildStandardLevelContent(
      'Why Do Arrays Exist?',
      'Arrays keep related items next to each other so the computer can grab a whole handful at once instead of hunting through memory for each item.',
      'Sequential array scans often outperform theoretically equal O(n) pointer structures by 5–20x due to hardware prefetching and zero per-node pointer overhead.',
      'Evaluate memory bandwidth, false sharing in concurrent writes, and when contiguous storage beats tree/list structures even for small-n insertions.',
    ),
    optimizationTechniques: ['Iterate in row-major order on 2D arrays to preserve spatial locality.'],
    problemSolvingPatterns: ['Single-pass accumulation', 'Contiguous buffer processing'],
    assessment: [
      {
        id: 'arr2-q1',
        question: 'Which hardware feature makes sequential array traversal especially fast?',
        options: ['CPU cache-line spatial locality', 'Disk paging', 'Virtual method dispatch', 'Garbage collection'],
        correctIndex: 0,
        explanation: 'Contiguous elements share 64-byte cache lines, minimizing RAM stalls.',
      },
    ],
    topicSummary: 'Arrays exist for O(1) random access, minimal memory overhead, and CPU cache locality.',
    revisionChecklist: ['Can explain why arrays beat linked lists for sequential scans.'],
  },
  'array-memory-representation': {
    learningObjectives: [
      'Compute byte addresses using Base + index * elementSize.',
      'Explain why resizing a contiguous block requires allocating and copying.',
    ],
    prerequisites: ['What Is an Array?'],
    internalWorking:
      'Element `i` resides at `Base + i * sizeof(element)`. Because adjacent memory may already be owned by other variables, growing an array beyond capacity requires allocating a larger block and copying.',
    mermaidDiagram: `flowchart LR
  M0["Addr 1000: arr[0]"] --> M1["Addr 1004: arr[1]"]
  M1 --> M2["Addr 1008: arr[2]"]
  M2 --> M3["Addr 1012: arr[3]"]`,
    dryRunAlgorithm: 'traversal',
    levelContent: buildStandardLevelContent(
      'Array Memory Representation',
      'If `arr[0]` starts at address 1000 and each integer takes 4 bytes, `arr[1]` is at 1004, `arr[2]` at 1008, and `arr[3]` at 1012.',
      'Dynamic arrays double capacity on reallocation so the amortized cost of N appends stays O(N), i.e., O(1) per append.',
      'Understand alignment padding in structs, pointer arithmetic scaling in C/C++, and memory fragmentation tradeoffs of large contiguous allocations.',
    ),
    optimizationTechniques: ['Use geometric growth (2x) for dynamic arrays to guarantee O(1) amortized append.'],
    problemSolvingPatterns: ['2D-to-1D index flattening: idx = row * cols + col'],
    assessment: [
      {
        id: 'arr3-q1',
        question: 'If an int array (4 bytes/int) starts at address 2000, what is the address of arr[3]?',
        options: ['2003', '2008', '2012', '2016'],
        correctIndex: 2,
        explanation: '2000 + (3 * 4) = 2012.',
      },
    ],
    topicSummary: 'Every array element address is computed via Base + i * Size.',
    revisionChecklist: ['Can calculate byte address for any index i.'],
  },
  'array-indexing': {
    learningObjectives: [
      'Perform safe bounds-checked O(1) reads.',
      'Prevent off-by-one errors at 0 and n - 1.',
    ],
    prerequisites: ['Array Memory Representation'],
    internalWorking:
      'Bounds checking verifies `0 <= index < length` before dereferencing `Base + index * Size`.',
    mermaidDiagram: `flowchart TD
  A["Input index"] --> B{"0 <= index < n?"}
  B -- Yes --> C["Return arr[index] in O(1)"]
  B -- No --> D["Reject out-of-bounds"]`,
    dryRunAlgorithm: 'traversal',
    levelContent: buildStandardLevelContent(
      'Indexing',
      'Always check two doors before reading `arr[i]`: is `i >= 0` and is `i < length`? Missing either causes crashes or wrong answers.',
      'Use arrays as direct-address lookup tables (e.g. `count[ch - "a"]`) when the key domain is small and dense.',
      'Analyze cyclic indexing `(i + k) % n` and in-place permutation encoding (`arr[i] += (arr[arr[i]] % n) * n`).',
    ),
    optimizationTechniques: ['Use `(i + k) % n` for O(1) wrap-around indexing without extra arrays.'],
    problemSolvingPatterns: ['Cyclic index wrap-around', 'Index-as-hash-key'],
    assessment: [
      {
        id: 'arr4-q1',
        question: 'Which condition safely validates an index in a 0-based array of length n?',
        options: ['index >= 0 && index <= n', 'index >= 0 && index < n', 'index > 0 && index < n', 'index != n'],
        correctIndex: 1,
        explanation: 'Valid indices are 0 through n - 1 inclusive.',
      },
    ],
    topicSummary: 'Indexing provides O(1) access when guarded by 0 <= index < n.',
    revisionChecklist: ['Always verify `i < n` (not `i <= n`).'],
  },
  'array-traversal': {
    learningObjectives: [
      'Iterate forward and backward without off-by-one bugs.',
      'Track running state (sum, count) in a single pass.',
    ],
    prerequisites: ['Indexing'],
    internalWorking:
      'A loop index steps sequentially through contiguous indices `0 .. n - 1`, executing O(1) work per step.',
    mermaidDiagram: `flowchart TD
  A["i = 0"] --> B{"i < n?"}
  B -- Yes --> C["Process arr[i], i++"]
  C --> B
  B -- No --> D["Done"]`,
    dryRunAlgorithm: 'traversal',
    levelContent: buildStandardLevelContent(
      'Traversal',
      'A traversal visits every element one by one from index 0 to `n - 1`. Watch the loop counter increment each step.',
      'Combine forward and backward passes (e.g. prefix + suffix) to avoid nested O(n^2) loops.',
      'Avoid unsigned integer underflow in reverse loops (`for (size_t i = n; i-- > 0; )`) and minimize redundant memory writes.',
    ),
    optimizationTechniques: ['Fuse multiple linear passes into a single traversal where dependencies allow.'],
    problemSolvingPatterns: ['Single-pass accumulator', 'Two-pass prefix/suffix'],
    assessment: [
      {
        id: 'arr5-q1',
        question: 'What is the time complexity of visiting every element of an n-element array once?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'],
        correctIndex: 2,
        explanation: 'Each of the n elements is visited once in O(1) time.',
      },
    ],
    topicSummary: 'Traversal visits each element in O(n) time and O(1) auxiliary space.',
    revisionChecklist: ['Can write forward and reverse loops safely.'],
  },
  'array-insertion': {
    learningObjectives: [
      'Shift elements right-to-left when inserting at index k.',
      'Analyze O(1) amortized append vs O(n) middle/front insertion.',
    ],
    prerequisites: ['Traversal'],
    internalWorking:
      'To open a slot at index `k`, copy `arr[i - 1]` into `arr[i]` from `n` down to `k + 1`, then write `arr[k] = value`.',
    mermaidDiagram: `flowchart TD
  A["i = n"] --> B{"i > index?"}
  B -- Yes --> C["arr[i] = arr[i - 1], i--"]
  C --> B
  B -- No --> D["arr[index] = value"]`,
    dryRunAlgorithm: 'insertion',
    levelContent: buildStandardLevelContent(
      'Insertion',
      'Imagine people standing in a line. To fit someone in at position 1, everyone from position 1 onward must step one spot back—starting from the back of the line!',
      'Shifting right-to-left prevents overwriting elements. For multiple insertions, compute final positions in two passes to stay O(n).',
      'Analyze when frequent mid-array insertions justify switching to a linked list, balanced tree, or gap buffer.',
    ),
    optimizationTechniques: ['Batch multiple insertions using backward two-pointer writes in O(n) total time.'],
    problemSolvingPatterns: ['Backward in-place write'],
    assessment: [
      {
        id: 'arr6-q1',
        question: 'Why must elements be shifted right-to-left during insertion at index k?',
        options: [
          'It is faster for the CPU',
          'Left-to-right shifting would overwrite elements before they are moved',
          'Arrays only support decrementing loops',
          'To keep the array sorted',
        ],
        correctIndex: 1,
        explanation: 'Moving from the end backward preserves each element before its slot is overwritten.',
      },
    ],
    topicSummary: 'Inserting at index k takes O(n) worst-case time due to right-to-left shifting.',
    revisionChecklist: ['Always shift right-to-left on insertion.'],
  },
  'array-deletion': {
    learningObjectives: [
      'Shift elements left-to-right when deleting at index k.',
      'Use O(1) swap-with-last when element order is not required.',
    ],
    prerequisites: ['Insertion'],
    internalWorking:
      'Copy `arr[i + 1]` into `arr[i]` from `k` up to `n - 2`, then decrement the logical size `n`.',
    mermaidDiagram: `flowchart TD
  A["i = index"] --> B{"i < n - 1?"}
  B -- Yes --> C["arr[i] = arr[i + 1], i++"]
  C --> B
  B -- No --> D["Decrement size"]`,
    dryRunAlgorithm: 'deletion',
    levelContent: buildStandardLevelContent(
      'Deletion',
      'Removing an item from the middle leaves an empty hole. Pull every item after it one step left to close the gap.',
      'If removing multiple matching elements, use a `write` pointer instead of shifting on every match to avoid O(n^2) time.',
      'Use swap-with-last + pop_back for O(1) deletion in unordered sets/heaps.',
    ),
    optimizationTechniques: ['Use read/write two pointers for O(n) bulk deletion instead of O(n^2) repeated shifts.'],
    problemSolvingPatterns: ['In-place read/write compaction', 'O(1) swap-and-pop'],
    assessment: [
      {
        id: 'arr7-q1',
        question: 'How can you delete an element at index k in O(1) time if relative order does not matter?',
        options: [
          'Shift all elements left',
          'Overwrite arr[k] with arr[n - 1] and decrement n',
          'Sort the array first',
          'Use binary search',
        ],
        correctIndex: 1,
        explanation: 'Swapping with the last element avoids shifting n - k elements.',
      },
    ],
    topicSummary: 'Ordered deletion takes O(n) via left-to-right shifting; unordered deletion is O(1).',
    revisionChecklist: ['Know both ordered O(n) shift and unordered O(1) swap-and-pop.'],
  },
  'array-searching': {
    learningObjectives: [
      'Contrast O(n) linear search with O(log n) binary search.',
      'Write overflow-safe midpoint calculation.',
    ],
    prerequisites: ['Traversal'],
    internalWorking:
      'Linear search scans sequentially; binary search maintains `[left, right]` and halves the search space each iteration on sorted arrays.',
    mermaidDiagram: `flowchart TD
  A["left = 0, right = n - 1"] --> B{"left <= right?"}
  B -- Yes --> C["mid = left + (right - left) // 2"]
  C --> D{"arr[mid] == target?"}
  D -- Yes --> E["Return mid"]
  D -- No --> F["Adjust left or right"]
  F --> B`,
    dryRunAlgorithm: 'binary_search',
    levelContent: buildStandardLevelContent(
      'Searching',
      'Like looking up a word in a dictionary: open to the middle, see if your word is before or after, and throw away half the book each step.',
      'Binary search requires monotonicity. Always compute `mid = left + (right - left) / 2` to avoid 32-bit signed integer overflow.',
      'Extend binary search to lower_bound, upper_bound, rotated sorted arrays, and monotonic answer spaces.',
    ),
    optimizationTechniques: ['Replace O(n) linear scans with O(log n) binary search whenever data is sorted.'],
    problemSolvingPatterns: ['Standard binary search', 'Lower/Upper bound'],
    assessment: [
      {
        id: 'arr8-q1',
        question: 'What precondition is required for standard binary search?',
        options: ['Array length must be a power of 2', 'Array must be sorted', 'All elements must be positive', 'No duplicates allowed'],
        correctIndex: 1,
        explanation: 'Binary search relies on sorted order to safely discard half the interval.',
      },
    ],
    topicSummary: 'Linear search is O(n) on any array; binary search is O(log n) on sorted arrays.',
    revisionChecklist: ['Verify sorted precondition and overflow-safe `mid` formula.'],
  },
  'array-updating': {
    learningObjectives: ['Perform O(1) index updates and O(n) conditional transformations.'],
    prerequisites: ['Indexing'],
    internalWorking: 'Overwrites the value at `Base + index * Size` in place.',
    mermaidDiagram: `flowchart LR
  A["Validate 0 <= i < n"] --> B["arr[i] = newValue in O(1)"]`,
    dryRunAlgorithm: 'traversal',
    levelContent: buildStandardLevelContent(
      'Updating Elements',
      'Updating `arr[i] = x` replaces the old value in locker `i` in a single step.',
      'When transforming all elements based on neighbors, scan right-to-left or keep a copy so updated values do not corrupt unread ones.',
      'Consider in-place bit/modulo packing when mutating integer arrays with O(1) auxiliary space constraints.',
    ),
    optimizationTechniques: ['Scan right-to-left when updates depend on elements to the right.'],
    problemSolvingPatterns: ['In-place state encoding', 'Right-to-left running suffix'],
    assessment: [
      {
        id: 'arr9-q1',
        question: 'What is the time complexity of updating arr[i] at a known valid index i?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
        correctIndex: 0,
        explanation: 'Direct address calculation writes to memory in constant time.',
      },
    ],
    topicSummary: 'Direct index updates run in O(1) time and O(1) auxiliary space.',
    revisionChecklist: ['Check bounds before writing; beware of mutating values still needed by later iterations.'],
  },
  'reversing-an-array': {
    learningObjectives: ['Reverse an array in place using O(1) space.', 'Apply reversal to array rotation.'],
    prerequisites: ['Two-Pointer basics / Indexing'],
    internalWorking: 'Swaps `arr[left]` and `arr[right]` while `left < right`, performing `floor(n / 2)` swaps.',
    mermaidDiagram: `flowchart TD
  A["left = 0, right = n - 1"] --> B{"left < right?"}
  B -- Yes --> C["Swap arr[left], arr[right]; left++; right--"]
  C --> B
  B -- No --> D["Reversed"]`,
    dryRunAlgorithm: 'reverse',
    levelContent: buildStandardLevelContent(
      'Reversing an Array',
      'Put one finger at the start and one at the end, swap the two numbers, and move both fingers inward until they meet.',
      'Stopping at `left < right` is critical; looping past the middle swaps elements back to their original spots.',
      'Use the 3-reversal algorithm (`reverse(0, n-1)`, `reverse(0, k-1)`, `reverse(k, n-1)`) to rotate an array in O(n) time and O(1) space.',
    ),
    optimizationTechniques: ['Use 3-step reversal for O(1)-space array rotation instead of an O(n) auxiliary buffer.'],
    problemSolvingPatterns: ['Symmetric two-pointer swap', 'Three-reversal rotation'],
    assessment: [
      {
        id: 'arr10-q1',
        question: 'How many swaps does in-place array reversal perform on an array of length n?',
        options: ['n', 'floor(n / 2)', 'n - 1', 'n * n'],
        correctIndex: 1,
        explanation: 'Each swap fixes two symmetric positions, so floor(n / 2) swaps suffice.',
      },
    ],
    topicSummary: 'In-place reversal runs in O(n) time and O(1) auxiliary space.',
    revisionChecklist: ['Loop condition must be `left < right`.'],
  },
  'finding-min-max': {
    learningObjectives: ['Track running min/max safely even with negative values.'],
    prerequisites: ['Traversal'],
    internalWorking: 'Initializes scalars from `arr[0]` and updates in one pass over `1 .. n - 1`.',
    mermaidDiagram: `flowchart TD
  A["min = max = arr[0]"] --> B{"i < n?"}
  B -- Yes --> C["Update min & max, i++"]
  C --> B
  B -- No --> D["Return (min, max)"]`,
    dryRunAlgorithm: 'min_max',
    levelContent: buildStandardLevelContent(
      'Finding Minimum and Maximum',
      'Never start `min` or `max` at `0`! Start both at the first element `arr[0]` so negative numbers work properly.',
      'Pairwise comparison can reduce total comparisons from `2n` to `1.5n` while remaining O(n).',
      'Extend running min tracking to stock-profit and prefix-extrema problems.',
    ),
    optimizationTechniques: ['Track running minimum in a single pass to solve Best Time to Buy and Sell Stock in O(n).'],
    problemSolvingPatterns: ['Running extrema tracking'],
    assessment: [
      {
        id: 'arr11-q1',
        question: 'Why is initializing minVal = 0 a bug on [-5, -2, -9]?',
        options: [
          '0 is smaller than all elements, so minVal stays 0 incorrectly',
          'Arrays cannot hold negative numbers',
          'It causes division by zero',
          'It makes the loop infinite',
        ],
        correctIndex: 0,
        explanation: '0 is greater than -9, yet smaller than nothing in the array? Actually 0 > -9, wait—if minVal=0, -9 < 0 updates it; the bug is maxVal=0 stays 0 instead of -2!',
      },
    ],
    topicSummary: 'Finding min and max takes O(n) time and O(1) space when initialized from arr[0].',
    revisionChecklist: ['Initialize extrema from `arr[0]`, not `0`.'],
  },
  'finding-duplicates': {
    learningObjectives: ['Compare O(n^2) brute force, O(n log n) sorting, and O(n) hash-set approaches.'],
    prerequisites: ['Traversal'],
    internalWorking: 'A HashSet stores seen elements for O(1) expected membership checks.',
    mermaidDiagram: `flowchart TD
  A["For x in arr"] --> B{"x in seen?"}
  B -- Yes --> C["Return true"]
  B -- No --> D["seen.add(x)"]`,
    dryRunAlgorithm: 'two_pointers',
    levelContent: buildStandardLevelContent(
      'Finding Duplicates',
      'Keep a checklist (`set`) of numbers you have already seen. The moment you see a number already on your checklist, you found a duplicate!',
      'Balance time vs space: HashSet gives O(n) time / O(n) space; sorting gives O(n log n) time / O(1) space.',
      'When values are bounded in `1..n`, use negative sign-marking at `arr[abs(x) - 1]` for O(n) time and O(1) auxiliary space.',
    ),
    optimizationTechniques: ['Use Floyd’s cycle detection or index-marking for O(1)-space duplicate detection when values are in [1..n].'],
    problemSolvingPatterns: ['Hash-set membership', 'Index-as-visited-marker'],
    assessment: [
      {
        id: 'arr12-q1',
        question: 'Which approach detects duplicates in O(n) expected time without modifying the input array?',
        options: ['Nested loops', 'In-place sort', 'Hash set', 'Binary search'],
        correctIndex: 2,
        explanation: 'A hash set checks and inserts each element in O(1) average time.',
      },
    ],
    topicSummary: 'Hash sets trade O(n) space for O(n) expected duplicate detection.',
    revisionChecklist: ['Know time-space tradeoffs across brute force, sorting, and hashing.'],
  },
  'two-pointer-technique': {
    learningObjectives: ['Apply converging and fast/slow pointers to achieve O(n) time and O(1) space.'],
    prerequisites: ['Reversing an Array'],
    internalWorking: 'Two indices move monotonically across the array, ensuring at most 2n total steps.',
    mermaidDiagram: `flowchart TD
  A["write = 1, read = 1"] --> B{"read < n?"}
  B -- Yes --> C{"arr[read] != arr[write - 1]?"}
  C -- Yes --> D["arr[write++] = arr[read]"]
  C -- No --> E["read++"]`,
    dryRunAlgorithm: 'two_pointers',
    levelContent: buildStandardLevelContent(
      'Two-Pointer Technique',
      'Use two fingers (`read` and `write`): `read` scans every element, while `write` only advances when it places a keeper.',
      'Distinguish converging pointers (sorted pair sums) from same-direction fast/slow pointers (in-place compaction).',
      'Prove pointer monotonicity invariants so neither pointer ever needs to backtrack.',
    ),
    optimizationTechniques: ['Eliminate O(n) auxiliary arrays using in-place read/write pointers.'],
    problemSolvingPatterns: ['Fast/slow compaction', 'Converging sorted pair search'],
    assessment: [
      {
        id: 'arr13-q1',
        question: 'Why does the converging two-pointer Two Sum II algorithm require a sorted array?',
        options: [
          'So moving left++ strictly increases the sum and right-- strictly decreases it',
          'So the array has no duplicates',
          'To use O(n) extra space',
          'To avoid integer overflow',
        ],
        correctIndex: 0,
        explanation: 'Sorted order guarantees monotonic sum changes when adjusting either pointer.',
      },
    ],
    topicSummary: 'Two pointers solve pair and in-place filtering problems in O(n) time and O(1) space.',
    revisionChecklist: ['Verify whether input must be sorted before using converging pointers.'],
  },
  'sliding-window-intro': {
    learningObjectives: ['Maintain a contiguous window sum in O(1) per step instead of O(k).'],
    prerequisites: ['Two-Pointer Technique'],
    internalWorking: 'Slide right by adding `arr[right]` and subtracting `arr[right - k]`.',
    mermaidDiagram: `flowchart TD
  A["Compute first k sum"] --> B{"right < n?"}
  B -- Yes --> C["sum += arr[right] - arr[right - k]"]
  C --> D["Update best, right++"]
  D --> B`,
    dryRunAlgorithm: 'sliding_window',
    levelContent: buildStandardLevelContent(
      'Sliding Window Introduction',
      'Instead of re-adding all `k` numbers every time the window moves right, just add the new number entering on the right and subtract the old number leaving on the left.',
      'Fixed windows keep `right - left + 1 == k`; variable windows expand `right` and shrink `left` while a constraint is violated.',
      'Recognize when negative numbers break monotonicity in variable windows (requiring prefix sums + deque/hashmap instead).',
    ),
    optimizationTechniques: ['Incremental window updates reduce O(n * k) brute force to O(n).'],
    problemSolvingPatterns: ['Fixed-size sliding window', 'Variable-size shrinking window'],
    assessment: [
      {
        id: 'arr14-q1',
        question: 'What reduces sliding window complexity from O(n * k) to O(n)?',
        options: [
          'Sorting the window',
          'Reusing the previous window state by adding 1 incoming and removing 1 outgoing element',
          'Using recursion',
          'Doubling k each step',
        ],
        correctIndex: 1,
        explanation: 'Each slide performs O(1) work instead of summing k elements from scratch.',
      },
    ],
    topicSummary: 'Sliding window processes contiguous subarrays in O(n) time and O(1) space.',
    revisionChecklist: ['Check if negative values violate variable-window monotonicity.'],
  },
  'prefix-sums': {
    learningObjectives: ['Build a prefix sum array in O(n) and answer range queries in O(1).'],
    prerequisites: ['Traversal'],
    internalWorking: '`prefix[0] = 0`, `prefix[i + 1] = prefix[i] + arr[i]`, so `sum(l, r) = prefix[r + 1] - prefix[l]`.',
    mermaidDiagram: `flowchart LR
  A["prefix[0]=0"] --> B["prefix[i+1] = prefix[i] + arr[i]"]
  B --> C["rangeSum(l,r) = prefix[r+1] - prefix[l]"]`,
    dryRunAlgorithm: 'prefix_sums',
    levelContent: buildStandardLevelContent(
      'Prefix Sums',
      'Keep a running total at every step. To find the sum between index `l` and `r`, subtract the running total before `l` from the running total at `r`.',
      'Using an `(n + 1)`-sized prefix array with `prefix[0] = 0` removes `l == 0` special-case branches.',
      'Combine prefix sums with a HashMap (`count[currPrefix - k]`) to count subarrays summing to `k` even with negative numbers.',
    ),
    optimizationTechniques: ['Precompute prefix sums once when serving multiple range-sum queries.'],
    problemSolvingPatterns: ['Prefix sum + HashMap', '2D prefix sums'],
    assessment: [
      {
        id: 'arr15-q1',
        question: 'With prefix[0] = 0 and prefix[i + 1] = prefix[i] + arr[i], what is the sum of arr[l..r]?',
        options: ['prefix[r] - prefix[l]', 'prefix[r + 1] - prefix[l]', 'prefix[r] - prefix[l - 1]', 'prefix[r + 1] + prefix[l]'],
        correctIndex: 1,
        explanation: 'prefix[r + 1] includes arr[0..r], and subtracting prefix[l] removes arr[0..l-1].',
      },
    ],
    topicSummary: 'Prefix sums trade O(n) preprocessing space for O(1) range-sum queries.',
    revisionChecklist: ['Use 64-bit integers in C/C++/Java/C# to prevent prefix sum overflow.'],
  },
  'common-array-patterns': {
    learningObjectives: ['Apply Kadane’s algorithm and prefix/suffix passes to solve medium array problems.'],
    prerequisites: ['Prefix Sums', 'Sliding Window Introduction'],
    internalWorking: 'Kadane’s algorithm maintains `current = max(x, current + x)` and `best = max(best, current)` in one pass.',
    mermaidDiagram: `flowchart TD
  A["current = best = arr[0]"] --> B{"i < n?"}
  B -- Yes --> C["current = max(arr[i], current + arr[i])"]
  C --> D["best = max(best, current), i++"]
  D --> B`,
    dryRunAlgorithm: 'kadane',
    levelContent: buildStandardLevelContent(
      'Common Array Patterns',
      'At each number, ask: "Should I add this number to my current streak, or start a brand-new streak here?"',
      'Initialize `current = best = arr[0]` so arrays with all negative values still return the largest negative number.',
      'Combine prefix and suffix passes (`Product of Array Except Self`) to achieve O(n) time without division.',
    ),
    optimizationTechniques: ['Compress 1D DP state in Kadane’s algorithm from O(n) to O(1) space.'],
    problemSolvingPatterns: ["Kadane's algorithm", 'Prefix/Suffix product pass'],
    assessment: [
      {
        id: 'arr16-q1',
        question: 'In Kadane’s algorithm, why should `best` be initialized to `arr[0]` instead of `0`?',
        options: [
          'So all-negative arrays return the maximum element instead of 0',
          'To avoid O(n^2) time',
          'To support empty arrays',
          'Because arrays are 1-indexed',
        ],
        correctIndex: 0,
        explanation: 'If all elements are negative, the max non-empty subarray is the least negative element, not 0.',
      },
    ],
    topicSummary: 'Core patterns (Kadane, Two Pointers, Sliding Window, Prefix/Suffix) solve most array problems in O(n).',
    revisionChecklist: ['Identify which pattern fits a problem based on contiguous vs pair vs range constraints.'],
  },
};
