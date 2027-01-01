import type { CurriculumLesson, CurriculumTopic } from './types.js';

const QUEUE_LESSONS: CurriculumLesson[] = [
  {
    order: 1,
    slug: 'what-is-a-queue',
    title: 'Queue Fundamentals & FIFO Invariant',
    introduction:
      'A queue is a linear data structure that enforces First-In, First-Out (FIFO) ordering: elements enter at the rear (back) and leave from the front.',
    learningObjectives: [
      'Define the FIFO invariant and core queue operations: enqueue, dequeue, front/peek, and isEmpty.',
      'Recognize real-world queue usage: task scheduling, print/IO buffers, and Breadth-First Search.',
    ],
    prerequisites: ['Arrays & Contiguous Memory'],
    conceptExplanation:
      'A **queue** separates insertion and removal to opposite ends:\n1. `enqueue(x)` appends `x` to the **`back` (rear)** in $O(1)$ time.\n2. `dequeue()` removes and returns the element at the **`front`** in $O(1)$ time.\n3. `front()` / `peek()` inspects the oldest element without removing it in $O(1)$ time.\n\nBecause items leave in the exact order they arrived, queues preserve arrival order and naturally model waiting lines and level-by-level exploration.',
    internalWorking:
      'Two markers—`front` and `rear`—track the oldest and newest active positions so neither end requires scanning the collection.',
    mermaidDiagram: `flowchart LR
  D["dequeue() <- 10"] --> F["front: 10"]
  F --> M["20"]
  M --> R["rear: 30"]
  E["enqueue(40) ->"] --> R`,
    dryRunAlgorithm: 'queue_enqueue_dequeue',
    levelContent: {
      Beginner: {
        focusTitle: 'A Fair Waiting Line',
        explanation:
          'Think of a line at a ticket counter: the first person who joins the line is the first person served, while newcomers join at the back.',
        walkthrough: 'Enqueue 10, 20, 30 -> front is 10, rear is 30. Dequeue -> returns 10, leaving 20 at the front.',
        keyTakeaway: 'First-In, First-Out (FIFO) means the oldest waiting element is always served next.',
      },
      Intermediate: {
        focusTitle: 'Why Naive Array Shifting Fails',
        explanation:
          'If you store a queue in a plain array and call `removeAt(0)` on every `dequeue()`, shifting all remaining elements left takes $O(n)$ per dequeue! Achieving $O(1)$ `dequeue()` requires either a linked list with `head` + `tail` pointers or a wrap-around circular buffer.',
        walkthrough: 'Compare `O(n)` array-front removal vs `O(1)` `head`/`tail` pointer advancement.',
        keyTakeaway: 'Never implement `dequeue()` by shifting an array from index 0 in performance-critical code.',
      },
      Experienced: {
        focusTitle: 'Producer-Consumer Buffering & Backpressure',
        explanation:
          'In systems engineering, queues decouple producer and consumer rates, smooth bursty traffic, and provide bounded backpressure when capacity is capped.',
        walkthrough: 'Analyze how bounded FIFO queues prevent unbounded memory growth under producer spikes.',
        keyTakeaway: 'FIFO queues are the backbone of event loops, message brokers, and BFS frontiers.',
      },
    },
    codeExamples: {
      C: `#include <stdbool.h>
#define Q_CAP 1024

typedef struct {
    int data[Q_CAP];
    int front;
    int rear;
    int size;
} RingQueue;

void initQueue(RingQueue *q) { q->front = 0; q->rear = 0; q->size = 0; }
bool isEmpty(const RingQueue *q) { return q->size == 0; }
bool enqueue(RingQueue *q, int val) {
    if (q->size == Q_CAP) return false;
    q->data[q->rear] = val;
    q->rear = (q->rear + 1) % Q_CAP;
    q->size++;
    return true;
}
int dequeue(RingQueue *q) {
    int val = q->data[q->front];
    q->front = (q->front + 1) % Q_CAP;
    q->size--;
    return val;
}`,
      'C++': `#include <queue>

class IntQueue {
    std::queue<int> q;
public:
    bool empty() const { return q.empty(); }
    void enqueue(int val) { q.push(val); }
    int front() const { return q.front(); }
    int dequeue() {
        int val = q.front();
        q.pop();
        return val;
    }
};`,
      Java: `import java.util.ArrayDeque;
import java.util.Queue;

public class QueueBasics {
    private final Queue<Integer> q = new ArrayDeque<>();
    public void enqueue(int val) { q.offer(val); }
    public int dequeue() { return q.poll(); }
    public int front() { return q.peek(); }
    public boolean isEmpty() { return q.isEmpty(); }
}`,
      'C#': `using System.Collections.Generic;

public class QueueBasics {
    private readonly Queue<int> q = new();
    public void Enqueue(int val) => q.Enqueue(val);
    public int Dequeue() => q.Dequeue();
    public int Front() => q.Peek();
    public bool IsEmpty() => q.Count == 0;
}`,
      Python: `from collections import deque

class IntQueue:
    def __init__(self) -> None:
        self._q: deque[int] = deque()

    def enqueue(self, val: int) -> None:
        self._q.append(val)

    def dequeue(self) -> int:
        return self._q.popleft()

    def front(self) -> int:
        return self._q[0]

    def is_empty(self) -> bool:
        return len(self._q) == 0`,
    },
    complexity: {
      bestTime: { notation: 'O(1)', reasoning: 'Enqueue, dequeue, and front each update a single endpoint.' },
      averageTime: { notation: 'O(1)', reasoning: 'Constant-time FIFO operations with ring buffer or linked nodes.' },
      worstTime: { notation: 'O(1)', reasoning: 'No element shifting occurs when properly backed.' },
      auxiliarySpace: { notation: 'O(1)', reasoning: 'Each operation uses constant extra variables.' },
      totalSpace: { notation: 'O(n)', reasoning: 'Stores n queued elements.' },
    },
    optimizationTechniques: ['Use a circular index or doubly-ended buffer so `dequeue` never shifts remaining elements.'],
    commonMistakes: [
      'Using `pop(0)` / `shift()` on a plain array, degrading `dequeue()` from O(1) to O(n).',
      'Calling `dequeue()` or `front()` on an empty queue without checking `isEmpty()`.',
    ],
    problemSolvingPatterns: ['FIFO sliding time-window', 'Event buffering'],
    practiceProblems: [
      {
        title: 'Number of Recent Calls',
        slug: 'number-of-recent-calls',
        difficulty: 'Easy',
        url: 'https://leetcode.com/problems/number-of-recent-calls/',
        relatedConcept: 'Evicting expired timestamps from the front of a FIFO queue',
        recommendedOrder: 1,
      },
    ],
    assessment: [
      {
        id: 'que1-q1',
        question: 'If 10, 20, 30 are enqueued in order, what does the first `dequeue()` return?',
        options: ['10', '20', '30', 'null'],
        correctIndex: 0,
        explanation: 'Queues follow FIFO (First-In, First-Out), so the earliest enqueued item (10) is dequeued first.',
      },
    ],
    topicSummary: 'Queues enforce FIFO ordering with O(1) `enqueue` at the rear and O(1) `dequeue` at the front.',
    revisionChecklist: ['Never shift an entire array on `dequeue()`; use a ring buffer or linked `head`/`tail`.'],
  },
  {
    order: 2,
    slug: 'array-vs-linked-queue',
    title: 'Array-Backed vs Linked-List Queue',
    introduction:
      'A linked-list queue maintains both `head` and `tail` pointers for O(1) operations, while a ring-buffer array queue offers superior cache locality.',
    learningObjectives: [
      'Implement an O(1) linked-list queue using `head` (front) and `tail` (rear) pointers.',
      'Handle the empty-to-non-empty and last-node-removal edge cases where both `head` and `tail` must update.',
    ],
    prerequisites: ['Queue Fundamentals & FIFO Invariant', 'Singly Linked Lists'],
    conceptExplanation:
      'In a singly linked list:\n- Removing from `head` is $O(1)$ (`head = head.next`).\n- Appending to `tail` is $O(1)$ **only if** you maintain a `tail` pointer (`tail.next = node; tail = node;`).\n\nTwo critical edge cases govern `head` and `tail`:\n1. **Enqueue into an empty queue**: both `head` and `tail` become `newNode`.\n2. **Dequeue the last remaining node**: after `head = head.next` becomes `null`, you must also reset `tail = null`!',
    internalWorking:
      'By contrast, a contiguous ring buffer packs values in adjacent memory slots and wraps `front` and `rear` modulo capacity, avoiding per-node heap allocations.',
    mermaidDiagram: `flowchart LR
  H["head (front) -> 10"] --> N2["20"]
  N2 --> T["tail (rear) -> 30"]
  T --> NL["null"]`,
    dryRunAlgorithm: 'queue_enqueue_dequeue',
    levelContent: {
      Beginner: {
        focusTitle: 'Front Door and Back Door Pointers',
        explanation:
          'A linked queue needs two bookmarks: `head` at the front door (for `dequeue`) and `tail` at the back door (for `enqueue`).',
        walkthrough: 'When the last person leaves (`head == null`), remember to clear `tail = null` too!',
        keyTakeaway: 'Keep both `head` and `tail` pointers so both ends stay O(1).',
      },
      Intermediate: {
        focusTitle: 'Empty & Single-Node Transitions',
        explanation:
          'Forgetting `if (head == null) tail = null;` on `dequeue()` leaves `tail` dangling at the freed/unlinked node, corrupting the next `enqueue()`.',
        walkthrough: 'Trace enqueuing into empty, dequeuing down to empty, and enqueuing again.',
        keyTakeaway: 'Always synchronize `head` and `tail` on `0 -> 1` and `1 -> 0` size transitions.',
      },
      Experienced: {
        focusTitle: 'Memory Locality vs Unbounded Growth',
        explanation:
          'A dynamic ring buffer doubles capacity when `size == capacity` (copying elements in `front -> rear` order), achieving O(1) amortized push/pop with much better cache locality than linked nodes. Linked queues avoid resize pauses and support unbounded growth.',
        walkthrough: 'When resizing a ring buffer, linearize `[front..cap-1, 0..rear-1]` into `[0..size-1]` and reset `front = 0, rear = size`.',
        keyTakeaway: 'Prefer contiguous ring buffers by default; use linked queues when strict per-op latency or lock-free queues are needed.',
      },
    },
    codeExamples: {
      C: `#include <stdlib.h>

typedef struct QNode { int val; struct QNode *next; } QNode;
typedef struct { QNode *head; QNode *tail; } LinkedQueue;

void lqInit(LinkedQueue *q) { q->head = q->tail = NULL; }

void lqEnqueue(LinkedQueue *q, int val) {
    QNode *node = (QNode *)malloc(sizeof(QNode));
    node->val = val;
    node->next = NULL;
    if (!q->tail) { q->head = q->tail = node; return; }
    q->tail->next = node;
    q->tail = node;
}

int lqDequeue(LinkedQueue *q) {
    QNode *victim = q->head;
    int val = victim->val;
    q->head = victim->next;
    if (!q->head) q->tail = NULL;
    free(victim);
    return val;
}`,
      'C++': `struct QNode {
    int val;
    QNode *next = nullptr;
    explicit QNode(int v) : val(v) {}
};

class LinkedQueue {
    QNode *head = nullptr, *tail = nullptr;
public:
    void enqueue(int val) {
        QNode *node = new QNode(val);
        if (!tail) { head = tail = node; return; }
        tail->next = node;
        tail = node;
    }
    int dequeue() {
        QNode *victim = head;
        int val = victim->val;
        head = victim->next;
        if (!head) tail = nullptr;
        delete victim;
        return val;
    }
};`,
      Java: `public class LinkedQueue {
    private static class Node {
        int val;
        Node next;
        Node(int v) { val = v; }
    }
    private Node head, tail;
    public void enqueue(int val) {
        Node node = new Node(val);
        if (tail == null) { head = tail = node; return; }
        tail.next = node;
        tail = node;
    }
    public int dequeue() {
        int val = head.val;
        head = head.next;
        if (head == null) tail = null;
        return val;
    }
}`,
      'C#': `public class LinkedQueue {
    private class Node(int val) {
        public int Val = val;
        public Node? Next;
    }
    private Node? head, tail;
    public void Enqueue(int val) {
        var node = new Node(val);
        if (tail == null) { head = tail = node; return; }
        tail.Next = node;
        tail = node;
    }
    public int Dequeue() {
        int val = head!.Val;
        head = head.Next;
        if (head == null) tail = null;
        return val;
    }
}`,
      Python: `class QNode:
    def __init__(self, val: int) -> None:
        self.val = val
        self.next = None

class LinkedQueue:
    def __init__(self) -> None:
        self.head = None
        self.tail = None

    def enqueue(self, val: int) -> None:
        node = QNode(val)
        if self.tail is None:
            self.head = self.tail = node
            return
        self.tail.next = node
        self.tail = node

    def dequeue(self) -> int:
        val = self.head.val
        self.head = self.head.next
        if self.head is None:
            self.tail = None
        return val`,
    },
    complexity: {
      bestTime: { notation: 'O(1)', reasoning: 'Direct head/tail pointer update takes constant steps.' },
      averageTime: { notation: 'O(1)', reasoning: 'Every enqueue and dequeue touches at most two pointers.' },
      worstTime: { notation: 'O(1)', reasoning: 'Linked queue never needs array resizing.' },
      auxiliarySpace: { notation: 'O(1)', reasoning: 'Constant extra variables per operation.' },
      totalSpace: { notation: 'O(n)', reasoning: 'n nodes with one next pointer each.' },
    },
    optimizationTechniques: ['Keep `head` as front and `tail` as rear; never reverse them (unlinking `tail` in a singly linked list is O(n)).'],
    commonMistakes: [
      'Forgetting to set `tail = null` when `head` becomes `null` after dequeuing the last element.',
      'Attempting to dequeue from `tail` in a singly linked list, which requires O(n) predecessor lookup.',
    ],
    problemSolvingPatterns: ['Head-front / tail-rear linked queue'],
    practiceProblems: [
      {
        title: 'Implement Queue using Stacks',
        slug: 'implement-queue-using-stacks',
        difficulty: 'Easy',
        url: 'https://leetcode.com/problems/implement-queue-using-stacks/',
        relatedConcept: 'Building FIFO semantics with O(1) amortized operations',
        recommendedOrder: 1,
      },
    ],
    assessment: [
      {
        id: 'que2-q1',
        question: 'In a singly linked list queue, why must `head` be the front (dequeue) and `tail` be the rear (enqueue), not vice versa?',
        options: [
          'Unlinking `tail` requires finding its predecessor in O(n), whereas unlinking `head` and appending to `tail` are both O(1)',
          'Singly linked lists cannot insert at `tail`',
          '`head` cannot be null',
          'Appending to `head` is O(n)',
        ],
        correctIndex: 0,
        explanation: 'A singly linked node has no `prev` pointer, so removing `tail` takes O(n), whereas removing `head` and appending after `tail` are both O(1).',
      },
    ],
    topicSummary: 'A singly linked queue uses `head` for O(1) dequeue and `tail` for O(1) enqueue, resetting `tail = null` when empty.',
    revisionChecklist: ['Always check `if (head == null) tail = null;` on `dequeue()`.'],
  },
  {
    order: 3,
    slug: 'queue-using-two-stacks',
    title: 'Amortized O(1) Queue Using Two Stacks',
    introduction:
      'Two LIFO stacks (`inStack` and `outStack`) combine to form a FIFO queue with amortized O(1) enqueue, dequeue, and peek.',
    learningObjectives: [
      'Explain why pouring `inStack` into `outStack` only when `outStack` is empty achieves O(1) amortized time.',
      'Trace element movement across `inStack` and `outStack` to verify FIFO ordering.',
    ],
    prerequisites: ['Queue Fundamentals & FIFO Invariant', 'Stack Fundamentals & LIFO Invariant'],
    conceptExplanation:
      'Reversing a stack twice restores the original order! Maintain two stacks:\n- `inStack`: receives all `push(x)` / `enqueue(x)` calls in $O(1)$.\n- `outStack`: serves all `pop()` / `peek()` calls from its top.\n\nWhenever `outStack` is empty and a `pop()` or `peek()` arrives, pour **all** elements from `inStack` into `outStack`. Each element is pushed onto `inStack` once, moved to `outStack` at most once, and popped from `outStack` once—at most 3 stack operations per element, or **$O(1)$ amortized**!',
    internalWorking:
      'Never pour `inStack` into `outStack` while `outStack` is still non-empty; doing so would bury older elements beneath newer ones and break FIFO order.',
    mermaidDiagram: `flowchart LR
  IN["inStack: [30, 40] (newest)"] -->|"Pour only when outStack empty"| OUT["outStack: [20, 10] (10 on top)"]
  OUT -->|"pop() returns 10"| R["FIFO Output"]`,
    dryRunAlgorithm: 'queue_two_stacks',
    levelContent: {
      Beginner: {
        focusTitle: 'Two Stacks Make a Queue',
        explanation:
          'Imagine pouring a stack of cards face-down onto a second pile: the card that was at the bottom is now on top! Wait until the second pile is completely empty before pouring again.',
        walkthrough: 'Push 10, 20, 30 into `inStack`. First `dequeue()` pours `[30, 20, 10]` into `outStack`, putting 10 on top.',
        keyTakeaway: 'Only pour `inStack` into `outStack` when `outStack` is empty.',
      },
      Intermediate: {
        focusTitle: 'Accounting Method for O(1) Amortized Time',
        explanation:
          'Even though one `dequeue()` may pour $k$ elements ($O(k)$ worst-case), each element can only be poured **once** in its lifetime. Assigning 2 credits on `enqueue` pays for its future move and pop.',
        walkthrough: 'Share a private `shiftIfNeeded()` helper between `pop()` and `peek()` to avoid duplicating the pour loop.',
        keyTakeaway: 'Amortized O(1) comes from bounding total moves per element to a small constant (3 ops).',
      },
      Experienced: {
        focusTitle: 'Generalizing to Two-Stack Aggregate Queues (Min/Max Queue)',
        explanation:
          'Because stacks support O(1) prefix aggregates (like `MinStack`), a two-stack queue immediately yields an **O(1) amortized Min/Max/GCD Queue** by combining `min(inStack.getMin(), outStack.getMin())`—useful for sliding-window aggregates over arbitrary associative ops.',
        walkthrough: 'Track `(val, minSoFar)` in both `inStack` and `outStack` to answer `queueMin()` in O(1).',
        keyTakeaway: 'The two-stack queue pattern upgrades any stack aggregate into a FIFO queue aggregate.',
      },
    },
    codeExamples: {
      C: `#define CAP 1024
typedef struct {
    int in[CAP], out[CAP];
    int inTop, outTop;
} TwoStackQueue;

void tsqInit(TwoStackQueue *q) { q->inTop = -1; q->outTop = -1; }
void tsqPush(TwoStackQueue *q, int x) { q->in[++q->inTop] = x; }
static void shift(TwoStackQueue *q) {
    if (q->outTop == -1) {
        while (q->inTop >= 0) q->out[++q->outTop] = q->in[q->inTop--];
    }
}
int tsqPop(TwoStackQueue *q) { shift(q); return q->out[q->outTop--]; }
int tsqPeek(TwoStackQueue *q) { shift(q); return q->out[q->outTop]; }`,
      'C++': `#include <stack>

class MyQueue {
    std::stack<int> inSt, outSt;
    void shift() {
        if (outSt.empty()) {
            while (!inSt.empty()) {
                outSt.push(inSt.top());
                inSt.pop();
            }
        }
    }
public:
    void push(int x) { inSt.push(x); }
    int pop() { shift(); int v = outSt.top(); outSt.pop(); return v; }
    int peek() { shift(); return outSt.top(); }
    bool empty() const { return inSt.empty() && outSt.empty(); }
};`,
      Java: `import java.util.ArrayDeque;
import java.util.Deque;

public class TwoStackQueue {
    private final Deque<Integer> in = new ArrayDeque<>();
    private final Deque<Integer> out = new ArrayDeque<>();
    private void shift() {
        if (out.isEmpty()) {
            while (!in.isEmpty()) out.push(in.pop());
        }
    }
    public void push(int x) { in.push(x); }
    public int pop() { shift(); return out.pop(); }
    public int peek() { shift(); return out.peek(); }
    public boolean empty() { return in.isEmpty() && out.isEmpty(); }
}`,
      'C#': `using System.Collections.Generic;

public class TwoStackQueue {
    private readonly Stack<int> inSt = new(), outSt = new();
    private void Shift() {
        if (outSt.Count == 0) {
            while (inSt.Count > 0) outSt.Push(inSt.Pop());
        }
    }
    public void Push(int x) => inSt.Push(x);
    public int Pop() { Shift(); return outSt.Pop(); }
    public int Peek() { Shift(); return outSt.Peek(); }
    public bool Empty() => inSt.Count == 0 && outSt.Count == 0;
}`,
      Python: `class TwoStackQueue:
    def __init__(self) -> None:
        self._in: list[int] = []
        self._out: list[int] = []

    def _shift(self) -> None:
        if not self._out:
            while self._in:
                self._out.append(self._in.pop())

    def push(self, x: int) -> None:
        self._in.append(x)

    def pop(self) -> int:
        self._shift()
        return self._out.pop()

    def peek(self) -> int:
        self._shift()
        return self._out[-1]`,
    },
    complexity: {
      bestTime: { notation: 'O(1)', reasoning: 'Push to inStack and pop when outStack is non-empty are O(1).' },
      averageTime: { notation: 'O(1)', reasoning: 'Amortized O(1): each element is moved from inStack to outStack at most once.' },
      worstTime: { notation: 'O(n)', reasoning: 'A single pop/peek when outStack is empty pours up to n elements.' },
      auxiliarySpace: { notation: 'O(n)', reasoning: 'Elements are partitioned across inStack and outStack.' },
      totalSpace: { notation: 'O(n)', reasoning: 'Stores n elements total across both stacks.' },
    },
    optimizationTechniques: ['Pour `inStack` to `outStack` lazily inside `shift()` only when `outStack` is empty.'],
    commonMistakes: [
      'Pouring `inStack` into `outStack` on every `pop()` even when `outStack` is non-empty, corrupting FIFO order.',
      'Checking only `outStack.empty()` for `isEmpty()`, forgetting elements waiting in `inStack`.',
    ],
    problemSolvingPatterns: ['Lazy two-stack reversal', 'Amortized potential analysis'],
    practiceProblems: [
      {
        title: 'Time Needed to Buy Tickets',
        slug: 'time-needed-to-buy-tickets',
        difficulty: 'Easy',
        url: 'https://leetcode.com/problems/time-needed-to-buy-tickets/',
        relatedConcept: 'FIFO queue simulation vs single-pass counting',
        recommendedOrder: 1,
      },
    ],
    assessment: [
      {
        id: 'que3-q1',
        question: 'In a two-stack queue, what happens if you pour `inStack` into `outStack` while `outStack` is NOT empty?',
        options: [
          'Newer elements from `inStack` end up on top of older elements in `outStack`, breaking FIFO order',
          'Time complexity improves to O(1) worst-case',
          'It causes a memory leak',
          'Nothing changes; FIFO order is preserved',
        ],
        correctIndex: 0,
        explanation: 'Pouring onto a non-empty `outStack` buries older items underneath newer ones.',
      },
    ],
    topicSummary: 'Two stacks simulate a FIFO queue in O(1) amortized time by lazily pouring `inStack` into `outStack` only when `outStack` is empty.',
    revisionChecklist: ['Ensure `empty()` checks BOTH `inStack.empty() && outStack.empty()`.'],
  },
  {
    order: 4,
    slug: 'bfs-level-order-traversal',
    title: 'Breadth-First Search & Level-Order Traversal',
    introduction:
      'Queues drive Breadth-First Search (BFS), visiting nodes in strict non-decreasing distance (level) order from the starting node.',
    learningObjectives: [
      'Snapshot `levelSize = queue.size()` at the start of each BFS wave to group nodes by depth.',
      'Explain why FIFO ordering guarantees level-by-level exploration.',
    ],
    prerequisites: ['Queue Fundamentals & FIFO Invariant'],
    conceptExplanation:
      'When you enqueue a node’s children/neighbors at the **back** of a FIFO queue, all nodes from the current depth are guaranteed to be sitting ahead of them in the queue.\n\nTo process one depth level at a time:\n1. Capture `levelSize = q.size()` before the inner loop.\n2. Loop `levelSize` times: `curr = q.dequeue()`, record `curr`, and enqueue its unvisited neighbors/children.\n3. After `levelSize` iterations, the queue holds **exactly** the next depth level!',
    internalWorking:
      'Snapshotting `levelSize` before looping is essential because `q.size()` grows dynamically as children are enqueued inside the loop.',
    mermaidDiagram: `flowchart TD
  L0["Level 0: [3] (size=1)"] --> L1["Level 1: [9, 20] (size=2)"]
  L1 --> L2["Level 2: [15, 7] (size=2)"]`,
    dryRunAlgorithm: 'queue_bfs_levels',
    levelContent: {
      Beginner: {
        focusTitle: 'Ripples on a Pond',
        explanation:
          'BFS spreads outward like ripples on a pond: first distance 0, then everyone at distance 1, then everyone at distance 2.',
        walkthrough: 'Snapshot how many items are in the queue at the start of each ripple (`levelSize`) so you process one ring at a time.',
        keyTakeaway: 'Snapshotting `levelSize = q.size()` separates each depth level cleanly.',
      },
      Intermediate: {
        focusTitle: 'Dynamic Queue Size Trap',
        explanation:
          'If you write `for (int i = 0; i < q.size(); i++)` instead of caching `int levelSize = q.size()`, the upper bound grows as children are added and merges levels together!',
        walkthrough: 'Cache `levelSize` once per outer `while (!q.isEmpty())` iteration.',
        keyTakeaway: 'Always freeze `levelSize` before the inner level loop.',
      },
      Experienced: {
        focusTitle: 'Queue-Driven BFS vs Recursive DFS Space Tradeoffs',
        explanation:
          'On a balanced tree of $n$ nodes, BFS queue width peaks at $\\Theta(n)$ (the bottom level has $\\approx n/2$ nodes), whereas DFS stack depth is $O(\\log n)$. Conversely, on a skewed chain, BFS uses $O(1)$ space while recursive DFS risks stack overflow.',
        walkthrough: 'Use iterative BFS when shortest-path distance or level grouping is required.',
        keyTakeaway: 'BFS queue memory scales with graph/tree width, not depth.',
      },
    },
    codeExamples: {
      C: `// Level-order traversal on array-backed binary tree indices (left=2*i+1, right=2*i+2)
#include <stdio.h>

void bfsArrayTree(const int *tree, int n) {
    if (n <= 0) return;
    int q[1024], front = 0, rear = 0;
    q[rear++] = 0;
    while (front < rear) {
        int levelSize = rear - front;
        for (int i = 0; i < levelSize; i++) {
            int idx = q[front++];
            printf("%d ", tree[idx]);
            int left = 2 * idx + 1, right = 2 * idx + 2;
            if (left < n) q[rear++] = left;
            if (right < n) q[rear++] = right;
        }
        printf("\\n");
    }
}`,
      'C++': `#include <queue>
#include <vector>

struct TreeNode { int val; TreeNode *left, *right; };

std::vector<std::vector<int>> levelOrder(TreeNode* root) {
    std::vector<std::vector<int>> res;
    if (!root) return res;
    std::queue<TreeNode*> q;
    q.push(root);
    while (!q.empty()) {
        int sz = static_cast<int>(q.size());
        std::vector<int> level;
        for (int i = 0; i < sz; i++) {
            TreeNode* node = q.front(); q.pop();
            level.push_back(node->val);
            if (node->left) q.push(node->left);
            if (node->right) q.push(node->right);
        }
        res.push_back(level);
    }
    return res;
}`,
      Java: `import java.util.*;

public class LevelOrder {
    static class TreeNode { int val; TreeNode left, right; }
    public static List<List<Integer>> levelOrder(TreeNode root) {
        List<List<Integer>> res = new ArrayList<>();
        if (root == null) return res;
        Queue<TreeNode> q = new ArrayDeque<>();
        q.offer(root);
        while (!q.isEmpty()) {
            int sz = q.size();
            List<Integer> level = new ArrayList<>(sz);
            for (int i = 0; i < sz; i++) {
                TreeNode node = q.poll();
                level.add(node.val);
                if (node.left != null) q.offer(node.left);
                if (node.right != null) q.offer(node.right);
            }
            res.add(level);
        }
        return res;
    }
}`,
      'C#': `using System.Collections.Generic;

public static class LevelOrder {
    public class TreeNode { public int val; public TreeNode? left, right; }
    public static IList<IList<int>> Traverse(TreeNode? root) {
        var res = new List<IList<int>>();
        if (root == null) return res;
        var q = new Queue<TreeNode>();
        q.Enqueue(root);
        while (q.Count > 0) {
            int sz = q.Count;
            var level = new List<int>(sz);
            for (int i = 0; i < sz; i++) {
                var node = q.Dequeue();
                level.Add(node.val);
                if (node.left != null) q.Enqueue(node.left);
                if (node.right != null) q.Enqueue(node.right);
            }
            res.Add(level);
        }
        return res;
    }
}`,
      Python: `from collections import deque

def level_order(root) -> list[list[int]]:
    if root is None:
        return []
    res: list[list[int]] = []
    q = deque([root])
    while q:
        level: list[int] = []
        for _ in range(len(q)):
            node = q.popleft()
            level.append(node.val)
            if node.left:
                q.append(node.left)
            if node.right:
                q.append(node.right)
        res.append(level)
    return res`,
    },
    complexity: {
      bestTime: { notation: 'O(1)', reasoning: 'Empty root returns immediately.' },
      averageTime: { notation: 'O(n)', reasoning: 'Each node is enqueued and dequeued exactly once.' },
      worstTime: { notation: 'O(n)', reasoning: 'Visits all n nodes in strict level order.' },
      auxiliarySpace: { notation: 'O(n)', reasoning: 'Queue holds up to the widest level (up to n/2 nodes).' },
      totalSpace: { notation: 'O(n)', reasoning: 'Result levels plus queue storage.' },
    },
    optimizationTechniques: ['Cache `levelSize = q.size()` once at the top of each wave to group levels without extra depth tags.'],
    commonMistakes: [
      'Re-evaluating `q.size()` in the inner `for` loop condition instead of caching `levelSize` first.',
      'Forgetting `if (root == null) return empty` before pushing `root` onto the queue.',
    ],
    problemSolvingPatterns: ['Level-size-snapshotted BFS'],
    practiceProblems: [
      {
        title: 'Binary Tree Level Order Traversal',
        slug: 'binary-tree-level-order-traversal',
        difficulty: 'Medium',
        url: 'https://leetcode.com/problems/binary-tree-level-order-traversal/',
        relatedConcept: 'Snapshotting queue size per BFS depth wave',
        recommendedOrder: 1,
      },
    ],
    assessment: [
      {
        id: 'que4-q1',
        question: 'Why do we store `int levelSize = q.size()` before the inner loop in level-order BFS?',
        options: [
          'Because enqueuing children inside the loop mutates `q.size()`, which would mix levels if checked dynamically',
          'To sort the queue',
          'To reduce time complexity from O(n^2) to O(n)',
          'Because `q.size()` is O(n) to call',
        ],
        correctIndex: 0,
        explanation: 'Snapshotting `q.size()` freezes the exact count of nodes belonging to the current depth.',
      },
    ],
    topicSummary: 'Snapshotting `q.size()` per wave makes FIFO queues process trees and graphs one exact depth level at a time.',
    revisionChecklist: ['Always guard `root == null` and cache `levelSize` before looping.'],
  },
  {
    order: 5,
    slug: 'multi-source-bfs-and-rotting-oranges',
    title: 'Multi-Source BFS & Shortest Unweighted Paths',
    introduction:
      'Seeding a single FIFO queue with *all* starting sources simultaneously computes minimum distance from the nearest source to every cell in O(V + E) time.',
    learningObjectives: [
      'Initialize a multi-source BFS queue with all distance-0 sources before starting the wave loop.',
      'Mark cells visited *at enqueue time* (not dequeue time) to prevent duplicate queue insertions.',
    ],
    prerequisites: ['Breadth-First Search & Level-Order Traversal'],
    conceptExplanation:
      'In problems like Rotting Oranges or 01-Matrix, multiple sources spread outward simultaneously at 1 step per minute. Running separate BFS from each source would take $O((mn)^2)$ time.\n\nInstead, **multi-source BFS** enqueues **all** initial sources at minute 0, then runs a single standard level-order BFS! Because the queue processes all distance-$d$ cells before any distance-$(d+1)$ cell, the first time a fresh cell is reached is guaranteed to be its shortest distance.',
    internalWorking:
      'Always mutate/mark a neighbor as visited **immediately when enqueuing it**—if you wait until dequeue time, multiple neighbors can enqueue the same cell and blow up memory.',
    mermaidDiagram: `flowchart LR
  S["Enqueue all initial sources (t=0)"] --> W["Process levelSize cells"]
  W --> N["Mark fresh neighbors visited & enqueue (t+1)"]
  N --> W`,
    dryRunAlgorithm: 'queue_bfs_levels',
    levelContent: {
      Beginner: {
        focusTitle: 'Many Ripples Starting Together',
        explanation:
          'If you drop three pebbles into a pond at the exact same moment, their ripples spread out together. Put all starting points into the queue before starting the loop!',
        walkthrough: 'Count fresh oranges first; each time a fresh orange rots and enters the queue, decrement `fresh`.',
        keyTakeaway: 'Put all starting sources into the queue at step 0, then run one normal BFS.',
      },
      Intermediate: {
        focusTitle: 'Mark Visited on Enqueue, Not Dequeue',
        explanation:
          'In grid BFS, two adjacent rotten oranges might look at the same fresh neighbor during the same wave. Marking it rotten/visited *before* pushing it into the queue ensures it is enqueued at most once.',
        walkthrough: 'Return `0` immediately if `fresh == 0` at the start; otherwise track `minutes` only when at least one orange rots in a wave.',
        keyTakeaway: 'Marking visited at enqueue time keeps queue size <= grid size.',
      },
      Experienced: {
        focusTitle: 'Equivalent Super-Source Reduction',
        explanation:
          'Multi-source BFS is formally equivalent to adding a virtual super-source connected to every source with weight 0 and running single-source BFS. Every edge has unit weight, so FIFO monotonicity guarantees optimal distances in O(R * C) time.',
        walkthrough: 'Check termination condition `fresh == 0 ? minutes : -1` cleanly.',
        keyTakeaway: 'Multi-source BFS solves all-nearest-source shortest paths in linear O(V + E) time.',
      },
    },
    codeExamples: {
      C: `int orangesRotting(int grid[][10], int rows, int cols) {
    int qr[100], qc[100], front = 0, rear = 0, fresh = 0;
    for (int r = 0; r < rows; r++)
        for (int col = 0; col < cols; col++)
            if (grid[r][col] == 2) { qr[rear] = r; qc[rear++] = col; }
            else if (grid[r][col] == 1) fresh++;
    if (fresh == 0) return 0;
    int dirs[4][2] = {{1,0},{-1,0},{0,1},{0,-1}}, mins = 0;
    while (front < rear && fresh > 0) {
        int sz = rear - front;
        for (int i = 0; i < sz; i++) {
            int r = qr[front], c = qc[front++];
            for (int d = 0; d < 4; d++) {
                int nr = r + dirs[d][0], nc = c + dirs[d][1];
                if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] == 1) {
                    grid[nr][nc] = 2; fresh--;
                    qr[rear] = nr; qc[rear++] = nc;
                }
            }
        }
        mins++;
    }
    return fresh == 0 ? mins : -1;
}`,
      'C++': `#include <queue>
#include <vector>

int orangesRotting(std::vector<std::vector<int>>& grid) {
    int R = static_cast<int>(grid.size()), C = static_cast<int>(grid[0].size()), fresh = 0;
    std::queue<std::pair<int, int>> q;
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++)
            if (grid[r][c] == 2) q.push({r, c});
            else if (grid[r][c] == 1) fresh++;
    if (fresh == 0) return 0;
    int dirs[4][2] = {{1,0},{-1,0},{0,1},{0,-1}}, mins = 0;
    while (!q.empty() && fresh > 0) {
        int sz = static_cast<int>(q.size());
        for (int i = 0; i < sz; i++) {
            auto [r, c] = q.front(); q.pop();
            for (auto& d : dirs) {
                int nr = r + d[0], nc = c + d[1];
                if (nr >= 0 && nr < R && nc >= 0 && nc < C && grid[nr][nc] == 1) {
                    grid[nr][nc] = 2; fresh--;
                    q.push({nr, nc});
                }
            }
        }
        mins++;
    }
    return fresh == 0 ? mins : -1;
}`,
      Java: `import java.util.*;

public class MultiSourceBfs {
    public static int orangesRotting(int[][] grid) {
        int R = grid.length, C = grid[0].length, fresh = 0;
        Queue<int[]> q = new ArrayDeque<>();
        for (int r = 0; r < R; r++)
            for (int col = 0; col < C; col++)
                if (grid[r][col] == 2) q.offer(new int[]{r, col});
                else if (grid[r][col] == 1) fresh++;
        if (fresh == 0) return 0;
        int[][] dirs = {{1,0},{-1,0},{0,1},{0,-1}};
        int mins = 0;
        while (!q.isEmpty() && fresh > 0) {
            int sz = q.size();
            for (int i = 0; i < sz; i++) {
                int[] cur = q.poll();
                for (int[] d : dirs) {
                    int nr = cur[0] + d[0], nc = cur[1] + d[1];
                    if (nr >= 0 && nr < R && nc >= 0 && nc < C && grid[nr][nc] == 1) {
                        grid[nr][nc] = 2; fresh--;
                        q.offer(new int[]{nr, nc});
                    }
                }
            }
            mins++;
        }
        return fresh == 0 ? mins : -1;
    }
}`,
      'C#': `using System.Collections.Generic;

public static class MultiSourceBfs {
    public static int OrangesRotting(int[][] grid) {
        int R = grid.Length, C = grid[0].Length, fresh = 0;
        var q = new Queue<(int r, int c)>();
        for (int r = 0; r < R; r++)
            for (int col = 0; col < C; col++)
                if (grid[r][col] == 2) q.Enqueue((r, col));
                else if (grid[r][col] == 1) fresh++;
        if (fresh == 0) return 0;
        int[][] dirs = { new[]{1,0}, new[]{-1,0}, new[]{0,1}, new[]{0,-1} };
        int mins = 0;
        while (q.Count > 0 && fresh > 0) {
            int sz = q.Count;
            for (int i = 0; i < sz; i++) {
                var (r, c) = q.Dequeue();
                foreach (var d in dirs) {
                    int nr = r + d[0], nc = c + d[1];
                    if (nr >= 0 && nr < R && nc >= 0 && nc < C && grid[nr][nc] == 1) {
                        grid[nr][nc] = 2; fresh--;
                        q.Enqueue((nr, nc));
                    }
                }
            }
            mins++;
        }
        return fresh == 0 ? mins : -1;
    }
}`,
      Python: `from collections import deque

def oranges_rotting(grid: list[list[int]]) -> int:
    rows, cols = len(grid), len(grid[0])
    q: deque[tuple[int, int]] = deque()
    fresh = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == 2:
                q.append((r, c))
            elif grid[r][c] == 1:
                fresh += 1
    if fresh == 0:
        return 0
    mins = 0
    while q and fresh > 0:
        for _ in range(len(q)):
            r, c = q.popleft()
            for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nr, nc = r + dr, c + dc
                if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 1:
                    grid[nr][nc] = 2
                    fresh -= 1
                    q.append((nr, nc))
        mins += 1
    return mins if fresh == 0 else -1`,
    },
    complexity: {
      bestTime: { notation: 'O(mn)', reasoning: 'Initial grid scan inspects all m * n cells.' },
      averageTime: { notation: 'O(mn)', reasoning: 'Each cell is enqueued and dequeued at most once.' },
      worstTime: { notation: 'O(mn)', reasoning: 'Linear in the total number of grid cells.' },
      auxiliarySpace: { notation: 'O(mn)', reasoning: 'Queue holds at most all m * n cells.' },
      totalSpace: { notation: 'O(mn)', reasoning: 'Input grid plus BFS queue.' },
    },
    optimizationTechniques: ['Guard `while (!q.isEmpty() && fresh > 0)` so `mins` does not over-increment on the final empty wave.'],
    commonMistakes: [
      'Marking cells visited on `dequeue` instead of `enqueue`, causing duplicate insertions and TLE/MLE.',
      'Incrementing `minutes` after the last wave when no fresh oranges remain.',
    ],
    problemSolvingPatterns: ['Multi-source level-order BFS'],
    practiceProblems: [
      {
        title: 'Rotting Oranges',
        slug: 'rotting-oranges',
        difficulty: 'Medium',
        url: 'https://leetcode.com/problems/rotting-oranges/',
        relatedConcept: 'Simultaneous multi-source BFS wave expansion',
        recommendedOrder: 1,
      },
    ],
    assessment: [
      {
        id: 'que5-q1',
        question: 'When should a neighbor cell be marked as visited in multi-source BFS?',
        options: [
          'Immediately when enqueuing it into the queue',
          'After dequeuing it from the queue',
          'At the end of the entire BFS',
          'Only when `fresh == 0`',
        ],
        correctIndex: 0,
        explanation: 'Marking visited at enqueue time prevents other nodes in the same wave from enqueuing the same cell again.',
      },
    ],
    topicSummary: 'Multi-source BFS enqueues all starting sources at t = 0 and marks neighbors visited at enqueue time for O(mn) shortest paths.',
    revisionChecklist: ['Mark visited at enqueue time and track `fresh > 0` in the loop condition.'],
  },
  {
    order: 6,
    slug: 'sliding-window-and-hard-queue-patterns',
    title: 'Bounded Queues & Shortest Subarray Patterns',
    introduction:
      'Prefix sums paired with a monotonic queue solve Shortest Subarray with Sum at Least K even when negative numbers break standard two pointers.',
    learningObjectives: [
      'Explain why negative numbers break standard sliding-window shrinking.',
      'Use a monotonic increasing queue of prefix-sum indices to achieve O(n) time.',
    ],
    prerequisites: ['Queue Fundamentals & FIFO Invariant', 'Multi-Source BFS & Shortest Unweighted Paths'],
    conceptExplanation:
      'With only positive numbers, growing a window increases its sum and shrinking decreases it. With **negative numbers**, a standard two-pointer window fails.\n\nUsing prefix sums $P[0..n]$ where subarray $[l, r)$ has sum $P[r] - P[l]$:\n1. **Pop from front**: while `P[r] - P[q.front()] >= k`, record `r - q.front()` and **pop front**—since `r` can only increase, `q.front()` can never produce a *shorter* valid subarray later!\n2. **Pop from back**: while `P[r] <= P[q.back()]`, **pop back**—any future `r2 > r` would strictly prefer `r` over `q.back()` because `P[r] <= P[q.back()]` gives both a larger sum and a shorter length!',
    internalWorking:
      'Each index `0..n` enters the queue once and leaves (from front or back) at most once, keeping total time strictly O(n).',
    mermaidDiagram: `flowchart LR
  P["Prefix sum P[i]"] --> F{"P[i] - P[front] >= k?"}
  F -->|"Yes: update minLen & popFront"| F
  F -->|"No"| B{"P[i] <= P[back]?"}
  B -->|"Yes: popBack (dominated)"| B
  B -->|"No"| E["pushBack(i)"]`,
    dryRunAlgorithm: 'queue_enqueue_dequeue',
    levelContent: {
      Beginner: {
        focusTitle: 'Why Negatives Break Simple Windows',
        explanation:
          'When numbers can be negative, adding more elements might temporarily shrink the sum before a big positive number makes it huge again. Prefix sums + a queue keep track of the best starting points.',
        walkthrough: 'Compute running prefix sums `P[0..n]`, then track candidate start indices in a queue.',
        keyTakeaway: 'Once a start index achieves sum >= k, we can discard it from the front forever.',
      },
      Intermediate: {
        focusTitle: 'Two Rules: Pop Front for Length, Pop Back for Monotonicity',
        explanation:
          'Popping from the front shrinks valid windows to their minimum length; popping from the back removes larger prefix sums that are strictly worse than `P[i]` for all future endpoints.',
        walkthrough: 'Use 64-bit integers (`long` / `long long`) for prefix sums to avoid 32-bit overflow.',
        keyTakeaway: 'Every index is pushed once and popped at most once -> O(n) total time.',
      },
      Experienced: {
        focusTitle: 'Dominance Pruning in Monotonic Queues',
        explanation:
          'This pattern is the canonical example of **dominance pruning**: index `j < i` with `P[j] >= P[i]` is strictly dominated by `i` for every future right endpoint `r > i`.',
        walkthrough: 'Verify why `P[0] = 0` must be pushed before processing `i = 1..n`.',
        keyTakeaway: 'Monotonic queues extend sliding windows to non-monotonic prefix-sum queries in O(n).',
      },
    },
    codeExamples: {
      C: `#include <stdlib.h>

int shortestSubarray(const int* nums, int n, int k) {
    long long *P = (long long *)calloc((size_t)(n + 1), sizeof(long long));
    for (int i = 0; i < n; i++) P[i + 1] = P[i] + nums[i];
    int *q = (int *)malloc((size_t)(n + 1) * sizeof(int));
    int front = 0, rear = 0, best = n + 1;
    for (int i = 0; i <= n; i++) {
        while (front < rear && P[i] - P[q[front]] >= k) {
            int len = i - q[front++];
            if (len < best) best = len;
        }
        while (front < rear && P[i] <= P[q[rear - 1]]) rear--;
        q[rear++] = i;
    }
    free(P); free(q);
    return best <= n ? best : -1;
}`,
      'C++': `#include <algorithm>
#include <deque>
#include <vector>

int shortestSubarray(const std::vector<int>& nums, int k) {
    int n = static_cast<int>(nums.size()), best = n + 1;
    std::vector<long long> P(n + 1, 0);
    for (int i = 0; i < n; i++) P[i + 1] = P[i] + nums[i];
    std::deque<int> q;
    for (int i = 0; i <= n; i++) {
        while (!q.empty() && P[i] - P[q.front()] >= k) {
            best = std::min(best, i - q.front());
            q.pop_front();
        }
        while (!q.empty() && P[i] <= P[q.back()]) q.pop_back();
        q.push_back(i);
    }
    return best <= n ? best : -1;
}`,
      Java: `import java.util.*;

public class ShortestSubarrayQueue {
    public static int shortestSubarray(int[] nums, int k) {
        int n = nums.length, best = n + 1;
        long[] P = new long[n + 1];
        for (int i = 0; i < n; i++) P[i + 1] = P[i] + nums[i];
        Deque<Integer> q = new ArrayDeque<>();
        for (int i = 0; i <= n; i++) {
            while (!q.isEmpty() && P[i] - P[q.peekFirst()] >= k) {
                best = Math.min(best, i - q.pollFirst());
            }
            while (!q.isEmpty() && P[i] <= P[q.peekLast()]) q.pollLast();
            q.offerLast(i);
        }
        return best <= n ? best : -1;
    }
}`,
      'C#': `using System;
using System.Collections.Generic;

public static class ShortestSubarrayQueue {
    public static int ShortestSubarray(int[] nums, int k) {
        int n = nums.Length, best = n + 1;
        long[] P = new long[n + 1];
        for (int i = 0; i < n; i++) P[i + 1] = P[i] + nums[i];
        var q = new LinkedList<int>();
        for (int i = 0; i <= n; i++) {
            while (q.Count > 0 && P[i] - P[q.First!.Value] >= k) {
                best = Math.Min(best, i - q.First.Value);
                q.RemoveFirst();
            }
            while (q.Count > 0 && P[i] <= P[q.Last!.Value]) q.RemoveLast();
            q.AddLast(i);
        }
        return best <= n ? best : -1;
    }
}`,
      Python: `from collections import deque

def shortest_subarray(nums: list[int], k: int) -> int:
    n = len(nums)
    prefix = [0] * (n + 1)
    for i, x in enumerate(nums):
        prefix[i + 1] = prefix[i] + x
    q: deque[int] = deque()
    best = n + 1
    for i, p in enumerate(prefix):
        while q and p - prefix[q[0]] >= k:
            best = min(best, i - q.popleft())
        while q and p <= prefix[q[-1]]:
            q.pop()
        q.append(i)
    return best if best <= n else -1`,
    },
    complexity: {
      bestTime: { notation: 'O(n)', reasoning: 'Builds prefix sums and processes each index once.' },
      averageTime: { notation: 'O(n)', reasoning: 'Each prefix index is pushed once and popped at most once.' },
      worstTime: { notation: 'O(n)', reasoning: 'Amortized O(1) per index across n + 1 prefix sums.' },
      auxiliarySpace: { notation: 'O(n)', reasoning: 'Prefix array and monotonic queue of size at most n + 1.' },
      totalSpace: { notation: 'O(n)', reasoning: 'Linear in input array length.' },
    },
    optimizationTechniques: ['Use 64-bit prefix sums so large positive/negative sums never overflow 32-bit integers.'],
    commonMistakes: [
      'Using 32-bit `int` for prefix sums when array values sum beyond 2^31 - 1.',
      'Forgetting `P[0] = 0` at index 0, missing subarrays that start at index 0.',
    ],
    problemSolvingPatterns: ['Monotonic queue over prefix sums'],
    practiceProblems: [
      {
        title: 'Shortest Subarray with Sum at Least K',
        slug: 'shortest-subarray-with-sum-at-least-k',
        difficulty: 'Hard',
        url: 'https://leetcode.com/problems/shortest-subarray-with-sum-at-least-k/',
        relatedConcept: 'Dominance pruning with a monotonic queue on prefix sums',
        recommendedOrder: 1,
      },
    ],
    assessment: [
      {
        id: 'que6-q1',
        question: 'In Shortest Subarray with Sum at Least K, why is it safe to pop `q.front()` once `P[i] - P[q.front()] >= k`?',
        options: [
          'Any future `j > i` can only produce a longer subarray `[q.front(), j)` than `[q.front(), i)`',
          'Because `P[i]` is always 0',
          'Because negative numbers cannot appear after `i`',
          'To keep the queue size <= 2',
        ],
        correctIndex: 0,
        explanation: 'Since we want the *shortest* valid subarray, `q.front()` already achieved its best possible length at `i`.',
      },
    ],
    topicSummary: 'Monotonic queues over prefix sums handle negative numbers to find the shortest subarray with sum >= k in O(n).',
    revisionChecklist: ['Include `P[0] = 0` and use 64-bit integers for prefix sums.'],
  },
];

export const QUEUES_TOPIC: CurriculumTopic = {
  slug: 'queues',
  title: 'Queues & FIFO Buffering',
  description:
    'Master First-In, First-Out (FIFO) queues from ring-buffer and linked implementations to two-stack queues, level-order BFS, multi-source BFS, and monotonic queues.',
  learningObjectives: [
    'Implement O(1) FIFO queues using circular buffers, linked head/tail pointers, and two stacks.',
    'Drive level-order and multi-source BFS using `levelSize` snapshots and enqueue-time visited marking.',
    'Apply monotonic queues over prefix sums for O(n) shortest-subarray queries with negative values.',
  ],
  prerequisites: ['Arrays & Contiguous Memory'],
  estimatedHours: 3,
  lessons: QUEUE_LESSONS,
};
