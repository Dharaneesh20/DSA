import type { CurriculumLesson, CurriculumTopic } from './types.js';

const SLL_LESSONS: CurriculumLesson[] = [
  {
    order: 1,
    slug: 'what-is-a-singly-linked-list',
    title: 'Singly Linked List Fundamentals & Node Structure',
    introduction:
      'A singly linked list is a linear data structure made of independent heap-allocated nodes, where each node stores a value and a pointer (`next`) to the following node.',
    learningObjectives: [
      'Define the `Node(val, next)` structure and `head` / `null` terminator.',
      'Explain why linked lists allow O(1) head insertion without shifting elements.',
      'Identify real-world applications: undo stacks, hash-table chaining, and memory allocators.',
    ],
    prerequisites: ['Arrays & Contiguous Memory'],
    conceptExplanation:
      'Unlike an array, a singly linked list does **not** store elements next to each other in memory. Instead, each node holds:\n1. `val` (the data payload)\n2. `next` (a pointer/reference to the next node, or `null` at the tail).\n\nAccess starts at `head`. Reaching index `k` requires following `k` `next` pointers sequentially in $O(k)$ time.',
    internalWorking:
      'Each node is allocated individually on the heap. In C/C++, `struct ListNode` stores a raw pointer; in Java/C#/Python, each node object holds an object reference to the next node.',
    mermaidDiagram: `flowchart LR
  H["head"] --> N1["10 | next"]
  N1 --> N2["20 | next"]
  N2 --> N3["30 | null"]`,
    dryRunAlgorithm: 'sll_traversal',
    levelContent: {
      Beginner: {
        focusTitle: 'Nodes & Treasure-Hunt Links',
        explanation:
          'Think of a singly linked list as a treasure hunt: `head` gives you the first clue, and each clue holds a value plus the address of the next clue until `null`.',
        walkthrough: 'Trace `10 -> 20 -> 30 -> null`: start at `head` (10), follow `.next` to 20, then 30, then stop at `null`.',
        keyTakeaway: 'You can only move forward—there is no `arr[i]` instant jump.',
      },
      Intermediate: {
        focusTitle: 'Node Layout & Pointer Invariants',
        explanation:
          'Every operation must maintain two invariants: `head` points to the first node (or `null` if empty) and the tail node’s `next` is `null`.',
        walkthrough: 'Always check `head == null` before dereferencing `head.next`.',
        keyTakeaway: 'Guard against null-pointer dereferences on empty and 1-node lists.',
      },
      Experienced: {
        focusTitle: 'Pointer Overhead & Cache Behavior',
        explanation:
          'Each node incurs per-object heap allocation overhead plus a 4- or 8-byte `next` pointer, and scattered heap addresses cause frequent CPU cache misses.',
        walkthrough: 'Compare singly linked lists vs unrolled linked lists and dynamic arrays for sequential vs random workloads.',
        keyTakeaway: 'Prefer contiguous arrays unless O(1) arbitrary splicing with an existing node reference is required.',
      },
    },
    codeExamples: {
      C: `#include <stdio.h>
#include <stdlib.h>

struct ListNode {
    int val;
    struct ListNode *next;
};

struct ListNode* createNode(int val, struct ListNode *next) {
    struct ListNode *node = (struct ListNode *)malloc(sizeof(struct ListNode));
    node->val = val;
    node->next = next;
    return node;
}`,
      'C++': `struct ListNode {
    int val;
    ListNode *next;
    ListNode(int v, ListNode *n = nullptr) : val(v), next(n) {}
};`,
      Java: `public class ListNode {
    public int val;
    public ListNode next;
    public ListNode(int val, ListNode next) {
        this.val = val;
        this.next = next;
    }
}`,
      'C#': `public class ListNode {
    public int val;
    public ListNode? next;
    public ListNode(int val, ListNode? next = null) {
        this.val = val;
        this.next = next;
    }
}`,
      Python: `class ListNode:
    def __init__(self, val: int = 0, next_node: "ListNode | None" = None) -> None:
        self.val = val
        self.next = next_node`,
    },
    complexity: {
      bestTime: { notation: 'O(1)', reasoning: 'Creating a single node or reading head.val takes constant time.' },
      averageTime: { notation: 'O(n)', reasoning: 'Accessing the k-th node requires following k next pointers.' },
      worstTime: { notation: 'O(n)', reasoning: 'Reaching the tail without a tail pointer traverses all n nodes.' },
      auxiliarySpace: { notation: 'O(1)', reasoning: 'Single node creation allocates constant space.' },
      totalSpace: { notation: 'O(n)', reasoning: 'n nodes each storing a value and one next pointer.' },
    },
    optimizationTechniques: ['Maintain a `tail` pointer alongside `head` to make tail appends O(1).'],
    commonMistakes: [
      'Dereferencing `node.next` without checking `node != null`.',
      'Losing the `head` reference while advancing a traversal pointer directly on `head`.',
    ],
    problemSolvingPatterns: ['Separate `curr` traversal pointer', 'Tail pointer caching'],
    practiceProblems: [
      {
        title: 'Convert Binary Number in a Linked List to Integer',
        slug: 'convert-binary-number-in-a-linked-list-to-integer',
        difficulty: 'Easy',
        url: 'https://leetcode.com/problems/convert-binary-number-in-a-linked-list-to-integer/',
        relatedConcept: 'Sequential node traversal and bit accumulation',
        recommendedOrder: 1,
      },
    ],
    assessment: [
      {
        id: 'sll1-q1',
        question: 'Why does accessing the k-th element of a singly linked list take O(k) time instead of O(1)?',
        options: [
          'Nodes are not contiguous in memory, so pointers must be followed sequentially from head',
          'Linked lists are always sorted',
          'Heap memory is read-only',
          'Each node stores two values',
        ],
        correctIndex: 0,
        explanation: 'Without contiguous layout, there is no Base + k * Size offset formula.',
      },
    ],
    topicSummary: 'Singly linked lists chain heap nodes via `next` pointers, trading O(1) indexing for O(1) pointer splicing.',
    revisionChecklist: ['Never mutate `head` during read-only traversal; use `curr = head`.'],
  },
  {
    order: 2,
    slug: 'sll-memory-representation',
    title: 'Memory Representation & Arrays vs Linked Lists',
    introduction:
      'Comparing contiguous arrays against pointer-linked nodes clarifies when each structure wins in time, memory, and cache efficiency.',
    learningObjectives: [
      'Compare memory overhead per element (0 pointer bytes in arrays vs 1 pointer per node in SLL).',
      'Explain why linked lists avoid contiguous reallocation spikes.',
    ],
    prerequisites: ['Singly Linked List Fundamentals & Node Structure'],
    conceptExplanation:
      'Arrays require a single contiguous block and occasional $O(n)$ resizing copies when full. Singly linked lists allocate each node independently anywhere on the heap—never needing a contiguous resize, at the cost of extra `next` pointer memory and non-contiguous cache misses.',
    internalWorking:
      'On 64-bit systems, a `ListNode` with a 4-byte `int` + 8-byte `next` pointer is padded to 16 bytes (plus allocator metadata), compared to 4 bytes per `int` in an array.',
    mermaidDiagram: `flowchart TD
  A["Need O(1) random access or cache speed?"] -- Yes --> B["Use Array / Dynamic Array"]
  A -- No --> C["Frequent O(1) head/mid splicing with node ref?"]
  C -- Yes --> D["Use Singly Linked List"]`,
    dryRunAlgorithm: 'sll_traversal',
    levelContent: {
      Beginner: {
        focusTitle: 'Arrays vs Linked Lists Side by Side',
        explanation:
          'Arrays are like connected train cars with fixed seats; linked lists are like independent cars linked by chains that can sit anywhere in the yard.',
        walkthrough: 'Compare lookup (`O(1)` vs `O(n)`) and head insertion (`O(n)` vs `O(1)`).',
        keyTakeaway: 'Arrays win on indexing; linked lists win on O(1) head/known-node insertion.',
      },
      Intermediate: {
        focusTitle: 'Space Overhead & Amortization',
        explanation:
          'A linked list uses extra pointer space per element (`O(n)` overhead) but never suffers `2x` resize spikes.',
        walkthrough: 'Evaluate memory footprint for 1 million 32-bit integers in an array (~4 MB) vs a linked list (~16–32 MB).',
        keyTakeaway: 'Choose linked lists only when pointer manipulation dominates random indexing.',
      },
      Experienced: {
        focusTitle: 'Cache Misses & Intrusive Linked Lists',
        explanation:
          'In systems programming (Linux kernel `list_head`), intrusive linked lists embed the `next` pointer inside the payload struct to eliminate separate node allocations.',
        walkthrough: 'Contrast standard heap-node lists with intrusive lists and arena/pool allocators.',
        keyTakeaway: 'Pool-allocating nodes restores spatial locality while keeping O(1) splicing.',
      },
    },
    codeExamples: {
      C: `#include <stdio.h>
struct ListNode { int val; struct ListNode *next; };
// sizeof(struct ListNode) on 64-bit is typically 16 bytes (4 int + 4 padding + 8 ptr)`,
      'C++': `#include <cstddef>
struct ListNode { int val; ListNode *next; };
// Static check: sizeof(ListNode) >= sizeof(int) + sizeof(void*)`,
      Java: `// Each Java ListNode object carries a 12-16 byte object header + int + reference (~24-32 bytes total).`,
      'C#': `// Each C# class instance carries object header + method table pointer + int + next reference.`,
      Python: `# A Python ListNode instance stores __dict__ (or __slots__) + PyObject header.`,
    },
    complexity: {
      bestTime: { notation: 'O(1)', reasoning: 'Head insertion and node relinking take constant time.' },
      averageTime: { notation: 'O(n)', reasoning: 'Index lookup requires sequential pointer traversal.' },
      worstTime: { notation: 'O(n)', reasoning: 'Tail access without a tail pointer traverses all n nodes.' },
      auxiliarySpace: { notation: 'O(1)', reasoning: 'Comparing/relinking nodes uses constant extra pointers.' },
      totalSpace: { notation: 'O(n)', reasoning: 'n nodes plus n next-pointer fields.' },
    },
    optimizationTechniques: ['Use `__slots__` in Python `ListNode` classes to reduce per-node memory overhead.'],
    commonMistakes: [
      'Choosing a linked list solely to avoid array resizing when dynamic array amortized append is already O(1).',
    ],
    problemSolvingPatterns: ['Pointer-based in-place relinking'],
    practiceProblems: [
      {
        title: 'Design Linked List',
        slug: 'design-linked-list',
        difficulty: 'Medium',
        url: 'https://leetcode.com/problems/design-linked-list/',
        relatedConcept: 'Full linked list memory & pointer invariants',
        recommendedOrder: 1,
      },
    ],
    assessment: [
      {
        id: 'sll2-q1',
        question: 'Which operation is strictly faster on a singly linked list (with head pointer) than on a dynamic array?',
        options: ['Random access at index i', 'Inserting at the front (head)', 'Binary search', 'Sequential sum'],
        correctIndex: 1,
        explanation: 'Head insertion is O(1) in a linked list vs O(n) shifting in an array.',
      },
    ],
    topicSummary: 'Linked lists eliminate contiguous resize copies at the cost of pointer memory and cache misses.',
    revisionChecklist: ['Know O(1) vs O(n) tradeoffs between arrays and singly linked lists.'],
  },
  {
    order: 3,
    slug: 'sll-traversal-and-search',
    title: 'Traversal & Linear Search',
    introduction:
      'Traversing a singly linked list uses a moving `curr` pointer until `curr == null` to count length, print values, or search for a target.',
    learningObjectives: [
      'Implement safe traversal and linear search without mutating `head`.',
      'Count list length and handle empty (`head == null`) inputs cleanly.',
    ],
    prerequisites: ['Singly Linked List Fundamentals & Node Structure'],
    conceptExplanation:
      'Initialize `curr = head`. While `curr != null`, inspect `curr.val` and advance `curr = curr.next`. Because linked lists lack $O(1)$ indexing, binary search is not $O(\\log n)$ on a standard singly linked list—linear search in $O(n)$ is the norm.',
    internalWorking: 'Each step follows one heap pointer dereference and checks against `null`.',
    mermaidDiagram: `flowchart TD
  A["curr = head"] --> B{"curr != null?"}
  B -- Yes --> C{"curr.val == target?"}
  C -- Yes --> D["Return true"]
  C -- No --> E["curr = curr.next"]
  E --> B
  B -- No --> F["Return false"]`,
    dryRunAlgorithm: 'sll_traversal',
    levelContent: {
      Beginner: {
        focusTitle: 'Walking the Chain Safely',
        explanation:
          'Always create a helper pointer `curr = head`. If you move `head` itself, you will lose the start of your list!',
        walkthrough: 'Trace searching for `20` in `10 -> 20 -> 30 -> null`: stop when `curr.val == 20`.',
        keyTakeaway: 'Never advance `head` directly during a search.',
      },
      Intermediate: {
        focusTitle: 'Length, Counting & Two-Pass Algorithms',
        explanation:
          'Many linked list problems either compute length `n` in pass 1 and stop at `n - k` in pass 2, or use two pointers in a single pass.',
        walkthrough: 'Count nodes in O(n) time and O(1) space.',
        keyTakeaway: 'Two-pass traversal is still O(n) time and O(1) space.',
      },
      Experienced: {
        focusTitle: 'Why Binary Search Fails on Linked Lists',
        explanation:
          'Finding the middle node of a linked list takes $O(n)$ time, so binary search on a singly linked list still takes $O(n)$ total time (unless augmented with Skip List express lanes).',
        walkthrough: 'Explain why Skip Lists add logarithmic forward pointers to achieve $O(\\log n)$ search.',
        keyTakeaway: 'Skip Lists generalize linked lists for logarithmic search.',
      },
    },
    codeExamples: {
      C: `#include <stdbool.h>
struct ListNode { int val; struct ListNode *next; };

bool searchList(const struct ListNode *head, int target) {
    const struct ListNode *curr = head;
    while (curr != NULL) {
        if (curr->val == target) return true;
        curr = curr->next;
    }
    return false;
}`,
      'C++': `struct ListNode { int val; ListNode *next; };

bool searchList(const ListNode* head, int target) {
    const ListNode* curr = head;
    while (curr != nullptr) {
        if (curr->val == target) return true;
        curr = curr->next;
    }
    return false;
}`,
      Java: `public class SllSearch {
    static class ListNode { int val; ListNode next; }
    public static boolean searchList(ListNode head, int target) {
        ListNode curr = head;
        while (curr != null) {
            if (curr.val == target) return true;
            curr = curr.next;
        }
        return false;
    }
}`,
      'C#': `public static class SllSearch {
    public static bool SearchList(ListNode? head, int target) {
        ListNode? curr = head;
        while (curr != null) {
            if (curr.val == target) return true;
            curr = curr.next;
        }
        return false;
    }
}`,
      Python: `def search_list(head, target: int) -> bool:
    curr = head
    while curr is not None:
        if curr.val == target:
            return True
        curr = curr.next
    return False`,
    },
    complexity: {
      bestTime: { notation: 'O(1)', reasoning: 'Target is at head.' },
      averageTime: { notation: 'O(n)', reasoning: 'Target is roughly halfway through the list.' },
      worstTime: { notation: 'O(n)', reasoning: 'Target is at tail or absent.' },
      auxiliarySpace: { notation: 'O(1)', reasoning: 'Single traversal pointer curr.' },
      totalSpace: { notation: 'O(n)', reasoning: 'n nodes in the list.' },
    },
    optimizationTechniques: ['Move frequently accessed nodes to head (Move-to-Front heuristic) for skewed workloads.'],
    commonMistakes: ['Writing `while (curr.next != null)` when you need to inspect the last node too (`curr != null`).'],
    problemSolvingPatterns: ['Linear pointer walk'],
    practiceProblems: [
      {
        title: 'Delete Node in a Linked List',
        slug: 'delete-node-in-a-linked-list',
        difficulty: 'Medium',
        url: 'https://leetcode.com/problems/delete-node-in-a-linked-list/',
        relatedConcept: 'Node value copy without head reference',
        recommendedOrder: 1,
      },
    ],
    assessment: [
      {
        id: 'sll3-q1',
        question: 'What is the worst-case time complexity of searching for a value in a sorted singly linked list?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
        correctIndex: 2,
        explanation: 'Without O(1) midpoint indexing, searching still requires O(n) pointer traversal.',
      },
    ],
    topicSummary: 'Traversal and search run in O(n) worst-case time and O(1) space using a `curr` pointer.',
    revisionChecklist: ['Use `curr != null` to visit all nodes including the tail.'],
  },
  {
    order: 4,
    slug: 'sll-insertion',
    title: 'Insertion (Head, Tail, and Position)',
    introduction:
      'Inserting at the head of a singly linked list takes O(1) time, while inserting at an arbitrary index k requires traversing to node k - 1.',
    learningObjectives: [
      'Implement O(1) head insertion (`newNode.next = head; head = newNode`).',
      'Implement O(n) insertion at index k using a dummy head node.',
    ],
    prerequisites: ['Traversal & Linear Search'],
    conceptExplanation:
      'To insert `val` at head: create `newNode`, set `newNode.next = head`, and return `newNode` as the new head.\n\nTo insert at index `k`: advance `prev` to position `k - 1`, set `newNode.next = prev.next`, and then `prev.next = newNode`. Using a **dummy node** before `head` unifies `k == 0` with all other indices!',
    internalWorking: 'Always link `newNode.next = prev.next` *before* overwriting `prev.next = newNode` so the suffix is not lost.',
    mermaidDiagram: `flowchart LR
  A["newNode = Node(val)"] --> B["newNode.next = prev.next"]
  B --> C["prev.next = newNode"]`,
    dryRunAlgorithm: 'sll_insert_head',
    levelContent: {
      Beginner: {
        focusTitle: 'Order of Pointer Updates Matters!',
        explanation:
          'When inserting a new link into a chain, hook the new link to the rest of the chain *first* (`newNode.next = prev.next`), then connect `prev` to `newNode`.',
        walkthrough: 'Trace inserting `5` at the head of `[10 -> 20 -> 30]`.',
        keyTakeaway: 'Never break `prev.next` before saving it in `newNode.next`.',
      },
      Intermediate: {
        focusTitle: 'The Dummy Head Pattern',
        explanation:
          'Create `dummy = new ListNode(0, head)` so inserting at index `0` uses the exact same `prev` pointer logic as any middle index.',
        walkthrough: 'Return `dummy.next` at the end so head updates are automatic.',
        keyTakeaway: 'Dummy nodes eliminate `if (index == 0)` edge-case bugs.',
      },
      Experienced: {
        focusTitle: 'Sorted Insertion & Partitioning',
        explanation:
          'Use dummy heads (`lessDummy`, `greaterDummy`) to partition or insertion-sort a linked list in O(1) auxiliary space.',
        walkthrough: 'Remember to terminate `greaterTail.next = null` to avoid accidental cycles!',
        keyTakeaway: 'Always null-terminate the tail when building/re-linking lists.',
      },
    },
    codeExamples: {
      C: `struct ListNode* insertAtHead(struct ListNode* head, int val) {
    struct ListNode *node = (struct ListNode *)malloc(sizeof(struct ListNode));
    node->val = val;
    node->next = head;
    return node;
}`,
      'C++': `ListNode* insertAtHead(ListNode* head, int val) {
    return new ListNode(val, head);
}`,
      Java: `public class SllInsert {
    public static ListNode insertAtHead(ListNode head, int val) {
        return new ListNode(val, head);
    }
}`,
      'C#': `public static class SllInsert {
    public static ListNode InsertAtHead(ListNode? head, int val) => new ListNode(val, head);
}`,
      Python: `def insert_at_head(head, val: int):
    return ListNode(val, head)`,
    },
    complexity: {
      bestTime: { notation: 'O(1)', reasoning: 'Inserting at head (or tail with tail pointer) takes constant pointer updates.' },
      averageTime: { notation: 'O(n)', reasoning: 'Inserting at index k traverses k - 1 nodes.' },
      worstTime: { notation: 'O(n)', reasoning: 'Inserting at the end without a tail pointer traverses all n nodes.' },
      auxiliarySpace: { notation: 'O(1)', reasoning: 'Allocates only the new node.' },
      totalSpace: { notation: 'O(n)', reasoning: 'n + 1 nodes after insertion.' },
    },
    optimizationTechniques: ['Use a sentinel `dummy` node to avoid special-casing head insertions.'],
    commonMistakes: ['Setting `prev.next = newNode` before `newNode.next = prev.next`, creating a self-loop!'],
    problemSolvingPatterns: ['Dummy head sentinel', 'Two-pointer `prev` insertion'],
    practiceProblems: [
      {
        title: 'Insert Greatest Common Divisors in Linked List',
        slug: 'insert-greatest-common-divisors-in-linked-list',
        difficulty: 'Medium',
        url: 'https://leetcode.com/problems/insert-greatest-common-divisors-in-linked-list/',
        relatedConcept: 'In-place node insertion between adjacent nodes',
        recommendedOrder: 1,
      },
    ],
    assessment: [
      {
        id: 'sll4-q1',
        question: 'Why do we use a dummy head node before `head` when inserting or deleting?',
        options: [
          'It lets head operations use the exact same `prev.next` logic as middle nodes',
          'It makes random access O(1)',
          'It halves the memory usage',
          'It prevents cycles automatically',
        ],
        correctIndex: 0,
        explanation: 'A dummy node guarantees every real node (including `head`) has a predecessor.',
      },
    ],
    topicSummary: 'Head insertion is O(1); positional insertion is O(n) and simplified by a dummy sentinel.',
    revisionChecklist: ['Link `newNode.next` before updating `prev.next`.'],
  },
  {
    order: 5,
    slug: 'sll-deletion',
    title: 'Deletion & Dummy Head Pattern',
    introduction:
      'Deleting a node from a singly linked list bypasses it via `prev.next = prev.next.next`—and a dummy head handles deleting `head` seamlessly.',
    learningObjectives: [
      'Delete nodes matching a value using a dummy sentinel node.',
      'Free removed nodes cleanly in C/C++ without memory leaks or dangling pointers.',
    ],
    prerequisites: ['Insertion (Head, Tail, and Position)'],
    conceptExplanation:
      'If `head` itself needs to be deleted (possibly multiple times in a row, e.g. `[7, 7, 7]` removing `7`), writing special `if` logic for `head` is error-prone. Attach `dummy.next = head`, walk `prev = dummy`, and whenever `prev.next.val == target`, unlink `prev.next = prev.next.next` (without advancing `prev`!).',
    internalWorking: 'In C/C++, save `target = prev.next`, relink `prev.next = target.next`, then `free(target)` / `delete target`.',
    mermaidDiagram: `flowchart TD
  A["dummy.next = head, prev = dummy"] --> B{"prev.next != null?"}
  B -- Yes --> C{"prev.next.val == target?"}
  C -- Yes --> D["prev.next = prev.next.next"]
  C -- No --> E["prev = prev.next"]
  D --> B
  E --> B`,
    dryRunAlgorithm: 'sll_traversal',
    levelContent: {
      Beginner: {
        focusTitle: 'Unlinking a Node with a Dummy Head',
        explanation:
          'Put a fake node `dummy` in front of `head`. Now even if the first real node is deleted, `dummy.next` automatically points to the new head!',
        walkthrough: 'Trace removing `7` from `[7, 7, 1, 7]`: do not advance `prev` right after a deletion so consecutive `7`s are caught.',
        keyTakeaway: 'Do not advance `prev` when you delete `prev.next`.',
      },
      Intermediate: {
        focusTitle: 'Remove Nth Node From End in One Pass',
        explanation:
          'Place `fast` `n + 1` steps ahead of `slow` starting at `dummy`. Move both until `fast == null`; `slow` lands right before the node to delete!',
        walkthrough: 'Single-pass O(L) time and O(1) space.',
        keyTakeaway: 'Maintain a fixed gap of `n + 1` between `fast` and `slow`.',
      },
      Experienced: {
        focusTitle: 'Memory Safety & Consecutive Deletions',
        explanation:
          'In C/C++, always capture `ListNode* victim = prev->next;` before `prev->next = victim->next; delete victim;` to prevent use-after-free.',
        walkthrough: 'Handle deleting duplicates in sorted lists (`Remove Duplicates from Sorted List II`) by skipping entire equal runs.',
        keyTakeaway: 'Sentinel nodes + `prev` pointer invariants eliminate boundary bugs.',
      },
    },
    codeExamples: {
      C: `struct ListNode* removeElements(struct ListNode* head, int val) {
    struct ListNode dummy = {0, head};
    struct ListNode *prev = &dummy;
    while (prev->next != NULL) {
        if (prev->next->val == val) {
            struct ListNode *victim = prev->next;
            prev->next = victim->next;
            free(victim);
        } else {
            prev = prev->next;
        }
    }
    return dummy.next;
}`,
      'C++': `ListNode* removeElements(ListNode* head, int val) {
    ListNode dummy(0, head);
    ListNode* prev = &dummy;
    while (prev->next != nullptr) {
        if (prev->next->val == val) {
            ListNode* victim = prev->next;
            prev->next = victim->next;
            delete victim;
        } else {
            prev = prev->next;
        }
    }
    return dummy.next;
}`,
      Java: `public class SllDelete {
    public static ListNode removeElements(ListNode head, int val) {
        ListNode dummy = new ListNode(0, head);
        ListNode prev = dummy;
        while (prev.next != null) {
            if (prev.next.val == val) prev.next = prev.next.next;
            else prev = prev.next;
        }
        return dummy.next;
    }
}`,
      'C#': `public static class SllDelete {
    public static ListNode? RemoveElements(ListNode? head, int val) {
        var dummy = new ListNode(0, head);
        ListNode prev = dummy;
        while (prev.next != null) {
            if (prev.next.val == val) prev.next = prev.next.next;
            else prev = prev.next;
        }
        return dummy.next;
    }
}`,
      Python: `def remove_elements(head, val: int):
    dummy = ListNode(0, head)
    prev = dummy
    while prev.next is not None:
        if prev.next.val == val:
            prev.next = prev.next.next
        else:
            prev = prev.next
    return dummy.next`,
    },
    complexity: {
      bestTime: { notation: 'O(n)', reasoning: 'Must scan all n nodes to check for matching values.' },
      averageTime: { notation: 'O(n)', reasoning: 'Each node is visited once.' },
      worstTime: { notation: 'O(n)', reasoning: 'Single linear pass.' },
      auxiliarySpace: { notation: 'O(1)', reasoning: 'One stack-allocated dummy node and prev pointer.' },
      totalSpace: { notation: 'O(n)', reasoning: 'Input list of n nodes.' },
    },
    optimizationTechniques: ['Use stack-allocated `ListNode dummy(0, head)` in C/C++ to avoid heap allocation for the sentinel.'],
    commonMistakes: ['Advancing `prev = prev.next` inside the `if` branch after deleting, which skips checking consecutive matches.'],
    problemSolvingPatterns: ['Dummy sentinel deletion', 'Two-pointer Nth-from-end gap'],
    practiceProblems: [
      {
        title: 'Remove Linked List Elements',
        slug: 'remove-linked-list-elements',
        difficulty: 'Easy',
        url: 'https://leetcode.com/problems/remove-linked-list-elements/',
        relatedConcept: 'Dummy head deletion',
        recommendedOrder: 1,
      },
      {
        title: 'Remove Nth Node From End of List',
        slug: 'remove-nth-node-from-end-of-list',
        difficulty: 'Medium',
        url: 'https://leetcode.com/problems/remove-nth-node-from-end-of-list/',
        relatedConcept: 'One-pass fixed-gap two pointers',
        recommendedOrder: 2,
      },
    ],
    assessment: [
      {
        id: 'sll5-q1',
        question: 'When removing all nodes equal to `val`, why should `prev` NOT advance immediately after `prev.next = prev.next.next`?',
        options: [
          'The new `prev.next` has not been checked yet and might also equal `val`',
          'Advancing `prev` causes an infinite loop',
          'It reverses the list',
          'It doubles space complexity',
        ],
        correctIndex: 0,
        explanation: 'Consecutive target nodes require staying on `prev` until `prev.next.val != val`.',
      },
    ],
    topicSummary: 'Dummy sentinels unify head and middle deletions in O(n) time and O(1) space.',
    revisionChecklist: ['Stay on `prev` after unlinking `prev.next`.'],
  },
  {
    order: 6,
    slug: 'sll-reversal',
    title: 'In-Place Linked List Reversal',
    introduction:
      'Reversing a singly linked list in place flips every `next` pointer to point backward using three pointers: `prev`, `curr`, and `next`.',
    learningObjectives: [
      'Implement iterative 3-pointer reversal in O(n) time and O(1) space.',
      'Compare iterative O(1)-space reversal with recursive O(n)-stack reversal.',
    ],
    prerequisites: ['Deletion & Dummy Head Pattern'],
    conceptExplanation:
      'At each node `curr`:\n1. Save `nxt = curr.next`\n2. Reverse `curr.next = prev`\n3. Advance `prev = curr` and `curr = nxt`\nWhen `curr` becomes `null`, `prev` is the new head!',
    internalWorking: 'All mutations happen in place on existing node objects; zero new nodes are allocated.',
    mermaidDiagram: `flowchart TD
  A["prev = null, curr = head"] --> B{"curr != null?"}
  B -- Yes --> C["nxt = curr.next; curr.next = prev; prev = curr; curr = nxt"]
  C --> B
  B -- No --> D["Return prev"]`,
    dryRunAlgorithm: 'sll_reverse',
    levelContent: {
      Beginner: {
        focusTitle: 'The 3-Pointer Dance',
        explanation:
          'Save the rest of the chain (`nxt = curr.next`) before flipping `curr.next = prev`, then slide `prev` and `curr` one step forward.',
        walkthrough: 'Trace `[1 -> 2 -> 3]` step by step until `curr == null` and `prev` is `3`.',
        keyTakeaway: 'Always return `prev` at the end.',
      },
      Intermediate: {
        focusTitle: 'Sublist Reversal (Reverse Linked List II)',
        explanation:
          'Reversing nodes between positions `left` and `right` combines `prev` positioning with `right - left` pointer flips.',
        walkthrough: 'Reconnect the sub-tail to the suffix and sub-predecessor to the new sub-head.',
        keyTakeaway: 'Sublist reversal is a building block for Palindrome Linked List and k-Group reversal.',
      },
      Experienced: {
        focusTitle: 'Recursive Reversal & k-Group Reversal',
        explanation:
          'Recursive reversal (`head.next.next = head; head.next = null`) is elegant but uses $O(n)$ stack space. Iterative reversal is preferred in production for $O(1)$ space.',
        walkthrough: 'In `Reverse Nodes in k-Group`, verify `k` nodes exist before reversing each group.',
        keyTakeaway: 'Prefer iterative O(1)-space reversal for long lists to avoid stack overflow.',
      },
    },
    codeExamples: {
      C: `struct ListNode* reverseList(struct ListNode* head) {
    struct ListNode *prev = NULL, *curr = head;
    while (curr != NULL) {
        struct ListNode *nxt = curr->next;
        curr->next = prev;
        prev = curr;
        curr = nxt;
    }
    return prev;
}`,
      'C++': `ListNode* reverseList(ListNode* head) {
    ListNode *prev = nullptr, *curr = head;
    while (curr != nullptr) {
        ListNode *nxt = curr->next;
        curr->next = prev;
        prev = curr;
        curr = nxt;
    }
    return prev;
}`,
      Java: `public class SllReverse {
    public static ListNode reverseList(ListNode head) {
        ListNode prev = null, curr = head;
        while (curr != null) {
            ListNode nxt = curr.next;
            curr.next = prev;
            prev = curr;
            curr = nxt;
        }
        return prev;
    }
}`,
      'C#': `public static class SllReverse {
    public static ListNode? ReverseList(ListNode? head) {
        ListNode? prev = null, curr = head;
        while (curr != null) {
            ListNode? nxt = curr.next;
            curr.next = prev;
            prev = curr;
            curr = nxt;
        }
        return prev;
    }
}`,
      Python: `def reverse_list(head):
    prev, curr = None, head
    while curr is not None:
        nxt = curr.next
        curr.next = prev
        prev = curr
        curr = nxt
    return prev`,
    },
    complexity: {
      bestTime: { notation: 'O(n)', reasoning: 'Every node pointer must be reversed.' },
      averageTime: { notation: 'O(n)', reasoning: 'Constant work per node across n nodes.' },
      worstTime: { notation: 'O(n)', reasoning: 'Single linear pass.' },
      auxiliarySpace: { notation: 'O(1)', reasoning: 'Iterative reversal uses only prev, curr, nxt pointers.' },
      totalSpace: { notation: 'O(n)', reasoning: 'n existing nodes.' },
    },
    optimizationTechniques: ['Use iterative reversal instead of recursive reversal to keep auxiliary space O(1).'],
    commonMistakes: ['Returning `head` (now the tail!) instead of `prev`.'],
    problemSolvingPatterns: ['Three-pointer iterative reversal', 'k-Group reversal'],
    practiceProblems: [
      {
        title: 'Reverse Linked List',
        slug: 'reverse-linked-list',
        difficulty: 'Easy',
        url: 'https://leetcode.com/problems/reverse-linked-list/',
        relatedConcept: '3-pointer iterative reversal',
        recommendedOrder: 1,
      },
      {
        title: 'Reverse Linked List II',
        slug: 'reverse-linked-list-ii',
        difficulty: 'Medium',
        url: 'https://leetcode.com/problems/reverse-linked-list-ii/',
        relatedConcept: 'In-place sublist reversal',
        recommendedOrder: 2,
      },
      {
        title: 'Reverse Nodes in k-Group',
        slug: 'reverse-nodes-in-k-group',
        difficulty: 'Hard',
        url: 'https://leetcode.com/problems/reverse-nodes-in-k-group/',
        relatedConcept: 'Segmented k-node reversal',
        recommendedOrder: 3,
      },
    ],
    assessment: [
      {
        id: 'sll6-q1',
        question: 'What is the auxiliary space difference between iterative and recursive linked list reversal?',
        options: [
          'Iterative uses O(1) space; recursive uses O(n) call-stack space',
          'Both use O(n) space',
          'Both use O(1) space',
          'Iterative uses O(n^2) space',
        ],
        correctIndex: 0,
        explanation: 'Recursive reversal creates n stack frames; iterative uses 3 pointers.',
      },
    ],
    topicSummary: 'Iterative 3-pointer reversal flips links in O(n) time and O(1) auxiliary space.',
    revisionChecklist: ['Save `curr.next` before overwriting `curr.next = prev`; return `prev`.'],
  },
  {
    order: 7,
    slug: 'sll-fast-slow-pointers',
    title: 'Fast & Slow Pointers (Middle & Cycle Detection)',
    introduction:
      'Moving `slow` by 1 step and `fast` by 2 steps finds the middle node or detects a cycle in O(n) time and O(1) space.',
    learningObjectives: [
      'Find the middle node of a linked list in a single pass.',
      'Detect cycles (Floyd’s Tortoise & Hare) and find the cycle entry node.',
    ],
    prerequisites: ['In-Place Linked List Reversal'],
    conceptExplanation:
      '1. **Middle Node**: When `fast` reaches the end (`fast == null || fast.next == null`), `slow` is at the middle!\n2. **Cycle Detection**: If a cycle exists, `fast` gains 1 step on `slow` per iteration inside the loop, so `fast == slow` is guaranteed. Resetting one pointer to `head` and advancing both by 1 locates the cycle start!',
    internalWorking: 'Always check `fast != null && fast.next != null` before calling `fast.next.next`.',
    mermaidDiagram: `flowchart TD
  A["slow = head, fast = head"] --> B{"fast != null && fast.next != null?"}
  B -- Yes --> C["slow = slow.next; fast = fast.next.next"]
  C --> D{"slow == fast?"}
  D -- Yes --> E["Cycle detected!"]
  D -- No --> B
  B -- No --> F["No cycle / slow at middle"]`,
    dryRunAlgorithm: 'sll_fast_slow',
    levelContent: {
      Beginner: {
        focusTitle: 'Tortoise and Hare',
        explanation:
          'If one runner moves twice as fast as another on a straight track, when the fast runner finishes, the slow runner is halfway! On a circular track, the fast runner laps the slow runner.',
        walkthrough: 'Trace `[1, 2, 3, 4, 5]`: `slow` stops at `3` when `fast` reaches `5`.',
        keyTakeaway: 'Check both `fast != null` and `fast.next != null` before stepping `fast.next.next`.',
      },
      Intermediate: {
        focusTitle: 'Palindrome Linked List via Middle + Reverse',
        explanation:
          'Combine fast/slow (find middle) + reverse second half + compare halves in O(n) time and O(1) space.',
        walkthrough: 'For `[1, 2, 2, 1]`, split at middle, reverse `[2, 1]` -> `[1, 2]`, compare.',
        keyTakeaway: 'Fast/slow pointers unlock O(1)-space middle splitting.',
      },
      Experienced: {
        focusTitle: 'Mathematical Proof of Floyd’s Cycle Entry',
        explanation:
          'If distance from `head` to cycle start is $F$ and meeting point is $a$ steps into a cycle of length $C$, $2(F + a) = F + a + kC \\implies F = kC - a$. Advancing one pointer from `head` and one from the meeting point at speed 1 meets at the cycle entry!',
        walkthrough: 'Apply Floyd’s algorithm even to implicit array-index graphs (`Find the Duplicate Number`).',
        keyTakeaway: 'Floyd’s algorithm generalizes to any functional graph.',
      },
    },
    codeExamples: {
      C: `#include <stdbool.h>
bool hasCycle(struct ListNode *head) {
    struct ListNode *slow = head, *fast = head;
    while (fast != NULL && fast->next != NULL) {
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) return true;
    }
    return false;
}`,
      'C++': `bool hasCycle(ListNode *head) {
    ListNode *slow = head, *fast = head;
    while (fast != nullptr && fast->next != nullptr) {
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) return true;
    }
    return false;
}`,
      Java: `public class SllFastSlow {
    public static boolean hasCycle(ListNode head) {
        ListNode slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
            if (slow == fast) return true;
        }
        return false;
    }
}`,
      'C#': `public static class SllFastSlow {
    public static bool HasCycle(ListNode? head) {
        ListNode? slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow!.next;
            fast = fast.next.next;
            if (ReferenceEquals(slow, fast)) return true;
        }
        return false;
    }
}`,
      Python: `def has_cycle(head) -> bool:
    slow = fast = head
    while fast is not None and fast.next is not None:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            return True
    return False`,
    },
    complexity: {
      bestTime: { notation: 'O(1)', reasoning: 'Empty or 1-node list terminates immediately.' },
      averageTime: { notation: 'O(n)', reasoning: 'At most n steps for middle or cycle detection.' },
      worstTime: { notation: 'O(n)', reasoning: 'Fast gains 1 node per step inside a cycle of length <= n.' },
      auxiliarySpace: { notation: 'O(1)', reasoning: 'Uses only slow and fast pointers (beats O(n) HashSet).' },
      totalSpace: { notation: 'O(n)', reasoning: 'n nodes in the list.' },
    },
    optimizationTechniques: ['Use Floyd’s two pointers instead of a visited HashSet to reduce space from O(n) to O(1).'],
    commonMistakes: [
      'Checking `if (slow == fast)` *before* advancing `slow` and `fast` on iteration 0 (both start at `head`!).',
    ],
    problemSolvingPatterns: ['Floyd’s Tortoise & Hare', 'Middle split + reverse'],
    practiceProblems: [
      {
        title: 'Middle of the Linked List',
        slug: 'middle-of-the-linked-list',
        difficulty: 'Easy',
        url: 'https://leetcode.com/problems/middle-of-the-linked-list/',
        relatedConcept: 'Fast/slow middle pointer',
        recommendedOrder: 1,
      },
      {
        title: 'Linked List Cycle',
        slug: 'linked-list-cycle',
        difficulty: 'Easy',
        url: 'https://leetcode.com/problems/linked-list-cycle/',
        relatedConcept: 'Floyd’s cycle detection',
        recommendedOrder: 2,
      },
      {
        title: 'Linked List Cycle II',
        slug: 'linked-list-cycle-ii',
        difficulty: 'Medium',
        url: 'https://leetcode.com/problems/linked-list-cycle-ii/',
        relatedConcept: 'Finding cycle entry node',
        recommendedOrder: 3,
      },
    ],
    assessment: [
      {
        id: 'sll7-q1',
        question: 'In Floyd’s cycle detection, why must `slow == fast` be checked *after* moving `slow` and `fast`?',
        options: [
          'Both pointers start at `head`, so checking before moving would always return true',
          'Because fast moves slower than slow',
          'To avoid O(n) space',
          'Because head is always null',
        ],
        correctIndex: 0,
        explanation: 'At iteration 0, `slow` and `fast` are both initialized to `head`.',
      },
    ],
    topicSummary: 'Fast and slow pointers find midpoints and detect cycles in O(n) time and O(1) auxiliary space.',
    revisionChecklist: ['Guard `fast != null && fast.next != null`; compare `slow == fast` after stepping.'],
  },
  {
    order: 8,
    slug: 'sll-interview-patterns',
    title: 'Merging, Edge Cases & Interview Patterns',
    introduction:
      'Merging sorted lists, reordering lists, and handling null/single-node edge cases tie together all singly linked list techniques.',
    learningObjectives: [
      'Merge two sorted linked lists in O(n + m) time and O(1) auxiliary space.',
      'Scale to Merge k Sorted Lists in O(N log k) using a min-heap or divide-and-conquer.',
    ],
    prerequisites: ['Fast & Slow Pointers (Middle & Cycle Detection)'],
    conceptExplanation:
      'To merge two sorted lists `l1` and `l2`, attach a `dummy` node and maintain `tail = dummy`. Repeatedly pick the smaller head (`l1.val <= l2.val`), attach `tail.next`, and advance both `tail` and the chosen list. Finally, attach whichever remainder (`l1` or `l2`) is non-null in $O(1)$!',
    internalWorking: 'Reuses existing nodes without allocating new list nodes—only one stack `dummy` node is created.',
    mermaidDiagram: `flowchart TD
  A["dummy, tail = dummy"] --> B{"l1 != null && l2 != null?"}
  B -- Yes --> C["Attach smaller of l1, l2 to tail.next; advance"]
  C --> B
  B -- No --> D["tail.next = l1 ?? l2; return dummy.next"]`,
    dryRunAlgorithm: 'sll_traversal',
    levelContent: {
      Beginner: {
        focusTitle: 'Zipping Two Sorted Lists',
        explanation:
          'Imagine two sorted lines of cards. Always pick the smaller front card and attach it to your `tail` pointer. When one line empties, attach the whole remaining line at once!',
        walkthrough: 'Trace merging `[1 -> 3]` and `[2 -> 4]` into `[1 -> 2 -> 3 -> 4]`.',
        keyTakeaway: 'Attach the non-empty remainder in O(1) without looping.',
      },
      Intermediate: {
        focusTitle: 'Merge Sort on Linked Lists',
        explanation:
          'Split with fast/slow (remembering to break `midPrev.next = null`), recursively sort halves, and merge—giving $O(n \\log n)$ time.',
        walkthrough: 'Breaking the link at the midpoint is essential to prevent infinite recursion.',
        keyTakeaway: 'Dummy + `tail` pointer is the cleanest pattern for building output lists.',
      },
      Experienced: {
        focusTitle: 'Merge k Sorted Lists ($O(N \\log k)$)',
        explanation:
          'Compare Min-Heap (`O(N log k)` time, `O(k)` space) vs Divide-and-Conquer Pairwise Merge (`O(N log k)` time, `O(1)` iterative space).',
        walkthrough: 'Pairwise bottom-up merging avoids heap overhead while keeping optimal $O(N \\log k)$ time.',
        keyTakeaway: 'Divide-and-conquer merging achieves $O(N \\log k)$ with minimal extra memory.',
      },
    },
    codeExamples: {
      C: `struct ListNode* mergeTwoLists(struct ListNode* l1, struct ListNode* l2) {
    struct ListNode dummy = {0, NULL};
    struct ListNode *tail = &dummy;
    while (l1 != NULL && l2 != NULL) {
        if (l1->val <= l2->val) { tail->next = l1; l1 = l1->next; }
        else { tail->next = l2; l2 = l2->next; }
        tail = tail->next;
    }
    tail->next = (l1 != NULL) ? l1 : l2;
    return dummy.next;
}`,
      'C++': `ListNode* mergeTwoLists(ListNode* l1, ListNode* l2) {
    ListNode dummy(0);
    ListNode* tail = &dummy;
    while (l1 != nullptr && l2 != nullptr) {
        if (l1->val <= l2->val) { tail->next = l1; l1 = l1->next; }
        else { tail->next = l2; l2 = l2->next; }
        tail = tail->next;
    }
    tail->next = l1 ? l1 : l2;
    return dummy.next;
}`,
      Java: `public class SllMerge {
    public static ListNode mergeTwoLists(ListNode l1, ListNode l2) {
        ListNode dummy = new ListNode(0, null);
        ListNode tail = dummy;
        while (l1 != null && l2 != null) {
            if (l1.val <= l2.val) { tail.next = l1; l1 = l1.next; }
            else { tail.next = l2; l2 = l2.next; }
            tail = tail.next;
        }
        tail.next = (l1 != null) ? l1 : l2;
        return dummy.next;
    }
}`,
      'C#': `public static class SllMerge {
    public static ListNode? MergeTwoLists(ListNode? l1, ListNode? l2) {
        var dummy = new ListNode(0);
        ListNode tail = dummy;
        while (l1 != null && l2 != null) {
            if (l1.val <= l2.val) { tail.next = l1; l1 = l1.next; }
            else { tail.next = l2; l2 = l2.next; }
            tail = tail.next;
        }
        tail.next = l1 ?? l2;
        return dummy.next;
    }
}`,
      Python: `def merge_two_lists(l1, l2):
    dummy = ListNode(0)
    tail = dummy
    while l1 is not None and l2 is not None:
        if l1.val <= l2.val:
            tail.next = l1
            l1 = l1.next
        else:
            tail.next = l2
            l2 = l2.next
        tail = tail.next
    tail.next = l1 if l1 is not None else l2
    return dummy.next`,
    },
    complexity: {
      bestTime: { notation: 'O(min(n, m))', reasoning: 'Stops when the shorter list is exhausted and attaches remainder in O(1).' },
      averageTime: { notation: 'O(n + m)', reasoning: 'Each node from both lists is attached once.' },
      worstTime: { notation: 'O(n + m)', reasoning: 'Interleaved values process all n + m nodes.' },
      auxiliarySpace: { notation: 'O(1)', reasoning: 'Reuses existing nodes with one dummy sentinel.' },
      totalSpace: { notation: 'O(n + m)', reasoning: 'Combined n + m nodes.' },
    },
    optimizationTechniques: ['Use `tail.next = l1 ?? l2` to attach remaining nodes in O(1).'],
    commonMistakes: ['Forgetting to advance `tail = tail.next` inside the merge loop.'],
    problemSolvingPatterns: ['Dummy + tail merge', 'Divide-and-conquer k-way merge'],
    practiceProblems: [
      {
        title: 'Merge Two Sorted Lists',
        slug: 'merge-two-sorted-lists',
        difficulty: 'Easy',
        url: 'https://leetcode.com/problems/merge-two-sorted-lists/',
        relatedConcept: 'Dummy + tail in-place merge',
        recommendedOrder: 1,
      },
      {
        title: 'Sort List',
        slug: 'sort-list',
        difficulty: 'Medium',
        url: 'https://leetcode.com/problems/sort-list/',
        relatedConcept: 'Bottom-up / top-down Merge Sort on SLL',
        recommendedOrder: 2,
      },
      {
        title: 'Merge k Sorted Lists',
        slug: 'merge-k-sorted-lists',
        difficulty: 'Hard',
        url: 'https://leetcode.com/problems/merge-k-sorted-lists/',
        relatedConcept: 'Min-heap or divide-and-conquer k-way merge',
        recommendedOrder: 3,
      },
    ],
    assessment: [
      {
        id: 'sll8-q1',
        question: 'What is the time complexity of merging k sorted linked lists with N total nodes using divide-and-conquer?',
        options: ['O(N * k)', 'O(N log k)', 'O(k log N)', 'O(N + k)'],
        correctIndex: 1,
        explanation: 'There are log k merge levels, each processing all N nodes.',
      },
    ],
    topicSummary: 'Merging sorted lists with a dummy + tail pointer runs in O(n + m) time and O(1) auxiliary space.',
    revisionChecklist: ['Always test empty list, single-node list, and unequal-length list inputs.'],
  },
];

export const SINGLY_LINKED_LISTS_TOPIC: CurriculumTopic = {
  slug: 'singly-linked-lists',
  title: 'Singly Linked Lists',
  description:
    'Master heap-allocated node chains, pointer invariants, dummy head sentinels, in-place reversal, fast/slow pointers, and k-way merging.',
  learningObjectives: [
    'Understand heap node layout and array vs linked-list tradeoffs.',
    'Implement insertion, deletion, search, reversal, cycle detection, and merging in 5 languages.',
    'Apply dummy sentinels and Floyd’s fast/slow pointers to interview problems.',
  ],
  prerequisites: ['Arrays & Contiguous Memory'],
  estimatedHours: 5,
  lessons: SLL_LESSONS,
};
