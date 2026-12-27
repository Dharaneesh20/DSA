import type { CurriculumLesson, CurriculumTopic } from './types.js';

const CLL_LESSONS: CurriculumLesson[] = [
  {
    order: 1,
    slug: 'what-is-a-circular-linked-list',
    title: 'Circular Linked List Fundamentals & Ring Invariant',
    introduction:
      'A circular linked list (CLL) connects the last node back to the first node (`tail.next == head`), forming a continuous ring with no `null` terminator.',
    learningObjectives: [
      'Define the ring invariant `tail.next == head` (and `node.next == node` for a 1-node ring).',
      'Identify real-world applications: OS round-robin CPU scheduling, multiplayer turn rotation, and circular buffers.',
    ],
    prerequisites: ['Singly Linked Lists'],
    conceptExplanation:
      'In a singly linked list, the tail node points to `null`. In a **circular linked list**, the tail node points back to `head`. Because there is no `null` end:\n1. You can reach every node starting from *any* node in the ring.\n2. Loop termination must compare against the starting pointer (`curr == head`) rather than `curr == null`!',
    internalWorking:
      'A 1-node circular list has `head.next == head`. An empty circular list has `head == null` (or `tail == null`).',
    mermaidDiagram: `flowchart LR
  N1["10"] --> N2["20"]
  N2 --> N3["30"]
  N3 -->|"tail.next = head"| N1`,
    dryRunAlgorithm: 'cll_traversal',
    levelContent: {
      Beginner: {
        focusTitle: 'A Chain Joined into a Circle',
        explanation:
          'Imagine kids holding hands in a circle. There is no "end" (`null`); after the last person, you are right back at the first person.',
        walkthrough: 'Trace `[10 -> 20 -> 30 -> (back to 10)]`: stop when you return to the starting node.',
        keyTakeaway: 'Never loop with `while (curr != null)` on a non-empty CLL—it will loop forever!',
      },
      Intermediate: {
        focusTitle: 'Single-Node & Empty Ring Invariants',
        explanation:
          'Always test three states: empty (`tail == null`), 1-node (`tail.next == tail`), and multi-node (`tail.next == head`).',
        walkthrough: 'Check how `tail.next == tail` behaves during both traversal and deletion.',
        keyTakeaway: 'Checking `curr == head` *after* advancing `curr = curr.next` handles 1-node rings cleanly.',
      },
      Experienced: {
        focusTitle: 'Round-Robin Scheduling & Circular Doubly Linked Lists',
        explanation:
          'Linux/RTOS round-robin schedulers and circular deques often pair circularity with doubly linked pointers (`head.prev == tail` and `tail.next == head`) so any node can be rotated or removed in O(1).',
        walkthrough: 'Compare memory and branch-prediction tradeoffs of array-based ring buffers vs pointer-based CLLs.',
        keyTakeaway: 'Circularity eliminates separate `front`/`back` null-handling when combined with a sentinel or `tail` pointer.',
      },
    },
    codeExamples: {
      C: `#include <stdio.h>
struct Node { int val; struct Node *next; };

void printRing(const struct Node *head) {
    if (head == NULL) return;
    const struct Node *curr = head;
    do {
        printf("%d ", curr->val);
        curr = curr->next;
    } while (curr != head);
}`,
      'C++': `#include <iostream>
struct Node { int val; Node *next; };

void printRing(const Node* head) {
    if (!head) return;
    const Node* curr = head;
    do {
        std::cout << curr->val << " ";
        curr = curr->next;
    } while (curr != head);
}`,
      Java: `public class CllBasics {
    static class Node { int val; Node next; Node(int v) { val = v; } }
    public static void printRing(Node head) {
        if (head == null) return;
        Node curr = head;
        do {
            System.out.print(curr.val + " ");
            curr = curr.next;
        } while (curr != head);
    }
}`,
      'C#': `using System;
public static class CllBasics {
    public class Node { public int val; public Node? next; public Node(int v) { val = v; } }
    public static void PrintRing(Node? head) {
        if (head == null) return;
        Node curr = head;
        do {
            Console.Write(curr.val + " ");
            curr = curr.next!;
        } while (!ReferenceEquals(curr, head));
    }
}`,
      Python: `def print_ring(head) -> None:
    if head is None:
        return
    curr = head
    while True:
        print(curr.val, end=" ")
        curr = curr.next
        if curr is head:
            break`,
    },
    complexity: {
      bestTime: { notation: 'O(1)', reasoning: 'Empty or 1-node ring finishes in constant steps.' },
      averageTime: { notation: 'O(n)', reasoning: 'Visits every node in the ring once.' },
      worstTime: { notation: 'O(n)', reasoning: 'Full ring traversal touches n nodes.' },
      auxiliarySpace: { notation: 'O(1)', reasoning: 'Uses only one curr pointer.' },
      totalSpace: { notation: 'O(n)', reasoning: 'n nodes in the ring.' },
    },
    optimizationTechniques: ['Use `do { ... } while (curr != head)` so 1-node rings execute once and terminate cleanly.'],
    commonMistakes: [
      'Using `while (curr != null)` on a circular list, causing an infinite loop.',
      'Using `while (curr != head)` before the first step, which skips the entire ring!',
    ],
    problemSolvingPatterns: ['Do-while ring traversal'],
    practiceProblems: [
      {
        title: 'Linked List Cycle',
        slug: 'linked-list-cycle',
        difficulty: 'Easy',
        url: 'https://leetcode.com/problems/linked-list-cycle/',
        relatedConcept: 'Detecting circularity in a linked list',
        recommendedOrder: 1,
      },
    ],
    assessment: [
      {
        id: 'cll1-q1',
        question: 'Why does `while (curr != head)` fail as a starting condition for traversing a circular linked list from `curr = head`?',
        options: [
          'The condition is immediately false at the start, so the loop body never runs',
          'head is always null',
          'It runs in O(n^2) time',
          'It skips the tail node',
        ],
        correctIndex: 0,
        explanation: 'At iteration 0, `curr == head`, so you must use `do-while` or check `curr == head` after advancing.',
      },
    ],
    topicSummary: 'Circular linked lists have `tail.next == head` and require `curr == head` termination after advancing.',
    revisionChecklist: ['Always guard `head == null` before entering `do-while`.'],
  },
  {
    order: 2,
    slug: 'cll-tail-pointer-representation',
    title: 'Tail-Pointer Representation & Memory Layout',
    introduction:
      'Storing a pointer to `tail` instead of `head` gives O(1) access to *both* the front (`tail.next`) and the back (`tail`) of a circular list.',
    learningObjectives: [
      'Explain why `tail` is superior to `head` as the entry pointer for a singly circular list.',
      'Implement O(1) `insertFront` and O(1) `insertBack` using only `tail`.',
    ],
    prerequisites: ['Circular Linked List Fundamentals & Ring Invariant'],
    conceptExplanation:
      'If you only store `head`, inserting at the end requires walking all $n$ nodes to find `tail` ($O(n)$). If you instead store **`tail`**, then:\n- Back of list = `tail` ($O(1)$)\n- Front of list = `tail.next` ($O(1)$)\n\nSo **both** `insertFront` and `insertBack` run in $O(1)$ time with a single pointer!',
    internalWorking:
      'For `insertFront(val)`: `node.next = tail.next; tail.next = node;`. For `insertBack(val)`: do the exact same wiring, plus `tail = node;`!',
    mermaidDiagram: `flowchart LR
  T["tail (entry)"] -->|"tail.next = head"| H["head (10)"]
  H --> M["20"]
  M --> T`,
    dryRunAlgorithm: 'cll_insert_tail',
    levelContent: {
      Beginner: {
        focusTitle: 'One Pointer Gives You Both Ends',
        explanation:
          'In a circle, if you stand at the `tail`, the `head` is just one step ahead (`tail.next`)! So `tail` lets you insert at either end instantly.',
        walkthrough: 'Trace `cll_insert_tail` to see `node.next = tail.next; tail.next = node; tail = node`.',
        keyTakeaway: 'Store `tail` (not `head`) as the entry point of a singly circular list.',
      },
      Intermediate: {
        focusTitle: 'Empty Ring Initialization',
        explanation:
          'When `tail == null`, inserting the first node sets `node.next = node; tail = node;`.',
        walkthrough: 'Notice `insertFront` and `insertBack` share identical logic except updating `tail = node` for `insertBack`.',
        keyTakeaway: 'Tail-pointer CLLs implement a Queue (`enqueue` at tail, `dequeue` at `tail.next`) in O(1) with 1 pointer.',
      },
      Experienced: {
        focusTitle: 'Circular Queue via Tail Pointer vs Array Ring Buffer',
        explanation:
          'A tail-pointer CLL supports unbounded dynamic queues in $O(1)$ per operation, whereas a fixed-capacity array ring buffer wins on CPU cache locality and zero per-node allocations.',
        walkthrough: 'Evaluate memory overhead: 1 `next` pointer per node vs fixed-capacity pre-allocated array.',
        keyTakeaway: 'Use array ring buffers for bounded streaming; use tail-pointer CLLs when unbounded O(1) splicing is needed.',
      },
    },
    codeExamples: {
      C: `struct Node* insertTailCLL(struct Node *tail, int val) {
    struct Node *node = (struct Node *)malloc(sizeof(struct Node));
    node->val = val;
    if (tail == NULL) {
        node->next = node;
        return node;
    }
    node->next = tail->next;
    tail->next = node;
    return node; // new tail
}`,
      'C++': `Node* insertTailCLL(Node* tail, int val) {
    Node* node = new Node{val, nullptr};
    if (!tail) { node->next = node; return node; }
    node->next = tail->next;
    tail->next = node;
    return node;
}`,
      Java: `public class CllTail {
    static class Node { int val; Node next; Node(int v) { val = v; } }
    public static Node insertTail(Node tail, int val) {
        Node node = new Node(val);
        if (tail == null) { node.next = node; return node; }
        node.next = tail.next;
        tail.next = node;
        return node;
    }
}`,
      'C#': `public static class CllTail {
    public static CllBasics.Node InsertTail(CllBasics.Node? tail, int val) {
        var node = new CllBasics.Node(val);
        if (tail == null) { node.next = node; return node; }
        node.next = tail.next;
        tail.next = node;
        return node;
    }
}`,
      Python: `def insert_tail_cll(tail, val: int):
    node = ListNode(val)
    if tail is None:
        node.next = node
        return node
    node.next = tail.next
    tail.next = node
    return node`,
    },
    complexity: {
      bestTime: { notation: 'O(1)', reasoning: 'Direct pointer updates at tail and tail.next.' },
      averageTime: { notation: 'O(1)', reasoning: 'No traversal required for front or back insertion.' },
      worstTime: { notation: 'O(1)', reasoning: 'Constant number of pointer assignments.' },
      auxiliarySpace: { notation: 'O(1)', reasoning: 'Allocates only the new node.' },
      totalSpace: { notation: 'O(n)', reasoning: 'n nodes in the circular list.' },
    },
    optimizationTechniques: ['Use `tail` as the sole entry pointer for O(1) Queue (`enqueue`/`dequeue`) operations.'],
    commonMistakes: ['Forgetting `node.next = node` when inserting into an empty circular list (`tail == null`).'],
    problemSolvingPatterns: ['Tail-pointer ring entry'],
    practiceProblems: [
      {
        title: 'Design Circular Queue',
        slug: 'design-circular-queue',
        difficulty: 'Medium',
        url: 'https://leetcode.com/problems/design-circular-queue/',
        relatedConcept: 'Circular FIFO ring semantics',
        recommendedOrder: 1,
      },
    ],
    assessment: [
      {
        id: 'cll2-q1',
        question: 'Why does storing `tail` instead of `head` make both front and back insertion O(1) in a singly circular linked list?',
        options: [
          'Because `tail` is the back and `tail.next` is the front (head)',
          'Because `tail` stores the list length',
          'Because `tail` enables binary search',
          'Because `head` is always null',
        ],
        correctIndex: 0,
        explanation: 'In a circular list, `tail.next` points directly to `head`, giving O(1) access to both ends.',
      },
    ],
    topicSummary: 'Storing `tail` gives O(1) access to both ends (`tail` and `tail.next`) for O(1) front/back insertion.',
    revisionChecklist: ['Always set `node.next = node` on the very first insertion into an empty CLL.'],
  },
  {
    order: 3,
    slug: 'cll-traversal-and-termination',
    title: 'Circular Traversal, Counting & Search',
    introduction:
      'Safe ring traversal must handle empty lists, single-node rings, and searching without entering an infinite loop.',
    learningObjectives: [
      'Implement length counting and value search on a circular linked list.',
      'Guarantee termination on every ring size (`n = 0`, `n = 1`, `n > 1`).',
    ],
    prerequisites: ['Tail-Pointer Representation & Memory Layout'],
    conceptExplanation:
      'When searching a circular list starting at `head = tail.next`, use a `do-while` loop (or `while True` with `if curr is head: break` at the bottom). If `curr.val == target`, return `true`; if you return to `head` without finding it, return `false`.',
    internalWorking: 'The loop invariant ensures `curr` visits each of the `n` distinct node addresses exactly once.',
    mermaidDiagram: `flowchart TD
  A["if tail == null return false"] --> B["head = tail.next, curr = head"]
  B --> C{"curr.val == target?"}
  C -- Yes --> D["Return true"]
  C -- No --> E["curr = curr.next"]
  E --> F{"curr == head?"}
  F -- No --> C
  F -- Yes --> G["Return false"]`,
    dryRunAlgorithm: 'cll_traversal',
    levelContent: {
      Beginner: {
        focusTitle: 'Counting Steps Around a Ring',
        explanation:
          'Put a chalk mark on the starting node (`head`). Walk step by step; if you see your chalk mark again, you have walked the full circle!',
        walkthrough: 'Trace `cll_traversal` on `[10, 20, 30, 40]` and watch the `wrapped` flag turn `true` at the end.',
        keyTakeaway: 'Compare pointer identity (`curr == head`), not node values (duplicates can exist!).',
      },
      Intermediate: {
        focusTitle: 'Pointer Identity vs Value Equality',
        explanation:
          'Never terminate a circular loop with `curr.val == head.val`, because duplicate values in the ring would stop traversal prematurely.',
        walkthrough: 'Always compare object references (`curr === head` / `curr == head`).',
        keyTakeaway: 'Loop termination must use pointer/reference equality.',
      },
      Experienced: {
        focusTitle: 'Detecting Non-Head Cycles (Rho-Shaped Lists)',
        explanation:
          'A general linked list with a cycle may have a non-circular stem before entering the ring (`rho` shape). In that case, `curr` never returns to `head`, so Floyd’s algorithm is required.',
        walkthrough: 'Distinguish pure circular lists (`tail.next == head`) from rho-shaped cyclic lists.',
        keyTakeaway: '`curr == head` termination only holds for pure rings where `head` is inside the cycle.',
      },
    },
    codeExamples: {
      C: `#include <stdbool.h>
bool searchCLL(const struct Node *tail, int target) {
    if (tail == NULL) return false;
    const struct Node *head = tail->next;
    const struct Node *curr = head;
    do {
        if (curr->val == target) return true;
        curr = curr->next;
    } while (curr != head);
    return false;
}`,
      'C++': `bool searchCLL(const Node* tail, int target) {
    if (!tail) return false;
    const Node* head = tail->next;
    const Node* curr = head;
    do {
        if (curr->val == target) return true;
        curr = curr->next;
    } while (curr != head);
    return false;
}`,
      Java: `public class CllSearch {
    public static boolean search(CllTail.Node tail, int target) {
        if (tail == null) return false;
        CllTail.Node head = tail.next, curr = head;
        do {
            if (curr.val == target) return true;
            curr = curr.next;
        } while (curr != head);
        return false;
    }
}`,
      'C#': `public static class CllSearch {
    public static bool Search(CllBasics.Node? tail, int target) {
        if (tail == null) return false;
        var head = tail.next!;
        var curr = head;
        do {
            if (curr.val == target) return true;
            curr = curr.next!;
        } while (!ReferenceEquals(curr, head));
        return false;
    }
}`,
      Python: `def search_cll(tail, target: int) -> bool:
    if tail is None:
        return False
    head = tail.next
    curr = head
    while True:
        if curr.val == target:
            return True
        curr = curr.next
        if curr is head:
            return False`,
    },
    complexity: {
      bestTime: { notation: 'O(1)', reasoning: 'Target is at head (tail.next).' },
      averageTime: { notation: 'O(n)', reasoning: 'Inspects n / 2 nodes on average.' },
      worstTime: { notation: 'O(n)', reasoning: 'Target is absent after checking all n nodes.' },
      auxiliarySpace: { notation: 'O(1)', reasoning: 'Uses only head and curr pointers.' },
      totalSpace: { notation: 'O(n)', reasoning: 'n nodes in the ring.' },
    },
    optimizationTechniques: ['Start at `tail.next` (head) and exit immediately on match.'],
    commonMistakes: ['Comparing `curr.val == head.val` instead of pointer equality `curr == head` to stop the loop.'],
    problemSolvingPatterns: ['Reference-identity ring termination'],
    practiceProblems: [
      {
        title: 'Linked List Cycle II',
        slug: 'linked-list-cycle-ii',
        difficulty: 'Medium',
        url: 'https://leetcode.com/problems/linked-list-cycle-ii/',
        relatedConcept: 'Distinguishing stem vs cycle entry',
        recommendedOrder: 1,
      },
    ],
    assessment: [
      {
        id: 'cll3-q1',
        question: 'Why must circular ring termination check `curr == head` (pointer equality) rather than `curr.val == head.val`?',
        options: [
          'Duplicate values in the ring would terminate the loop early before visiting all nodes',
          'Pointer comparison is O(n) while value comparison is O(1)',
          'head.val is always 0',
          'Nodes do not have values',
        ],
        correctIndex: 0,
        explanation: 'Only node address/reference identity uniquely marks the starting node.',
      },
    ],
    topicSummary: 'Ring search uses reference equality (`curr == head`) after advancing to guarantee O(n) termination.',
    revisionChecklist: ['Never use value equality for loop termination in a circular list.'],
  },
  {
    order: 4,
    slug: 'cll-insertion-and-deletion',
    title: 'Deletion & Single-Node Ring Edge Cases',
    introduction:
      'Deleting from a circular list requires carefully handling the 1-node ring (`tail.next == tail`) and updating `tail` if the tail node itself is deleted.',
    learningObjectives: [
      'Delete the front node (`tail.next`) in O(1) time.',
      'Delete an arbitrary value from a tail-pointer CLL while preserving `tail` invariants.',
    ],
    prerequisites: ['Circular Traversal, Counting & Search'],
    conceptExplanation:
      'Three critical cases when deleting a node `victim` whose predecessor is `prev`:\n1. **Only 1 node in ring** (`victim == prev`, i.e., `tail.next == tail`): return `null` (empty list).\n2. **Deleting `tail`** (`victim == tail`): unlink `prev.next = victim.next`, then update `tail = prev`!\n3. **Deleting any other node**: simply `prev.next = victim.next`.',
    internalWorking: 'In a tail-pointer CLL, `popFront()` unlinks `tail.next` in O(1) without traversing the ring.',
    mermaidDiagram: `flowchart TD
  A{"tail.next == tail?"} -- Yes --> B["Return null (empty)"]
  A -- No --> C["prev.next = victim.next"]
  C --> D{"victim == tail?"}
  D -- Yes --> E["tail = prev"]
  D -- No --> F["Keep tail"]`,
    dryRunAlgorithm: 'cll_insert_tail',
    levelContent: {
      Beginner: {
        focusTitle: 'What Happens When the Last Node Leaves?',
        explanation:
          'If there is only 1 node pointing to itself (`A -> A`) and you delete it, there is no circle left—set `tail = null`!',
        walkthrough: 'Also if you delete the `tail` node itself, remember to move the `tail` label one step back to `prev`.',
        keyTakeaway: 'Always handle `tail.next == tail` (1-node ring) as a special case.',
      },
      Intermediate: {
        focusTitle: 'O(1) Front Deletion (`popFront`)',
        explanation:
          'Because `head = tail.next`, deleting from the front is `tail.next = head.next` (unless `head == tail`, where `tail = null`).',
        walkthrough: 'Combined with O(1) `insertTail`, this implements a complete Queue.',
        keyTakeaway: 'Front deletion in a tail-pointer CLL is O(1).',
      },
      Experienced: {
        focusTitle: 'Circular Deque & Memory Cleanup',
        explanation:
          'Deleting from the *tail* of a singly circular list takes O(n) to find `prev`, whereas a circular *doubly* linked list supports O(1) `popBack` via `tail.prev`.',
        walkthrough: 'In C/C++, always `free(victim)` / `delete victim` after updating `tail` and `prev.next`.',
        keyTakeaway: 'Use a circular DLL when both `popFront` and `popBack` must be O(1).',
      },
    },
    codeExamples: {
      C: `struct Node* popFrontCLL(struct Node *tail) {
    if (tail == NULL) return NULL;
    struct Node *head = tail->next;
    if (head == tail) { free(head); return NULL; }
    tail->next = head->next;
    free(head);
    return tail;
}`,
      'C++': `Node* popFrontCLL(Node* tail) {
    if (!tail) return nullptr;
    Node* head = tail->next;
    if (head == tail) { delete head; return nullptr; }
    tail->next = head->next;
    delete head;
    return tail;
}`,
      Java: `public class CllDelete {
    public static CllTail.Node popFront(CllTail.Node tail) {
        if (tail == null) return null;
        CllTail.Node head = tail.next;
        if (head == tail) return null;
        tail.next = head.next;
        return tail;
    }
}`,
      'C#': `public static class CllDelete {
    public static CllBasics.Node? PopFront(CllBasics.Node? tail) {
        if (tail == null) return null;
        var head = tail.next!;
        if (ReferenceEquals(head, tail)) return null;
        tail.next = head.next;
        return tail;
    }
}`,
      Python: `def pop_front_cll(tail):
    if tail is None:
        return None
    head = tail.next
    if head is tail:
        return None
    tail.next = head.next
    return tail`,
    },
    complexity: {
      bestTime: { notation: 'O(1)', reasoning: 'Front deletion (popFront) updates tail.next directly.' },
      averageTime: { notation: 'O(1) front / O(n) arbitrary', reasoning: 'Arbitrary value deletion scans up to n nodes for predecessor.' },
      worstTime: { notation: 'O(1) front / O(n) arbitrary', reasoning: 'Deleting tail in singly CLL requires O(n) predecessor scan.' },
      auxiliarySpace: { notation: 'O(1)', reasoning: 'Constant pointer variables.' },
      totalSpace: { notation: 'O(n)', reasoning: 'n - 1 nodes remaining.' },
    },
    optimizationTechniques: ['Upgrade to a circular doubly linked list if O(1) `popBack` is also required.'],
    commonMistakes: ['Forgetting `if (head == tail) return null`, leaving `tail` pointing to a freed/deleted node!'],
    problemSolvingPatterns: ['Single-node ring guard', 'O(1) ring popFront'],
    practiceProblems: [
      {
        title: 'Design Circular Deque',
        slug: 'design-circular-deque',
        difficulty: 'Medium',
        url: 'https://leetcode.com/problems/design-circular-deque/',
        relatedConcept: 'O(1) double-ended circular operations',
        recommendedOrder: 1,
      },
    ],
    assessment: [
      {
        id: 'cll4-q1',
        question: 'In a singly circular linked list with 1 node (`tail.next == tail`), what must `popFront(tail)` return?',
        options: ['tail', 'null (empty list)', 'tail.next', 'A dummy node'],
        correctIndex: 1,
        explanation: 'Removing the sole node leaves an empty circular list (`null`).',
      },
    ],
    topicSummary: 'Deleting from a CLL must handle the 1-node ring (`head == tail`) and update `tail` when the tail is removed.',
    revisionChecklist: ['Test deletion on empty, 1-node, head, tail, and middle nodes.'],
  },
  {
    order: 5,
    slug: 'cll-splitting-and-sorted-insert',
    title: 'Splitting a Ring & Sorted Circular Insertion',
    introduction:
      'Inserting into a sorted circular list and splitting a circular list into two rings test your mastery of wrap-around boundary conditions.',
    learningObjectives: [
      'Insert a value into a sorted circular linked list handling the max-to-min wrap-around seam.',
      'Split a circular linked list into two circular halves using fast/slow pointers.',
    ],
    prerequisites: ['Deletion & Single-Node Ring Edge Cases'],
    conceptExplanation:
      'When inserting `insertVal` into a sorted circular list, three cases cover every possible ring:\n1. **Between two sorted nodes**: `prev.val <= insertVal <= curr.val`.\n2. **At the wrap-around seam** (`prev.val > curr.val`): `insertVal >= prev.val` (new max) OR `insertVal <= curr.val` (new min).\n3. **All elements equal**: after one full loop back to `head`, insert anywhere!',
    internalWorking: 'Checking `prev.val > curr.val` locates the exact boundary where the sorted ring wraps from largest back to smallest.',
    mermaidDiagram: `flowchart TD
  A["Walk prev, curr around ring"] --> B{"prev.val <= x <= curr.val?"}
  B -- Yes --> I["Insert between prev and curr"]
  B -- No --> C{"prev.val > curr.val AND (x >= prev.val OR x <= curr.val)?"}
  C -- Yes --> I
  C -- No --> D{"curr == head?"}
  D -- Yes --> I
  D -- No --> A`,
    dryRunAlgorithm: 'cll_insert_tail',
    levelContent: {
      Beginner: {
        focusTitle: 'Finding the Seam in a Sorted Circle',
        explanation:
          'In `[1 -> 3 -> 4 -> (back to 1)]`, `4 -> 1` is the seam where the numbers drop from largest (`4`) to smallest (`1`). Any new number `>= 4` or `<= 1` belongs right at that seam!',
        walkthrough: 'If all numbers are `[3, 3, 3]`, there is no drop, so after 1 full lap just insert anywhere.',
        keyTakeaway: 'Handle empty, normal-ascending, seam-wrap, and all-equal cases.',
      },
      Intermediate: {
        focusTitle: 'Splitting a Ring with Fast/Slow Pointers',
        explanation:
          'Start `slow = head`, `fast = head`. Advance while `fast.next != head && fast.next.next != head`. Then `head2 = slow.next`, close half 2 (`fast.next = head2` or `fast.next.next = head2`), and close half 1 (`slow.next = head`).',
        walkthrough: 'Verify odd vs even length splits (`[1,2,3,4,5]` -> `[1,2,3]` and `[4,5]`).',
        keyTakeaway: 'Replace `null` checks in fast/slow with `!= head`.',
      },
      Experienced: {
        focusTitle: 'Invariant Proof for Sorted Circular Insert',
        explanation:
          'Even if `head` is not the minimum node in the ring, scanning with `(prev, curr)` guarantees visiting the unique seam (if distinct values exist) or completing one cycle (if all values are equal).',
        walkthrough: 'Time complexity is O(n) worst-case, O(1) auxiliary space.',
        keyTakeaway: 'One unified loop handles all 4 cases cleanly without pre-scanning for the minimum.',
      },
    },
    codeExamples: {
      C: `struct Node* insertSortedCLL(struct Node *head, int val) {
    struct Node *node = (struct Node *)malloc(sizeof(struct Node));
    node->val = val;
    if (!head) { node->next = node; return node; }
    struct Node *prev = head, *curr = head->next;
    while (1) {
        if ((prev->val <= val && val <= curr->val) ||
            (prev->val > curr->val && (val >= prev->val || val <= curr->val)) ||
            curr == head) {
            prev->next = node;
            node->next = curr;
            return head;
        }
        prev = curr;
        curr = curr->next;
    }
}`,
      'C++': `Node* insertSortedCLL(Node* head, int val) {
    Node* node = new Node{val, nullptr};
    if (!head) { node->next = node; return node; }
    Node *prev = head, *curr = head->next;
    while (true) {
        if ((prev->val <= val && val <= curr->val) ||
            (prev->val > curr->val && (val >= prev->val || val <= curr->val)) ||
            curr == head) {
            prev->next = node; node->next = curr; return head;
        }
        prev = curr; curr = curr->next;
    }
}`,
      Java: `public class CllSortedInsert {
    public static CllTail.Node insert(CllTail.Node head, int val) {
        CllTail.Node node = new CllTail.Node(val);
        if (head == null) { node.next = node; return node; }
        CllTail.Node prev = head, curr = head.next;
        while (true) {
            if ((prev.val <= val && val <= curr.val) ||
                (prev.val > curr.val && (val >= prev.val || val <= curr.val)) ||
                curr == head) {
                prev.next = node; node.next = curr; return head;
            }
            prev = curr; curr = curr.next;
        }
    }
}`,
      'C#': `public static class CllSortedInsert {
    public static CllBasics.Node Insert(CllBasics.Node? head, int val) {
        var node = new CllBasics.Node(val);
        if (head == null) { node.next = node; return node; }
        var prev = head; var curr = head.next!;
        while (true) {
            if ((prev.val <= val && val <= curr.val) ||
                (prev.val > curr.val && (val >= prev.val || val <= curr.val)) ||
                ReferenceEquals(curr, head)) {
                prev.next = node; node.next = curr; return head;
            }
            prev = curr; curr = curr.next!;
        }
    }
}`,
      Python: `def insert_sorted_cll(head, val: int):
    node = ListNode(val)
    if head is None:
        node.next = node
        return node
    prev, curr = head, head.next
    while True:
        if ((prev.val <= val <= curr.val) or
            (prev.val > curr.val and (val >= prev.val or val <= curr.val)) or
            curr is head):
            prev.next = node
            node.next = curr
            return head
        prev, curr = curr, curr.next`,
    },
    complexity: {
      bestTime: { notation: 'O(1)', reasoning: 'Insertion point is right after head.' },
      averageTime: { notation: 'O(n)', reasoning: 'Walks roughly half the sorted ring.' },
      worstTime: { notation: 'O(n)', reasoning: 'All-equal values or seam at the end scans all n nodes once.' },
      auxiliarySpace: { notation: 'O(1)', reasoning: 'Allocates only the new node.' },
      totalSpace: { notation: 'O(n)', reasoning: 'n + 1 nodes in the ring.' },
    },
    optimizationTechniques: ['Check `curr == head` *after* the insertion conditions so the last gap `(tail, head)` is tested before fallback.'],
    commonMistakes: ['Returning early before checking the `(tail, head)` edge when `curr == head`.'],
    problemSolvingPatterns: ['Sorted ring seam detection', 'Fast/slow ring split'],
    practiceProblems: [
      {
        title: 'Split Linked List in Parts',
        slug: 'split-linked-list-in-parts',
        difficulty: 'Medium',
        url: 'https://leetcode.com/problems/split-linked-list-in-parts/',
        relatedConcept: 'Partitioning linked list segments cleanly',
        recommendedOrder: 1,
      },
    ],
    assessment: [
      {
        id: 'cll5-q1',
        question: 'In a sorted circular linked list, what condition identifies the wrap-around seam from maximum to minimum?',
        options: ['prev.val > curr.val', 'prev.val == curr.val', 'curr.next == null', 'prev == head'],
        correctIndex: 0,
        explanation: 'Everywhere else in a non-decreasing sorted ring, `prev.val <= curr.val`.',
      },
    ],
    topicSummary: 'Sorted circular insertion handles ascending gaps, the `prev > curr` wrap seam, and uniform-value rings in O(n)/O(1).',
    revisionChecklist: ['Test sorted insert with a new minimum, new maximum, middle value, and uniform ring.'],
  },
  {
    order: 6,
    slug: 'cll-josephus-and-interview-patterns',
    title: 'Josephus Problem & Circular Interview Patterns',
    introduction:
      'The Josephus problem models circular elimination—solvable by simulating a circular linked list in O(n * k) or mathematically in O(n) time and O(1) space.',
    learningObjectives: [
      'Simulate circular elimination with a circular linked list.',
      'Derive the $O(n)$ recurrence $J(n, k) = (J(n - 1, k) + k) \\bmod n$.',
    ],
    prerequisites: ['Splitting a Ring & Sorted Circular Insertion'],
    conceptExplanation:
      'In the **Josephus Problem** (`Find the Winner of the Circular Game`), $n$ players sit in a circle and every $k$-th player is eliminated until 1 remains.\n\n- **CLL Simulation**: Walk `k - 1` steps, unlink the `k`-th node, repeat `n - 1` times -> $O(n \\cdot k)$ time, $O(n)$ space.\n- **DP Recurrence**: After 1 elimination, the remaining $n - 1$ players shift by $k$ positions: `ans = (ans + k) % i` for `i = 2..n` -> **$O(n)$ time and $O(1)$ space**!',
    internalWorking: 'The recurrence tracks the 0-indexed survivor position as ring size grows from 1 up to n.',
    mermaidDiagram: `flowchart TD
  A["ans = 0 (for n = 1)"] --> B{"i = 2 .. n"}
  B --> C["ans = (ans + k) % i"]
  C --> B
  B -- Done --> D["Return ans + 1 (1-indexed)"]`,
    dryRunAlgorithm: 'cll_josephus',
    levelContent: {
      Beginner: {
        focusTitle: 'Simulating the Elimination Circle',
        explanation:
          'Count `1, 2, ..., k` around the circle, remove the `k`-th player, and start counting again from the next player until only 1 winner remains.',
        walkthrough: 'Trace `cll_josephus` on `[1, 2, 3, 4, 5]` with `k = 2` -> winner is `3`.',
        keyTakeaway: 'A circular list models round-robin elimination naturally.',
      },
      Intermediate: {
        focusTitle: 'From Simulation to O(n) Math',
        explanation:
          'When `n` and `k` are large, `O(n * k)` simulation is too slow. The iterative Josephus formula `winner = (winner + k) % i` solves it in `O(n)` time and `O(1)` space.',
        walkthrough: 'Verify `n = 5, k = 2`: i=2 -> 0, i=3 -> 2, i=4 -> 0, i=5 -> 2 (+1 = 3).',
        keyTakeaway: 'Shift-invariant index mapping eliminates the O(n) ring structure entirely.',
      },
      Experienced: {
        focusTitle: 'Large n, Small k Optimization & Circular Buffer Mastery',
        explanation:
          'When `n` is huge (`10^9`) and `k` is small, you can jump multiple eliminations at once (`O(k log n)`). Also recognize circular modulo patterns in `Circular Array Loop` and `Gas Station`.',
        walkthrough: 'Compare CLL vs Fenwick Tree simulation (`O(n log n)`) when arbitrary elimination queries are needed.',
        keyTakeaway: 'Recognize both the physical ring model and its modular arithmetic equivalence.',
      },
    },
    codeExamples: {
      C: `int findTheWinner(int n, int k) {
    int ans = 0; // 0-indexed survivor for 1 player
    for (int i = 2; i <= n; i++) {
        ans = (ans + k) % i;
    }
    return ans + 1;
}`,
      'C++': `int findTheWinner(int n, int k) {
    int ans = 0;
    for (int i = 2; i <= n; i++) {
        ans = (ans + k) % i;
    }
    return ans + 1;
}`,
      Java: `public class JosephusLesson {
    public static int findTheWinner(int n, int k) {
        int ans = 0;
        for (int i = 2; i <= n; i++) {
            ans = (ans + k) % i;
        }
        return ans + 1;
    }
}`,
      'C#': `public static class JosephusLesson {
    public static int FindTheWinner(int n, int k) {
        int ans = 0;
        for (int i = 2; i <= n; i++) {
            ans = (ans + k) % i;
        }
        return ans + 1;
    }
}`,
      Python: `def find_the_winner(n: int, k: int) -> int:
    ans = 0
    for i in range(2, n + 1):
        ans = (ans + k) % i
    return ans + 1`,
    },
    complexity: {
      bestTime: { notation: 'O(n)', reasoning: 'Iterates i from 2 to n performing one modulo addition per step.' },
      averageTime: { notation: 'O(n)', reasoning: 'Constant work per ring size.' },
      worstTime: { notation: 'O(n)', reasoning: 'Independent of k, beating O(n * k) ring simulation.' },
      auxiliarySpace: { notation: 'O(1)', reasoning: 'Iterative recurrence uses only ans and i scalars.' },
      totalSpace: { notation: 'O(1)', reasoning: 'No ring nodes allocated.' },
    },
    optimizationTechniques: ['Use the iterative `O(n)` / `O(1)` recurrence instead of `O(n * k)` node elimination when only the final survivor is needed.'],
    commonMistakes: ['Forgetting `+ 1` at the end when the problem uses 1-based player numbering.'],
    problemSolvingPatterns: ['Josephus modular recurrence', 'Circular wrap-around'],
    practiceProblems: [
      {
        title: 'Find the Winner of the Circular Game',
        slug: 'find-the-winner-of-the-circular-game',
        difficulty: 'Medium',
        url: 'https://leetcode.com/problems/find-the-winner-of-the-circular-game/',
        relatedConcept: 'Josephus circular elimination & O(n) recurrence',
        recommendedOrder: 1,
      },
      {
        title: 'Reverse Nodes in k-Group',
        slug: 'reverse-nodes-in-k-group',
        difficulty: 'Hard',
        url: 'https://leetcode.com/problems/reverse-nodes-in-k-group/',
        relatedConcept: 'Modular group pointer relinking',
        recommendedOrder: 2,
      },
    ],
    assessment: [
      {
        id: 'cll6-q1',
        question: 'What is the time and auxiliary space complexity of the iterative Josephus recurrence `ans = (ans + k) % i`?',
        options: ['O(n * k) time, O(n) space', 'O(n) time, O(1) space', 'O(log n) time, O(1) space', 'O(n^2) time, O(1) space'],
        correctIndex: 1,
        explanation: 'It runs a single loop from 2 to n using two scalar variables.',
      },
    ],
    topicSummary: 'Circular elimination can be modeled with a CLL in O(n * k) or solved in O(n)/O(1) via Josephus recurrence.',
    revisionChecklist: ['Convert between 0-indexed recurrence and 1-indexed problem output cleanly.'],
  },
];

export const CIRCULAR_LINKED_LISTS_TOPIC: CurriculumTopic = {
  slug: 'circular-linked-lists',
  title: 'Circular Linked Lists',
  description:
    'Master ring-structured linked lists (`tail.next == head`), tail-pointer O(1) queues, ring traversal termination, sorted ring insertion, and the Josephus problem.',
  learningObjectives: [
    'Maintain the `tail.next == head` ring invariant across empty, 1-node, and multi-node states.',
    'Implement O(1) front/back insertion, safe traversal, sorted ring insertion, and Josephus elimination in 5 languages.',
  ],
  prerequisites: ['Singly Linked Lists'],
  estimatedHours: 3,
  lessons: CLL_LESSONS,
};
