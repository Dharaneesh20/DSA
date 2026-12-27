import type { CurriculumLesson, CurriculumTopic } from './types.js';

const DLL_LESSONS: CurriculumLesson[] = [
  {
    order: 1,
    slug: 'what-is-a-doubly-linked-list',
    title: 'Doubly Linked List Fundamentals & Node Structure',
    introduction:
      'A doubly linked list (DLL) extends each node with both `prev` and `next` pointers, enabling bidirectional traversal and O(1) deletion given a node reference.',
    learningObjectives: [
      'Define the `Node(val, prev, next)` structure and bidirectional link invariants.',
      'Identify real-world applications: browser Back/Forward history, undo/redo stacks, and LRU caches.',
    ],
    prerequisites: ['Singly Linked Lists'],
    conceptExplanation:
      'In a singly linked list, deleting a node `x` requires knowing its predecessor `x.prev`, which takes $O(n)$ to find if you only hold `x`. A **doubly linked list** stores `prev` inside every node so `x.prev` is available in $O(1)$!\n\nEvery valid adjacent pair `(A, B)` must satisfy the symmetry invariant: `A.next == B` AND `B.prev == A`.',
    internalWorking:
      'Each node stores a value plus two pointers (`prev` and `next`). Maintaining both links symmetrically prevents broken backward traversals.',
    mermaidDiagram: `flowchart LR
  N1["10"] <--> N2["20"]
  N2 <--> N3["30"]`,
    dryRunAlgorithm: 'dll_bidirectional',
    levelContent: {
      Beginner: {
        focusTitle: 'Two-Way Chains',
        explanation:
          'Think of a doubly linked list like train cars coupled at both ends: you can walk forward to the engine or backward to the caboose.',
        walkthrough: 'Trace `10 <-> 20 <-> 30`: from `20`, `.next` is `30` and `.prev` is `10`.',
        keyTakeaway: 'Every link goes both ways: `A.next = B` and `B.prev = A`.',
      },
      Intermediate: {
        focusTitle: 'Symmetry Invariant & SLL vs DLL',
        explanation:
          'DLLs double the pointer memory per node (2 pointers instead of 1) in exchange for O(1) arbitrary node removal and O(1) tail operations.',
        walkthrough: 'Verify that both `prev` and `next` are updated on every insert or delete.',
        keyTakeaway: 'Whenever a problem needs O(1) removal by reference (like LRU Cache), choose a DLL.',
      },
      Experienced: {
        focusTitle: 'XOR Linked Lists & Intrusive DLLs',
        explanation:
          'In C, an XOR linked list packs `prev ^ next` into a single pointer field to halve pointer memory, though it sacrifices garbage-collector compatibility and debugging ease.',
        walkthrough: 'Contrast `std::list` (DLL) vs `std::forward_list` (SLL) and intrusive kernel lists.',
        keyTakeaway: 'Standard DLLs with sentinel nodes are overwhelmingly preferred for clarity and safety.',
      },
    },
    codeExamples: {
      C: `#include <stdlib.h>

struct DListNode {
    int val;
    struct DListNode *prev;
    struct DListNode *next;
};

struct DListNode* createDNode(int val) {
    struct DListNode *node = (struct DListNode *)malloc(sizeof(struct DListNode));
    node->val = val;
    node->prev = NULL;
    node->next = NULL;
    return node;
}`,
      'C++': `struct DListNode {
    int val;
    DListNode *prev;
    DListNode *next;
    DListNode(int v, DListNode *p = nullptr, DListNode *n = nullptr)
        : val(v), prev(p), next(n) {}
};`,
      Java: `public class DListNode {
    public int val;
    public DListNode prev;
    public DListNode next;
    public DListNode(int val) {
        this.val = val;
    }
}`,
      'C#': `public class DListNode {
    public int val;
    public DListNode? prev;
    public DListNode? next;
    public DListNode(int val) { this.val = val; }
}`,
      Python: `class DListNode:
    def __init__(self, val: int = 0, prev=None, next_node=None) -> None:
        self.val = val
        self.prev = prev
        self.next = next_node`,
    },
    complexity: {
      bestTime: { notation: 'O(1)', reasoning: 'Node allocation and pointer initialization take constant time.' },
      averageTime: { notation: 'O(n)', reasoning: 'Index-based lookup without a map still traverses sequentially.' },
      worstTime: { notation: 'O(n)', reasoning: 'Linear traversal from head or tail.' },
      auxiliarySpace: { notation: 'O(1)', reasoning: 'Single node creation uses constant space.' },
      totalSpace: { notation: 'O(n)', reasoning: 'n nodes each storing val, prev, and next.' },
    },
    optimizationTechniques: ['Keep both `head` and `tail` pointers so searches from index `k` can start from whichever end is closer (`O(min(k, n - k))`).'],
    commonMistakes: ['Updating `next` without updating the symmetric `prev` pointer.'],
    problemSolvingPatterns: ['Bidirectional pointer invariant'],
    practiceProblems: [
      {
        title: 'Design Browser History',
        slug: 'design-browser-history',
        difficulty: 'Medium',
        url: 'https://leetcode.com/problems/design-browser-history/',
        relatedConcept: 'Bidirectional `back` and `forward` navigation',
        recommendedOrder: 1,
      },
    ],
    assessment: [
      {
        id: 'dll1-q1',
        question: 'What is the primary advantage of a doubly linked list over a singly linked list?',
        options: [
          'O(1) random access by index',
          'O(1) deletion given a direct reference to the node and bidirectional traversal',
          'Zero pointer memory overhead',
          'Automatic sorting',
        ],
        correctIndex: 1,
        explanation: 'Having `node.prev` removes the need to traverse from `head` to find the predecessor.',
      },
    ],
    topicSummary: 'Doubly linked lists store `prev` and `next` pointers for bidirectional navigation and O(1) node unlinking.',
    revisionChecklist: ['Always maintain `A.next == B` and `B.prev == A` symmetrically.'],
  },
  {
    order: 2,
    slug: 'dll-memory-and-sentinels',
    title: 'Memory Representation & Head/Tail Sentinels',
    introduction:
      'Pairing a dummy `head` sentinel and a dummy `tail` sentinel eliminates every null-pointer edge case in doubly linked lists.',
    learningObjectives: [
      'Initialize `head <-> tail` sentinel nodes.',
      'Explain why sentinels remove empty-list, single-node, head, and tail special cases.',
    ],
    prerequisites: ['Doubly Linked List Fundamentals & Node Structure'],
    conceptExplanation:
      'Without sentinels, inserting or removing at the front or back of a DLL requires checking `if (head == null)`, `if (node == head)`, and `if (node == tail)`.\n\nWith two dummy sentinels (`head.next = tail; tail.prev = head`), every real node always sits strictly *between* two non-null nodes (`node.prev != null` and `node.next != null`)!',
    internalWorking: 'The list is empty iff `head.next == tail`. Real nodes occupy `head.next` through `tail.prev`.',
    mermaidDiagram: `flowchart LR
  H["head (dummy)"] <--> N1["10"]
  N1 <--> N2["20"]
  N2 <--> T["tail (dummy)"]`,
    dryRunAlgorithm: 'dll_insert_delete',
    levelContent: {
      Beginner: {
        focusTitle: 'Bookend Sentinels',
        explanation:
          'Imagine two permanent bookends (`head` and `tail`) on a shelf. Every real book sits between them, so you never have to worry about a book falling off an empty end.',
        walkthrough: 'Empty list: `head.next == tail` and `tail.prev == head`.',
        keyTakeaway: 'Two dummy sentinels eliminate almost all `null` checks.',
      },
      Intermediate: {
        focusTitle: 'Unified Add & Remove Helpers',
        explanation:
          'Write two tiny O(1) helpers: `addAfter(prevNode, node)` and `remove(node)`. Every push/pop front/back calls those same two helpers!',
        walkthrough: '`pushFront(x)` is `addAfter(head, x)`; `popBack()` is `remove(tail.prev)`.',
        keyTakeaway: 'Sentinels reduce 40 lines of branching code to 8 lines of bug-free pointer wiring.',
      },
      Experienced: {
        focusTitle: 'Sentinel Memory Tradeoff & Thread Safety',
        explanation:
          'Two sentinel nodes cost constant `O(1)` memory regardless of `n`, while dramatically simplifying lock-free or fine-grained hand-over-hand locking.',
        walkthrough: 'Verify `head.next != tail` before calling `remove(tail.prev)` on an empty list.',
        keyTakeaway: 'Always guard underflow (`head.next == tail`) before popping.',
      },
    },
    codeExamples: {
      C: `struct DList { struct DListNode *head, *tail; };

void initDList(struct DList *list, struct DListNode *h, struct DListNode *t) {
    h->prev = NULL; h->next = t;
    t->prev = h;    t->next = NULL;
    list->head = h; list->tail = t;
}`,
      'C++': `struct SentinelDLL {
    DListNode head{0}, tail{0};
    SentinelDLL() {
        head.next = &tail;
        tail.prev = &head;
    }
    bool empty() const { return head.next == &tail; }
};`,
      Java: `public class SentinelDLL {
    private final DListNode head = new DListNode(0);
    private final DListNode tail = new DListNode(0);
    public SentinelDLL() {
        head.next = tail;
        tail.prev = head;
    }
    public boolean isEmpty() { return head.next == tail; }
}`,
      'C#': `public class SentinelDLL {
    private readonly DListNode head = new DListNode(0);
    private readonly DListNode tail = new DListNode(0);
    public SentinelDLL() {
        head.next = tail;
        tail.prev = head;
    }
    public bool IsEmpty() => ReferenceEquals(head.next, tail);
}`,
      Python: `class SentinelDLL:
    def __init__(self) -> None:
        self.head = DListNode(0)
        self.tail = DListNode(0)
        self.head.next = self.tail
        self.tail.prev = self.head

    def is_empty(self) -> bool:
        return self.head.next is self.tail`,
    },
    complexity: {
      bestTime: { notation: 'O(1)', reasoning: 'Sentinel initialization and emptiness checks take constant time.' },
      averageTime: { notation: 'O(1)', reasoning: 'No traversal needed.' },
      worstTime: { notation: 'O(1)', reasoning: 'Constant pointer wiring.' },
      auxiliarySpace: { notation: 'O(1)', reasoning: 'Exactly two sentinel nodes regardless of list length n.' },
      totalSpace: { notation: 'O(n)', reasoning: 'n real nodes plus 2 sentinels.' },
    },
    optimizationTechniques: ['Embed `head` and `tail` sentinels directly inside the container struct in C/C++.'],
    commonMistakes: ['Forgetting to check `isEmpty()` before removing `head.next` or `tail.prev` (which would unlink a sentinel!).'],
    problemSolvingPatterns: ['Dual-sentinel bookends'],
    practiceProblems: [
      {
        title: 'Design Linked List',
        slug: 'design-linked-list',
        difficulty: 'Medium',
        url: 'https://leetcode.com/problems/design-linked-list/',
        relatedConcept: 'Sentinel-backed doubly linked list',
        recommendedOrder: 1,
      },
    ],
    assessment: [
      {
        id: 'dll2-q1',
        question: 'In a sentinel-backed DLL (`head <-> ... <-> tail`), how do you test if the list is empty?',
        options: ['head == null', 'head.next == tail', 'tail.next == head', 'head.val == 0'],
        correctIndex: 1,
        explanation: 'When no real nodes exist between the sentinels, `head.next` points directly to `tail`.',
      },
    ],
    topicSummary: 'Dummy `head` and `tail` sentinels make every real node internal, eliminating null-check edge cases.',
    revisionChecklist: ['Always check `head.next != tail` before popping from front or back.'],
  },
  {
    order: 3,
    slug: 'dll-bidirectional-traversal',
    title: 'Bidirectional Traversal & Search',
    introduction:
      'Doubly linked lists can be traversed forward from `head` or backward from `tail`, cutting index-lookup distance in half.',
    learningObjectives: [
      'Implement forward (`next`) and backward (`prev`) traversals.',
      'Optimize `get(index)` by starting from `head` if `index < size / 2` else from `tail`.',
    ],
    prerequisites: ['Memory Representation & Head/Tail Sentinels'],
    conceptExplanation:
      'If a DLL tracks `size`, reaching index `k` only needs `min(k, size - 1 - k)` steps—at most `n / 2` steps! While still $O(n)$ asymptotically, this halves traversal work in practice.',
    internalWorking: 'Check `k < size / 2`: walk `.next` `k` times from `head.next`, or walk `.prev` `size - 1 - k` times from `tail.prev`.',
    mermaidDiagram: `flowchart TD
  A["Index k, size n"] --> B{"k < n / 2?"}
  B -- Yes --> C["Walk forward from head.next"]
  B -- No --> D["Walk backward from tail.prev"]`,
    dryRunAlgorithm: 'dll_bidirectional',
    levelContent: {
      Beginner: {
        focusTitle: 'Walking Forward & Backward',
        explanation:
          'Start at `head` and follow `.next` to go right; start at `tail` and follow `.prev` to go left.',
        walkthrough: 'Trace `dll_bidirectional` on `[10, 20, 30, 40]`.',
        keyTakeaway: 'Backward traversal is just as fast as forward traversal.',
      },
      Intermediate: {
        focusTitle: 'Meet-in-the-Middle Optimization',
        explanation:
          'By choosing the closer end (`head` vs `tail`), `get(index)` visits at most `n / 2` nodes.',
        walkthrough: 'Also enables `O(n)` palindrome checks without reversing half the list.',
        keyTakeaway: 'Track `size` in the DLL wrapper to unlock `min(k, n - 1 - k)` lookup.',
      },
      Experienced: {
        focusTitle: 'Bidirectional Iterators & Invalidation Rules',
        explanation:
          'In C++ `std::list`, iterators remain valid across insertions and deletions of *other* nodes—a major guarantee over `std::vector`.',
        walkthrough: 'Note that deleting a node only invalidates iterators pointing to that specific node.',
        keyTakeaway: 'Iterator stability is why caches store DLL node pointers inside HashMaps.',
      },
    },
    codeExamples: {
      C: `int getAt(struct DListNode *head, struct DListNode *tail, int size, int index) {
    if (index < 0 || index >= size) return -1;
    struct DListNode *curr;
    if (index < size / 2) {
        curr = head->next;
        for (int i = 0; i < index; i++) curr = curr->next;
    } else {
        curr = tail->prev;
        for (int i = size - 1; i > index; i--) curr = curr->prev;
    }
    return curr->val;
}`,
      'C++': `int getAt(DListNode* head, DListNode* tail, int size, int index) {
    if (index < 0 || index >= size) return -1;
    DListNode* curr;
    if (index < size / 2) {
        curr = head->next;
        for (int i = 0; i < index; i++) curr = curr->next;
    } else {
        curr = tail->prev;
        for (int i = size - 1; i > index; i--) curr = curr->prev;
    }
    return curr->val;
}`,
      Java: `public class DllTraversal {
    public static int getAt(DListNode head, DListNode tail, int size, int index) {
        if (index < 0 || index >= size) return -1;
        DListNode curr;
        if (index < size / 2) {
            curr = head.next;
            for (int i = 0; i < index; i++) curr = curr.next;
        } else {
            curr = tail.prev;
            for (int i = size - 1; i > index; i--) curr = curr.prev;
        }
        return curr.val;
    }
}`,
      'C#': `public static class DllTraversal {
    public static int GetAt(DListNode head, DListNode tail, int size, int index) {
        if (index < 0 || index >= size) return -1;
        DListNode? curr;
        if (index < size / 2) {
            curr = head.next;
            for (int i = 0; i < index; i++) curr = curr!.next;
        } else {
            curr = tail.prev;
            for (int i = size - 1; i > index; i--) curr = curr!.prev;
        }
        return curr!.val;
    }
}`,
      Python: `def get_at(head, tail, size: int, index: int) -> int:
    if index < 0 or index >= size:
        return -1
    if index < size // 2:
        curr = head.next
        for _ in range(index):
            curr = curr.next
    else:
        curr = tail.prev
        for _ in range(size - 1 - index):
            curr = curr.prev
    return curr.val`,
    },
    complexity: {
      bestTime: { notation: 'O(1)', reasoning: 'Index 0 or n - 1 is one step from head/tail.' },
      averageTime: { notation: 'O(n)', reasoning: 'Traverses at most n / 2 nodes (still linear in n).' },
      worstTime: { notation: 'O(n)', reasoning: 'Middle index n / 2 takes n / 2 steps.' },
      auxiliarySpace: { notation: 'O(1)', reasoning: 'Single traversal pointer.' },
      totalSpace: { notation: 'O(n)', reasoning: 'n nodes in the DLL.' },
    },
    optimizationTechniques: ['Start from `tail.prev` when `index >= size / 2`.'],
    commonMistakes: ['Off-by-one step count when walking backward from `tail.prev` (`size - 1 - index` steps).'],
    problemSolvingPatterns: ['Closer-end traversal', 'Iterator stability'],
    practiceProblems: [
      {
        title: 'Design Browser History',
        slug: 'design-browser-history',
        difficulty: 'Medium',
        url: 'https://leetcode.com/problems/design-browser-history/',
        relatedConcept: 'Bounded backward/forward steps',
        recommendedOrder: 1,
      },
    ],
    assessment: [
      {
        id: 'dll3-q1',
        question: 'If a sentinel DLL has `size = 100` and you call `get(98)` starting from the closer end, how many `.prev` steps from `tail.prev` are needed?',
        options: ['1', '2', '98', '50'],
        correctIndex: 0,
        explanation: 'tail.prev is index 99, so 1 `.prev` step reaches index 98.',
      },
    ],
    topicSummary: 'Tracking `size` lets DLL index lookups start from the closer end, halving worst-case steps to n / 2.',
    revisionChecklist: ['Verify `tail.prev` is index `size - 1`.'],
  },
  {
    order: 4,
    slug: 'dll-insertion-and-deletion',
    title: 'O(1) Insertion & Deletion Given Node Reference',
    introduction:
      'With a direct reference to a node (and sentinels), inserting before/after it or unlinking it takes exactly 4 pointer updates in O(1) time.',
    learningObjectives: [
      'Implement `insertBetween(left, right, node)` and `unlink(node)` in O(1).',
      'Update all 4 pointers in safe order.',
    ],
    prerequisites: ['Bidirectional Traversal & Search'],
    conceptExplanation:
      'To unlink `node` between `p = node.prev` and `n = node.next`:\n1. `p.next = n`\n2. `n.prev = p`\n\nTo insert `node` between `p` and `n`:\n1. `node.prev = p; node.next = n`\n2. `p.next = node; n.prev = node`',
    internalWorking: 'Always wire `node.prev` and `node.next` before updating `p.next` and `n.prev`.',
    mermaidDiagram: `flowchart LR
  A["p = node.prev, n = node.next"] --> B["p.next = n"]
  B --> C["n.prev = p"]`,
    dryRunAlgorithm: 'dll_insert_delete',
    levelContent: {
      Beginner: {
        focusTitle: '4-Pointer Wiring',
        explanation:
          'When removing a middle car from a two-way train, connect the car before it (`p`) directly to the car after it (`n`), both forward and backward.',
        walkthrough: 'Trace `dll_insert_delete` to see `prev` and `next` bypass the removed node.',
        keyTakeaway: 'Unlinking a DLL node takes O(1) with no loop.',
      },
      Intermediate: {
        focusTitle: 'Deque Operations on a DLL',
        explanation:
          'A sentinel DLL implements `pushFront`, `pushBack`, `popFront`, and `popBack` all in strict O(1) time.',
        walkthrough: 'Clear `node.prev = node.next = null` after unlinking in GC languages to help garbage collection.',
        keyTakeaway: 'Two helpers (`addBetween` and `unlink`) cover every DLL mutation.',
      },
      Experienced: {
        focusTitle: 'O(1) Move-to-Front & Frequency Buckets',
        explanation:
          'Combining a HashMap (`key -> DListNode*`) with `unlink(node)` + `addAfter(head, node)` powers O(1) LRU and LFU caches.',
        walkthrough: 'Analyze why singly linked lists cannot support O(1) `unlink(node)` without the predecessor.',
        keyTakeaway: 'O(1) arbitrary unlinking is the signature superpower of DLLs.',
      },
    },
    codeExamples: {
      C: `void unlinkNode(struct DListNode *node) {
    struct DListNode *p = node->prev;
    struct DListNode *n = node->next;
    p->next = n;
    n->prev = p;
}

void insertBetween(struct DListNode *p, struct DListNode *n, struct DListNode *node) {
    node->prev = p;
    node->next = n;
    p->next = node;
    n->prev = node;
}`,
      'C++': `void unlinkNode(DListNode* node) {
    node->prev->next = node->next;
    node->next->prev = node->prev;
}

void insertBetween(DListNode* p, DListNode* n, DListNode* node) {
    node->prev = p;
    node->next = n;
    p->next = node;
    n->prev = node;
}`,
      Java: `public class DllMutations {
    public static void unlinkNode(DListNode node) {
        node.prev.next = node.next;
        node.next.prev = node.prev;
    }

    public static void insertBetween(DListNode p, DListNode n, DListNode node) {
        node.prev = p;
        node.next = n;
        p.next = node;
        n.prev = node;
    }
}`,
      'C#': `public static class DllMutations {
    public static void UnlinkNode(DListNode node) {
        node.prev!.next = node.next;
        node.next!.prev = node.prev;
    }

    public static void InsertBetween(DListNode p, DListNode n, DListNode node) {
        node.prev = p;
        node.next = n;
        p.next = node;
        n.prev = node;
    }
}`,
      Python: `def unlink_node(node) -> None:
    node.prev.next = node.next
    node.next.prev = node.prev

def insert_between(p, n, node) -> None:
    node.prev = p
    node.next = n
    p.next = node
    n.prev = node`,
    },
    complexity: {
      bestTime: { notation: 'O(1)', reasoning: 'Direct pointer rewiring without searching.' },
      averageTime: { notation: 'O(1)', reasoning: 'Constant 4 pointer assignments.' },
      worstTime: { notation: 'O(1)', reasoning: 'Independent of list length n.' },
      auxiliarySpace: { notation: 'O(1)', reasoning: 'No extra memory allocated during relinking.' },
      totalSpace: { notation: 'O(n)', reasoning: 'n nodes in the list.' },
    },
    optimizationTechniques: ['Keep `unlink` and `insertBetween` as reusable primitives for Deques and Caches.'],
    commonMistakes: ['Overwriting `p.next = node` before saving `n = p.next`.'],
    problemSolvingPatterns: ['O(1) unlink & reinsert'],
    practiceProblems: [
      {
        title: 'Design Front Middle Back Queue',
        slug: 'design-front-middle-back-queue',
        difficulty: 'Medium',
        url: 'https://leetcode.com/problems/design-front-middle-back-queue/',
        relatedConcept: 'O(1) double-ended + middle pointer maintenance',
        recommendedOrder: 1,
      },
    ],
    assessment: [
      {
        id: 'dll4-q1',
        question: 'How many pointer updates are needed to unlink an internal node in a doubly linked list?',
        options: ['1', '2 (p.next = n and n.prev = p)', 'n', 'log n'],
        correctIndex: 1,
        explanation: 'Updating `node.prev.next` and `node.next.prev` bypasses the node in O(1).',
      },
    ],
    topicSummary: 'Unlinking and inserting between known DLL nodes run in strict O(1) time.',
    revisionChecklist: ['Wire `node.prev` and `node.next` before updating `p.next` and `n.prev`.'],
  },
  {
    order: 5,
    slug: 'dll-reversal-and-flattening',
    title: 'Reversal & Multi-Level Flattening',
    introduction:
      'Reversing a doubly linked list simply swaps `prev` and `next` on every node; flattening splices child DLLs inline.',
    learningObjectives: [
      'Reverse a DLL in place in O(n) time and O(1) space.',
      'Flatten a multi-level doubly linked list iteratively in O(n) time and O(1) space.',
    ],
    prerequisites: ['O(1) Insertion & Deletion Given Node Reference'],
    conceptExplanation:
      '1. **Reversal**: At each node `curr`, swap `curr.prev` and `curr.next`, then advance using `curr = curr.prev` (which was the old `curr.next`!).\n2. **Flattening**: Whenever `curr.child != null`, find the tail of `curr.child`, splice `[curr.child .. childTail]` between `curr` and `curr.next`, and set `curr.child = null`.',
    internalWorking: 'In-place flattening avoids recursion stack space by splicing child lists inline as `curr` walks forward.',
    mermaidDiagram: `flowchart TD
  A["curr = head"] --> B{"curr.child != null?"}
  B -- Yes --> C["Find childTail; splice child between curr & curr.next; curr.child = null"]
  B -- No --> D["curr = curr.next"]
  C --> D`,
    dryRunAlgorithm: 'dll_bidirectional',
    levelContent: {
      Beginner: {
        focusTitle: 'Swapping Both Arrows',
        explanation:
          'To reverse a two-way chain, flip every node’s `prev` and `next` pointers. Because `next` moved into `prev`, step forward with `curr = curr.prev`!',
        walkthrough: 'After the loop, the last processed node’s `prev` (or `temp.prev`) is the new head.',
        keyTakeaway: 'Advance with `curr = curr.prev` after swapping `prev` and `next`.',
      },
      Intermediate: {
        focusTitle: 'Multi-Level DLL Flattening',
        explanation:
          'Walk `curr` forward; whenever a `child` exists, splice the child chain right after `curr`. Continuing `curr = curr.next` naturally visits nested children too!',
        walkthrough: 'Remember to set `curr.child = null` so the output is a valid single-level DLL.',
        keyTakeaway: 'Iterative splicing flattens arbitrary nesting in O(n) time and O(1) space.',
      },
      Experienced: {
        focusTitle: 'Amortized O(n) Proof for Iterative Flattening',
        explanation:
          'Even though finding `childTail` has an inner `while` loop, each node is visited at most twice (once by `childTail` and once by `curr`), proving O(n) total time.',
        walkthrough: 'Contrast O(1)-space iterative splicing with O(depth)-space DFS flattening.',
        keyTakeaway: 'Check `if (curr.next != null) curr.next.prev = childTail` before rewiring.',
      },
    },
    codeExamples: {
      C: `struct DListNode* reverseDLL(struct DListNode* head) {
    struct DListNode *curr = head, *newHead = NULL;
    while (curr != NULL) {
        struct DListNode *tmp = curr->prev;
        curr->prev = curr->next;
        curr->next = tmp;
        newHead = curr;
        curr = curr->prev; // old next
    }
    return newHead;
}`,
      'C++': `#include <utility>
DListNode* reverseDLL(DListNode* head) {
    DListNode *curr = head, *newHead = nullptr;
    while (curr != nullptr) {
        std::swap(curr->prev, curr->next);
        newHead = curr;
        curr = curr->prev;
    }
    return newHead;
}`,
      Java: `public class DllReverse {
    public static DListNode reverseDLL(DListNode head) {
        DListNode curr = head, newHead = null;
        while (curr != null) {
            DListNode tmp = curr.prev;
            curr.prev = curr.next;
            curr.next = tmp;
            newHead = curr;
            curr = curr.prev;
        }
        return newHead;
    }
}`,
      'C#': `public static class DllReverse {
    public static DListNode? ReverseDLL(DListNode? head) {
        DListNode? curr = head, newHead = null;
        while (curr != null) {
            (curr.prev, curr.next) = (curr.next, curr.prev);
            newHead = curr;
            curr = curr.prev;
        }
        return newHead;
    }
}`,
      Python: `def reverse_dll(head):
    curr = head
    new_head = None
    while curr is not None:
        curr.prev, curr.next = curr.next, curr.prev
        new_head = curr
        curr = curr.prev
    return new_head`,
    },
    complexity: {
      bestTime: { notation: 'O(n)', reasoning: 'Every node’s prev and next pointers must be swapped.' },
      averageTime: { notation: 'O(n)', reasoning: 'Single pass over all n nodes.' },
      worstTime: { notation: 'O(n)', reasoning: 'Every node in the doubly linked list is visited in one linear pass.' },
      auxiliarySpace: { notation: 'O(1)', reasoning: 'Swaps prev and next pointers in place using constant extra pointers.' },
      totalSpace: { notation: 'O(n)', reasoning: 'Total memory is proportional to the n nodes in the doubly linked list.' },
    },
    optimizationTechniques: ['Use iterative splicing for Flatten DLL to achieve O(1) space instead of O(depth) stack.'],
    commonMistakes: ['Advancing with `curr = curr.next` after swapping `prev` and `next` (which walks backward!).'],
    problemSolvingPatterns: ['Pointer swap reversal', 'Inline child-list splicing'],
    practiceProblems: [
      {
        title: 'Flatten a Multilevel Doubly Linked List',
        slug: 'flatten-a-multilevel-doubly-linked-list',
        difficulty: 'Medium',
        url: 'https://leetcode.com/problems/flatten-a-multilevel-doubly-linked-list/',
        relatedConcept: 'In-place child DLL splicing',
        recommendedOrder: 1,
      },
    ],
    assessment: [
      {
        id: 'dll5-q1',
        question: 'After swapping `curr.prev` and `curr.next` in DLL reversal, how do you advance to the next unvisited node?',
        options: ['curr = curr.next', 'curr = curr.prev', 'curr = head', 'curr = tail'],
        correctIndex: 1,
        explanation: 'The original `curr.next` is now stored in `curr.prev`.',
      },
    ],
    topicSummary: 'DLL reversal swaps `prev`/`next` in O(n)/O(1); iterative flattening splices child lists in O(n)/O(1).',
    revisionChecklist: ['Clear `child = null` when flattening multilevel DLLs.'],
  },
  {
    order: 6,
    slug: 'dll-lru-lfu-cache-patterns',
    title: 'LRU Cache, LFU Cache & Interview Patterns',
    introduction:
      'Combining a HashMap with a sentinel Doubly Linked List is the canonical pattern for O(1) LRU Cache, LFU Cache, and All-O(1) data structures.',
    learningObjectives: [
      'Implement `LRUCache(capacity)` with O(1) `get` and O(1) `put`.',
      'Extend the pattern to frequency-bucket DLLs (`LFUCache`, `AllOne`).',
    ],
    prerequisites: ['O(1) Insertion & Deletion Given Node Reference'],
    conceptExplanation:
      '**LRU Cache** needs two capabilities in $O(1)$:\n1. Lookup by key -> **HashMap** (`key -> DListNode`)\n2. Move accessed node to MRU front & evict LRU tail -> **Sentinel Doubly Linked List**\n\nOn `get(key)`: if present, `unlink(node)` and `insertAfter(head, node)`, then return `node.val`. On `put(key, val)`: update or insert at front; if `map.size > capacity`, unlink `tail.prev` and delete its key from the map!',
    internalWorking: 'Store `key` inside `DListNode` alongside `val` so when `tail.prev` is evicted, you can delete `lruNode.key` from the HashMap in O(1).',
    mermaidDiagram: `flowchart LR
  M["HashMap[key -> Node]"] -->|"O(1) lookup"| U["unlink(node) in O(1)"]
  U --> I["insertAfter(head, node) in O(1)"]
  I --> E{"size > cap?"}
  E -- Yes --> V["Evict tail.prev & remove from HashMap"]`,
    dryRunAlgorithm: 'dll_lru_move_to_front',
    levelContent: {
      Beginner: {
        focusTitle: 'HashMap + Two-Way List = O(1) Cache',
        explanation:
          'The HashMap finds any item instantly; the Doubly Linked List keeps items ordered from Most Recently Used (front) to Least Recently Used (back).',
        walkthrough: 'Trace `dll_lru_move_to_front` when a cache hit moves the tail item to the front.',
        keyTakeaway: 'Store `key` inside the DLL node so eviction can remove the key from the map in O(1).',
      },
      Intermediate: {
        focusTitle: 'Implementing LRUCache Cleanly',
        explanation:
          'Use `head` (MRU side) and `tail` (LRU side) sentinels. Both `get` and `put` share `remove(node)` and `insertFront(node)`.',
        walkthrough: 'Handle updating an existing key in `put` without exceeding capacity.',
        keyTakeaway: 'Never forget to delete `lru.key` from the HashMap on eviction.',
      },
      Experienced: {
        focusTitle: 'LFU Cache & All O(1) Data Structure',
        explanation:
          'LFU Cache uses `key -> Node` plus `freq -> SentinelDLL` (and `minFreq` scalar) so frequency increments move a node from `freq` DLL to `freq + 1` DLL in $O(1)$ time.',
        walkthrough: 'If `freq == minFreq` and `freqDLL.isEmpty()`, increment `minFreq++`.',
        keyTakeaway: 'Nested HashMap + DLL buckets achieve strict O(1) for LFU and All-O(1).',
      },
    },
    codeExamples: {
      C: `// LRU Cache combines a hash table (key -> DNode*) with a sentinel DLL (head <-> tail).`,
      'C++': `#include <unordered_map>

class LRUCache {
    struct Node { int k, v; Node *prev = nullptr, *next = nullptr; };
    int cap;
    std::unordered_map<int, Node*> map;
    Node head{0, 0}, tail{0, 0};

    void unlink(Node* n) { n->prev->next = n->next; n->next->prev = n->prev; }
    void insertFront(Node* n) {
        n->next = head.next; n->prev = &head;
        head.next->prev = n; head.next = n;
    }
public:
    LRUCache(int capacity) : cap(capacity) { head.next = &tail; tail.prev = &head; }
    int get(int key) {
        if (!map.count(key)) return -1;
        Node* n = map[key]; unlink(n); insertFront(n); return n->v;
    }
    void put(int key, int value) {
        if (map.count(key)) { Node* n = map[key]; n->v = value; unlink(n); insertFront(n); return; }
        Node* n = new Node{key, value}; map[key] = n; insertFront(n);
        if (static_cast<int>(map.size()) > cap) {
            Node* lru = tail.prev; unlink(lru); map.erase(lru->k); delete lru;
        }
    }
};`,
      Java: `import java.util.HashMap;
import java.util.Map;

public class LRUCache {
    private static class Node { int k, v; Node prev, next; Node(int k, int v) { this.k = k; this.v = v; } }
    private final int cap;
    private final Map<Integer, Node> map = new HashMap<>();
    private final Node head = new Node(0, 0), tail = new Node(0, 0);

    public LRUCache(int capacity) { this.cap = capacity; head.next = tail; tail.prev = head; }
    private void unlink(Node n) { n.prev.next = n.next; n.next.prev = n.prev; }
    private void insertFront(Node n) { n.next = head.next; n.prev = head; head.next.prev = n; head.next = n; }

    public int get(int key) {
        Node n = map.get(key);
        if (n == null) return -1;
        unlink(n); insertFront(n);
        return n.v;
    }
    public void put(int key, int value) {
        Node n = map.get(key);
        if (n != null) { n.v = value; unlink(n); insertFront(n); return; }
        n = new Node(key, value); map.put(key, n); insertFront(n);
        if (map.size() > cap) { Node lru = tail.prev; unlink(lru); map.remove(lru.k); }
    }
}`,
      'C#': `using System.Collections.Generic;

public class LRUCache {
    private class Node { public int k, v; public Node? prev, next; public Node(int k, int v) { this.k = k; this.v = v; } }
    private readonly int cap;
    private readonly Dictionary<int, Node> map = new();
    private readonly Node head = new(0, 0), tail = new(0, 0);

    public LRUCache(int capacity) { cap = capacity; head.next = tail; tail.prev = head; }
    private void Unlink(Node n) { n.prev!.next = n.next; n.next!.prev = n.prev; }
    private void InsertFront(Node n) { n.next = head.next; n.prev = head; head.next!.prev = n; head.next = n; }

    public int Get(int key) {
        if (!map.TryGetValue(key, out var n)) return -1;
        Unlink(n); InsertFront(n); return n.v;
    }
    public void Put(int key, int value) {
        if (map.TryGetValue(key, out var n)) { n.v = value; Unlink(n); InsertFront(n); return; }
        n = new Node(key, value); map[key] = n; InsertFront(n);
        if (map.Count > cap) { var lru = tail.prev!; Unlink(lru); map.Remove(lru.k); }
    }
}`,
      Python: `class LRUCache:
    def __init__(self, capacity: int) -> None:
        self.cap = capacity
        self.map: dict[int, DListNode] = {}
        self.head = DListNode(0)
        self.tail = DListNode(0)
        self.head.next = self.tail
        self.tail.prev = self.head

    def _unlink(self, node) -> None:
        node.prev.next = node.next
        node.next.prev = node.prev

    def _insert_front(self, node) -> None:
        node.next = self.head.next
        node.prev = self.head
        self.head.next.prev = node
        self.head.next = node

    def get(self, key: int) -> int:
        if key not in self.map:
            return -1
        node = self.map[key]
        self._unlink(node)
        self._insert_front(node)
        return node.val[1]

    def put(self, key: int, value: int) -> None:
        if key in self.map:
            node = self.map[key]
            node.val = (key, value)
            self._unlink(node)
            self._insert_front(node)
            return
        node = DListNode((key, value))
        self.map[key] = node
        self._insert_front(node)
        if len(self.map) > self.cap:
            lru = self.tail.prev
            self._unlink(lru)
            del self.map[lru.val[0]]`,
    },
    complexity: {
      bestTime: { notation: 'O(1)', reasoning: 'HashMap lookup + DLL unlink/insert take constant time.' },
      averageTime: { notation: 'O(1)', reasoning: 'Expected O(1) for both get and put.' },
      worstTime: { notation: 'O(1) expected', reasoning: 'Constant pointer operations.' },
      auxiliarySpace: { notation: 'O(capacity)', reasoning: 'Stores at most capacity nodes in map and DLL.' },
      totalSpace: { notation: 'O(capacity)', reasoning: 'Bounded by cache capacity.' },
    },
    optimizationTechniques: ['Store `(key, value)` in the DLL node so LRU eviction removes the map entry in O(1).'],
    commonMistakes: ['Forgetting to move an updated key to the MRU front inside `put(key, value)`.'],
    problemSolvingPatterns: ['HashMap + Sentinel DLL', 'Frequency-bucket DLLs'],
    practiceProblems: [
      {
        title: 'LRU Cache',
        slug: 'lru-cache',
        difficulty: 'Medium',
        url: 'https://leetcode.com/problems/lru-cache/',
        relatedConcept: 'HashMap + Sentinel DLL O(1) cache',
        recommendedOrder: 1,
      },
      {
        title: 'LFU Cache',
        slug: 'lfu-cache',
        difficulty: 'Hard',
        url: 'https://leetcode.com/problems/lfu-cache/',
        relatedConcept: 'Frequency-bucket DLLs + minFreq',
        recommendedOrder: 2,
      },
      {
        title: 'All O`one Data Structure',
        slug: 'all-oone-data-structure',
        difficulty: 'Hard',
        url: 'https://leetcode.com/problems/all-oone-data-structure/',
        relatedConcept: 'Ordered count-bucket DLL',
        recommendedOrder: 3,
      },
    ],
    assessment: [
      {
        id: 'dll6-q1',
        question: 'Why must each DLL node in an LRU Cache store the `key` in addition to the `value`?',
        options: [
          'So when `tail.prev` is evicted, we can delete `lru.key` from the HashMap in O(1)',
          'Because HashMaps cannot store integers',
          'To sort the cache alphabetically',
          'To reduce space complexity to O(1)',
        ],
        correctIndex: 0,
        explanation: 'Without storing `key` on the node, finding which HashMap entry points to `tail.prev` would take O(capacity) time.',
      },
    ],
    topicSummary: 'HashMap + Sentinel DLL is the gold-standard pattern for O(1) LRU, LFU, and All-O(1) structures.',
    revisionChecklist: ['Move node to front on both `get` and existing-key `put`.'],
  },
];

export const DOUBLY_LINKED_LISTS_TOPIC: CurriculumTopic = {
  slug: 'doubly-linked-lists',
  title: 'Doubly Linked Lists',
  description:
    'Master bidirectional node chains, dual-sentinel bookends, O(1) node unlinking, in-place reversal, flattening, and O(1) LRU/LFU caches.',
  learningObjectives: [
    'Understand bidirectional `prev`/`next` invariants and dual-sentinel bookends.',
    'Implement O(1) insertion, unlinking, reversal, and LRUCache in 5 languages.',
    'Apply HashMap + DLL patterns to medium and hard system-design data structure problems.',
  ],
  prerequisites: ['Singly Linked Lists'],
  estimatedHours: 4,
  lessons: DLL_LESSONS,
};
