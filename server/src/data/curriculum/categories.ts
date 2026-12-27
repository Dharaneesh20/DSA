export type CurriculumCategoryId = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';

export interface CurriculumCategoryMeta {
  id: CurriculumCategoryId;
  title: string;
  description: string;
}

export interface TopicCatalogMeta {
  slug: string;
  title: string;
  categoryId: CurriculumCategoryId;
  difficulty: 'Beginner' | 'Intermediate' | 'Experienced';
  prerequisites: string[];
  estimatedHours: number;
  implemented: boolean;
  description: string;
}

export const CURRICULUM_CATEGORIES: CurriculumCategoryMeta[] = [
  {
    id: 'A',
    title: 'A. Foundations',
    description: 'Core algorithmic thinking, asymptotic complexity, recursion, and memory models.',
  },
  {
    id: 'B',
    title: 'B. Linear Data Structures',
    description: 'Contiguous and pointer-linked sequential structures: arrays, strings, lists, stacks, queues.',
  },
  {
    id: 'C',
    title: 'C. Searching and Sorting',
    description: 'Search spaces, divide-and-conquer sorting, and linear-time non-comparison sorts.',
  },
  {
    id: 'D',
    title: 'D. Hash-Based Structures',
    description: 'Hashing, collision handling, frequency counting, and constant-time lookup patterns.',
  },
  {
    id: 'E',
    title: 'E. Trees and Heaps',
    description: 'Hierarchical trees, balanced BSTs, priority queues, and prefix tries.',
  },
  {
    id: 'F',
    title: 'F. Graphs',
    description: 'Graph traversals, topological order, shortest paths, and minimum spanning trees.',
  },
  {
    id: 'G',
    title: 'G. Algorithmic Techniques',
    description: 'Reusable problem-solving paradigms: two pointers, sliding window, DP, greedy, bitmasking.',
  },
];

export const FULL_TOPIC_CATALOG: TopicCatalogMeta[] = [
  // A. Foundations
  { slug: 'introduction-to-dsa', title: 'Introduction to DSA', categoryId: 'A', difficulty: 'Beginner', prerequisites: [], estimatedHours: 2, implemented: false, description: 'What data structures and algorithms are and how they shape software performance.' },
  { slug: 'algorithms-and-problem-solving', title: 'Algorithms and Problem-Solving', categoryId: 'A', difficulty: 'Beginner', prerequisites: ['introduction-to-dsa'], estimatedHours: 3, implemented: false, description: 'Structured decomposition, invariants, and edge-case analysis.' },
  { slug: 'time-complexity', title: 'Time Complexity', categoryId: 'A', difficulty: 'Beginner', prerequisites: ['algorithms-and-problem-solving'], estimatedHours: 3, implemented: false, description: 'Counting primitive operations and growth rates as input scales.' },
  { slug: 'space-complexity', title: 'Space Complexity', categoryId: 'A', difficulty: 'Beginner', prerequisites: ['time-complexity'], estimatedHours: 2, implemented: false, description: 'Auxiliary working memory vs total input memory.' },
  { slug: 'big-o-notation', title: 'Big O Notation', categoryId: 'A', difficulty: 'Beginner', prerequisites: ['time-complexity', 'space-complexity'], estimatedHours: 3, implemented: false, description: 'Asymptotic upper, tight, and lower bounds (O, Theta, Omega).' },
  { slug: 'best-average-worst-cases', title: 'Best, Average & Worst Cases', categoryId: 'A', difficulty: 'Beginner', prerequisites: ['big-o-notation'], estimatedHours: 2, implemented: false, description: 'Input-dependent runtime analysis and amortized guarantees.' },
  { slug: 'recursion-fundamentals', title: 'Recursion Fundamentals', categoryId: 'A', difficulty: 'Intermediate', prerequisites: ['best-average-worst-cases'], estimatedHours: 4, implemented: false, description: 'Base cases, recurrence relations, and call-stack frames.' },
  { slug: 'memory-management', title: 'Memory Management', categoryId: 'A', difficulty: 'Beginner', prerequisites: ['introduction-to-dsa'], estimatedHours: 2, implemented: false, description: 'Byte addressing, alignment, and contiguous vs dynamic allocation.' },
  { slug: 'stack-and-heap-memory', title: 'Stack and Heap Memory', categoryId: 'A', difficulty: 'Intermediate', prerequisites: ['memory-management'], estimatedHours: 2, implemented: false, description: 'Automatic call-stack frames vs dynamic heap lifetimes.' },
  { slug: 'pointers-and-references', title: 'Pointers and References', categoryId: 'A', difficulty: 'Intermediate', prerequisites: ['stack-and-heap-memory'], estimatedHours: 3, implemented: false, description: 'Memory indirection, aliasing, and reference semantics across languages.' },

  // B. Linear Data Structures
  { slug: 'arrays', title: 'Arrays', categoryId: 'B', difficulty: 'Beginner', prerequisites: [], estimatedHours: 10, implemented: true, description: 'Contiguous memory, O(1) indexing, traversal, insertion, deletion, two pointers, sliding window, and prefix sums.' },
  { slug: 'strings', title: 'Strings', categoryId: 'B', difficulty: 'Beginner', prerequisites: ['arrays'], estimatedHours: 6, implemented: true, description: 'Character encodings, immutability, palindromes, anagrams, sliding windows, and KMP pattern matching.' },
  { slug: 'singly-linked-lists', title: 'Singly Linked Lists', categoryId: 'B', difficulty: 'Beginner', prerequisites: ['arrays'], estimatedHours: 5, implemented: true, description: 'Node chains, dummy heads, reversal, fast/slow cycle detection, and merging.' },
  { slug: 'doubly-linked-lists', title: 'Doubly Linked Lists', categoryId: 'B', difficulty: 'Intermediate', prerequisites: ['singly-linked-lists'], estimatedHours: 4, implemented: true, description: 'Bidirectional links, dual sentinels, O(1) unlinking, and O(1) LRU/LFU caches.' },
  { slug: 'circular-linked-lists', title: 'Circular Linked Lists', categoryId: 'B', difficulty: 'Intermediate', prerequisites: ['singly-linked-lists'], estimatedHours: 3, implemented: true, description: 'Ring-structured node chains, tail-pointer O(1) operations, and Josephus elimination.' },
  { slug: 'stacks', title: 'Stacks', categoryId: 'B', difficulty: 'Beginner', prerequisites: ['arrays'], estimatedHours: 4, implemented: false, description: 'LIFO semantics, parenthesis matching, and monotonic stacks.' },
  { slug: 'queues', title: 'Queues', categoryId: 'B', difficulty: 'Beginner', prerequisites: ['arrays'], estimatedHours: 3, implemented: false, description: 'FIFO buffering and BFS traversal queues.' },
  { slug: 'circular-queues', title: 'Circular Queues', categoryId: 'B', difficulty: 'Intermediate', prerequisites: ['queues'], estimatedHours: 3, implemented: false, description: 'Fixed-capacity ring buffers with modulo wrap-around.' },
  { slug: 'deques', title: 'Deques', categoryId: 'B', difficulty: 'Intermediate', prerequisites: ['queues'], estimatedHours: 3, implemented: false, description: 'Double-ended queues and monotonic sliding-window maximums.' },

  // C. Searching and Sorting
  { slug: 'linear-search', title: 'Linear Search', categoryId: 'C', difficulty: 'Beginner', prerequisites: ['arrays'], estimatedHours: 1, implemented: false, description: 'Sequential scanning on unsorted collections.' },
  { slug: 'binary-search', title: 'Binary Search', categoryId: 'C', difficulty: 'Beginner', prerequisites: ['arrays'], estimatedHours: 4, implemented: false, description: 'Logarithmic halving on monotonic/sorted arrays.' },
  { slug: 'binary-search-variations', title: 'Binary Search Variations', categoryId: 'C', difficulty: 'Intermediate', prerequisites: ['binary-search'], estimatedHours: 5, implemented: false, description: 'Lower/upper bounds, rotated arrays, and binary search on answer.' },
  { slug: 'bubble-sort', title: 'Bubble Sort', categoryId: 'C', difficulty: 'Beginner', prerequisites: ['arrays'], estimatedHours: 1, implemented: false, description: 'Adjacent swapping with early-exit optimization.' },
  { slug: 'selection-sort', title: 'Selection Sort', categoryId: 'C', difficulty: 'Beginner', prerequisites: ['arrays'], estimatedHours: 1, implemented: false, description: 'Repeated minimum selection with minimal writes.' },
  { slug: 'insertion-sort', title: 'Insertion Sort', categoryId: 'C', difficulty: 'Beginner', prerequisites: ['arrays'], estimatedHours: 2, implemented: false, description: 'Adaptive online sorting fast on nearly-sorted inputs.' },
  { slug: 'merge-sort', title: 'Merge Sort', categoryId: 'C', difficulty: 'Intermediate', prerequisites: ['arrays'], estimatedHours: 4, implemented: false, description: 'Stable O(n log n) divide-and-conquer sorting.' },
  { slug: 'quick-sort', title: 'Quick Sort', categoryId: 'C', difficulty: 'Intermediate', prerequisites: ['arrays'], estimatedHours: 4, implemented: false, description: 'In-place partitioning, pivot selection, and randomized bounds.' },
  { slug: 'heap-sort', title: 'Heap Sort', categoryId: 'C', difficulty: 'Intermediate', prerequisites: ['heaps'], estimatedHours: 3, implemented: false, description: 'In-place O(n log n) sorting using a max-heap.' },
  { slug: 'counting-sort', title: 'Counting Sort', categoryId: 'C', difficulty: 'Intermediate', prerequisites: ['arrays'], estimatedHours: 2, implemented: false, description: 'Linear-time O(n + k) sorting for bounded integer keys.' },
  { slug: 'radix-sort', title: 'Radix Sort', categoryId: 'C', difficulty: 'Experienced', prerequisites: ['counting-sort'], estimatedHours: 3, implemented: false, description: 'Digit-by-digit stable linear sorting.' },

  // D. Hash-Based Structures
  { slug: 'hash-tables', title: 'Hash Tables', categoryId: 'D', difficulty: 'Beginner', prerequisites: ['arrays'], estimatedHours: 4, implemented: false, description: 'Hash functions, load factors, and bucket arrays.' },
  { slug: 'hash-maps', title: 'Hash Maps', categoryId: 'D', difficulty: 'Beginner', prerequisites: ['hash-tables'], estimatedHours: 3, implemented: false, description: 'Key-value associations and complement lookups.' },
  { slug: 'hash-sets', title: 'Hash Sets', categoryId: 'D', difficulty: 'Beginner', prerequisites: ['hash-tables'], estimatedHours: 2, implemented: false, description: 'Unique membership tracking in O(1) expected time.' },
  { slug: 'hash-collisions', title: 'Hash Collisions', categoryId: 'D', difficulty: 'Intermediate', prerequisites: ['hash-tables'], estimatedHours: 3, implemented: false, description: 'Separate chaining vs open addressing and probing.' },
  { slug: 'frequency-counting', title: 'Frequency Counting', categoryId: 'D', difficulty: 'Beginner', prerequisites: ['hash-maps'], estimatedHours: 3, implemented: false, description: 'Histograms, anagrams, and majority elements.' },
  { slug: 'hashing-patterns', title: 'Hashing Patterns', categoryId: 'D', difficulty: 'Intermediate', prerequisites: ['hash-maps'], estimatedHours: 4, implemented: false, description: 'Prefix-sum + hashmap, rolling hashes, and canonical keys.' },

  // E. Trees and Heaps
  { slug: 'binary-trees', title: 'Binary Trees', categoryId: 'E', difficulty: 'Intermediate', prerequisites: ['queues'], estimatedHours: 4, implemented: false, description: 'Hierarchical tree nodes, depth, diameter, and symmetry.' },
  { slug: 'binary-tree-traversals', title: 'Binary Tree Traversals', categoryId: 'E', difficulty: 'Intermediate', prerequisites: ['binary-trees'], estimatedHours: 4, implemented: false, description: 'Preorder, inorder, postorder, and level-order traversals.' },
  { slug: 'binary-search-trees', title: 'Binary Search Trees', categoryId: 'E', difficulty: 'Intermediate', prerequisites: ['binary-tree-traversals'], estimatedHours: 4, implemented: false, description: 'BST ordering invariant, search, insert, and delete.' },
  { slug: 'avl-trees', title: 'AVL Trees', categoryId: 'E', difficulty: 'Experienced', prerequisites: ['binary-search-trees'], estimatedHours: 4, implemented: false, description: 'Height-balanced BSTs and LL/RR/LR/RL rotations.' },
  { slug: 'balanced-trees', title: 'Balanced Trees', categoryId: 'E', difficulty: 'Experienced', prerequisites: ['avl-trees'], estimatedHours: 4, implemented: false, description: 'Red-Black trees, B-Trees, and guaranteed O(log n) height.' },
  { slug: 'heaps', title: 'Heaps', categoryId: 'E', difficulty: 'Intermediate', prerequisites: ['arrays'], estimatedHours: 4, implemented: false, description: 'Array-backed complete binary trees and heapify.' },
  { slug: 'priority-queues', title: 'Priority Queues', categoryId: 'E', difficulty: 'Intermediate', prerequisites: ['heaps'], estimatedHours: 3, implemented: false, description: 'Top-K elements, k-way merge, and scheduling.' },
  { slug: 'tries', title: 'Tries', categoryId: 'E', difficulty: 'Intermediate', prerequisites: ['strings'], estimatedHours: 4, implemented: false, description: 'Prefix trees for autocomplete and dictionary search.' },

  // F. Graphs
  { slug: 'graph-representations', title: 'Graph Representations', categoryId: 'F', difficulty: 'Intermediate', prerequisites: ['arrays'], estimatedHours: 3, implemented: false, description: 'Adjacency lists, adjacency matrices, and edge lists.' },
  { slug: 'bfs', title: 'Breadth-First Search (BFS)', categoryId: 'F', difficulty: 'Intermediate', prerequisites: ['graph-representations', 'queues'], estimatedHours: 4, implemented: false, description: 'Level-by-level exploration and unweighted shortest paths.' },
  { slug: 'dfs', title: 'Depth-First Search (DFS)', categoryId: 'F', difficulty: 'Intermediate', prerequisites: ['graph-representations'], estimatedHours: 4, implemented: false, description: 'Recursive/stack exploration, entry/exit times.' },
  { slug: 'connected-components', title: 'Connected Components', categoryId: 'F', difficulty: 'Intermediate', prerequisites: ['bfs', 'dfs'], estimatedHours: 3, implemented: false, description: 'Counting islands and strongly connected regions.' },
  { slug: 'cycle-detection', title: 'Cycle Detection', categoryId: 'F', difficulty: 'Intermediate', prerequisites: ['dfs'], estimatedHours: 3, implemented: false, description: 'Undirected parent tracking and directed 3-color DFS.' },
  { slug: 'topological-sorting', title: 'Topological Sorting', categoryId: 'F', difficulty: 'Intermediate', prerequisites: ['cycle-detection'], estimatedHours: 4, implemented: false, description: "Kahn's BFS in-degree algorithm and DAG ordering." },
  { slug: 'dijkstras-algorithm', title: "Dijkstra's Algorithm", categoryId: 'F', difficulty: 'Experienced', prerequisites: ['priority-queues', 'bfs'], estimatedHours: 5, implemented: false, description: 'Non-negative weighted shortest paths with a min-heap.' },
  { slug: 'bellman-ford', title: 'Bellman-Ford', categoryId: 'F', difficulty: 'Experienced', prerequisites: ['dijkstras-algorithm'], estimatedHours: 4, implemented: false, description: 'Edge relaxation supporting negative weights and cycle detection.' },
  { slug: 'floyd-warshall', title: 'Floyd-Warshall', categoryId: 'F', difficulty: 'Experienced', prerequisites: ['graph-representations'], estimatedHours: 4, implemented: false, description: 'All-pairs shortest paths via intermediate vertex DP.' },
  { slug: 'minimum-spanning-trees', title: 'Minimum Spanning Trees', categoryId: 'F', difficulty: 'Experienced', prerequisites: ['graph-representations'], estimatedHours: 3, implemented: false, description: 'Cut property and spanning tree fundamentals.' },
  { slug: 'kruskals-algorithm', title: "Kruskal's Algorithm", categoryId: 'F', difficulty: 'Experienced', prerequisites: ['minimum-spanning-trees', 'union-find'], estimatedHours: 4, implemented: false, description: 'Greedy edge-sorted MST construction with DSU.' },
  { slug: 'prims-algorithm', title: "Prim's Algorithm", categoryId: 'F', difficulty: 'Experienced', prerequisites: ['minimum-spanning-trees', 'priority-queues'], estimatedHours: 4, implemented: false, description: 'Vertex-growing MST with a min-priority queue.' },

  // G. Algorithmic Techniques
  { slug: 'two-pointers', title: 'Two Pointers', categoryId: 'G', difficulty: 'Intermediate', prerequisites: ['arrays'], estimatedHours: 4, implemented: false, description: 'Converging and fast/slow pointer patterns.' },
  { slug: 'sliding-window', title: 'Sliding Window', categoryId: 'G', difficulty: 'Intermediate', prerequisites: ['arrays'], estimatedHours: 4, implemented: false, description: 'Fixed and variable contiguous subarray windows.' },
  { slug: 'prefix-sums', title: 'Prefix Sums', categoryId: 'G', difficulty: 'Beginner', prerequisites: ['arrays'], estimatedHours: 3, implemented: false, description: 'Cumulative sums for O(1) range queries.' },
  { slug: 'difference-arrays', title: 'Difference Arrays', categoryId: 'G', difficulty: 'Intermediate', prerequisites: ['prefix-sums'], estimatedHours: 3, implemented: false, description: 'O(1) range updates reconstructed via prefix sum.' },
  { slug: 'divide-and-conquer', title: 'Divide and Conquer', categoryId: 'G', difficulty: 'Intermediate', prerequisites: ['arrays'], estimatedHours: 4, implemented: false, description: 'Splitting problems into independent subproblems and combining results.' },
  { slug: 'greedy-algorithms', title: 'Greedy Algorithms', categoryId: 'G', difficulty: 'Intermediate', prerequisites: ['arrays'], estimatedHours: 5, implemented: false, description: 'Interval scheduling, reachability, and exchange arguments.' },
  { slug: 'backtracking', title: 'Backtracking', categoryId: 'G', difficulty: 'Intermediate', prerequisites: ['arrays'], estimatedHours: 5, implemented: false, description: 'Subsets, permutations, N-Queens, and pruning.' },
  { slug: 'dynamic-programming', title: 'Dynamic Programming', categoryId: 'G', difficulty: 'Experienced', prerequisites: ['arrays'], estimatedHours: 8, implemented: false, description: 'Optimal substructure and overlapping subproblems.' },
  { slug: 'memoization', title: 'Memoization', categoryId: 'G', difficulty: 'Intermediate', prerequisites: ['dynamic-programming'], estimatedHours: 4, implemented: false, description: 'Top-down recursive DP with state caching.' },
  { slug: 'tabulation', title: 'Tabulation', categoryId: 'G', difficulty: 'Intermediate', prerequisites: ['dynamic-programming'], estimatedHours: 4, implemented: false, description: 'Bottom-up iterative DP and space compression.' },
  { slug: 'bit-manipulation', title: 'Bit Manipulation', categoryId: 'G', difficulty: 'Intermediate', prerequisites: ['arrays'], estimatedHours: 4, implemented: false, description: 'XOR tricks, bitmasks, and low-level arithmetic.' },
  { slug: 'union-find', title: 'Union-Find (DSU)', categoryId: 'G', difficulty: 'Experienced', prerequisites: ['arrays'], estimatedHours: 4, implemented: false, description: 'Disjoint sets with path compression and union by rank.' },
  { slug: 'segment-trees', title: 'Segment Trees', categoryId: 'G', difficulty: 'Experienced', prerequisites: ['divide-and-conquer'], estimatedHours: 6, implemented: false, description: 'O(log n) range queries and point/lazy updates.' },
  { slug: 'fenwick-trees', title: 'Fenwick Trees (BIT)', categoryId: 'G', difficulty: 'Experienced', prerequisites: ['prefix-sums', 'bit-manipulation'], estimatedHours: 5, implemented: false, description: 'Compact Binary Indexed Trees for dynamic prefix sums.' },
];
