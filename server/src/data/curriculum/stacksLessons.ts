import type { CurriculumLesson, CurriculumTopic } from './types.js';

const STACK_LESSONS: CurriculumLesson[] = [
  {
    order: 1,
    slug: 'what-is-a-stack',
    title: 'Stack Fundamentals & LIFO Invariant',
    introduction:
      'A stack is a linear data structure that enforces Last-In, First-Out (LIFO) ordering: the most recently pushed element is always the first one popped.',
    learningObjectives: [
      'Define the LIFO invariant and the core stack operations: push, pop, peek/top, and isEmpty.',
      'Recognize real-world stack usage: function call stacks, undo/redo histories, and browser navigation.',
    ],
    prerequisites: ['Arrays & Contiguous Memory'],
    conceptExplanation:
      'Unlike an array where you can read or write any index $i$, a **stack** restricts all insertions and removals to a single end called the **`top`**. Every operation happens at `top`:\n1. `push(x)` places `x` on top of the stack in $O(1)$ time.\n2. `pop()` removes and returns the current `top` element in $O(1)$ time.\n3. `peek()` inspects `top` without removing it in $O(1)$ time.\n\nRestricting access to one end makes temporal nesting and reversal trivial to reason about.',
    internalWorking:
      'An integer `topIndex` (initialized to `-1` when empty) or a `head` pointer tracks the active end. Pushing increments `topIndex` and writes the value; popping reads the value and decrements `topIndex`.',
    mermaidDiagram: `flowchart TD
  P["push(30)"] --> S3["top -> 30"]
  S3 --> S2["20"]
  S2 --> S1["10"]
  S3 -->|"pop() returns 30"| S2`,
    dryRunAlgorithm: 'stack_push_pop',
    levelContent: {
      Beginner: {
        focusTitle: 'A Stack of Plates',
        explanation:
          'Think of a stack of plates in a cafeteria: you place each new plate on top, and when you need a plate, you take the one from the very top—never from the bottom.',
        walkthrough: 'Push 10, push 20, push 30 -> top is 30. Pop -> returns 30, leaving 20 on top.',
        keyTakeaway: 'Last-In, First-Out (LIFO) means the newest item is always served first.',
      },
      Intermediate: {
        focusTitle: 'Underflow, Overflow & O(1) Top Tracking',
        explanation:
          'Every stack implementation must guard against **underflow** (calling `pop` or `peek` on an empty stack) and, for fixed-capacity buffers, **overflow** (pushing past capacity).',
        walkthrough: 'Maintain `top = -1` initially; `isEmpty()` is `top == -1`, and size is `top + 1`.',
        keyTakeaway: 'All core stack operations (`push`, `pop`, `peek`, `isEmpty`) run in O(1) time.',
      },
      Experienced: {
        focusTitle: 'Call-Stack Frames & Iterative DFS Conversion',
        explanation:
          'Program execution itself relies on a hardware/runtime call stack storing return addresses and local frames. Any recursive algorithm can be converted to an iterative one by explicitly managing a stack of frames.',
        walkthrough: 'Simulating recursion with an explicit stack avoids call-stack overflow on deep inputs.',
        keyTakeaway: 'Stacks turn implicit recursion state into explicit, inspectable O(1)-step transitions.',
      },
    },
    codeExamples: {
      C: `#include <stdbool.h>
#define MAX_CAP 1024

typedef struct {
    int data[MAX_CAP];
    int top;
} IntStack;

void initStack(IntStack *s) { s->top = -1; }
bool isEmpty(const IntStack *s) { return s->top == -1; }
bool push(IntStack *s, int val) {
    if (s->top + 1 >= MAX_CAP) return false;
    s->data[++s->top] = val;
    return true;
}
int pop(IntStack *s) { return s->data[s->top--]; }
int peek(const IntStack *s) { return s->data[s->top]; }`,
      'C++': `#include <vector>
#include <stdexcept>

class IntStack {
    std::vector<int> data;
public:
    bool empty() const { return data.empty(); }
    void push(int val) { data.push_back(val); }
    int peek() const {
        if (data.empty()) throw std::out_of_range("empty stack");
        return data.back();
    }
    int pop() {
        int val = peek();
        data.pop_back();
        return val;
    }
};`,
      Java: `import java.util.ArrayDeque;
import java.util.Deque;

public class StackBasics {
    private final Deque<Integer> stack = new ArrayDeque<>();
    public void push(int val) { stack.push(val); }
    public int pop() { return stack.pop(); }
    public int peek() { return stack.peek(); }
    public boolean isEmpty() { return stack.isEmpty(); }
}`,
      'C#': `using System.Collections.Generic;

public class StackBasics {
    private readonly Stack<int> stack = new();
    public void Push(int val) => stack.Push(val);
    public int Pop() => stack.Pop();
    public int Peek() => stack.Peek();
    public bool IsEmpty() => stack.Count == 0;
}`,
      Python: `class IntStack:
    def __init__(self) -> None:
        self._data: list[int] = []

    def push(self, val: int) -> None:
        self._data.append(val)

    def pop(self) -> int:
        return self._data.pop()

    def peek(self) -> int:
        return self._data[-1]

    def is_empty(self) -> bool:
        return len(self._data) == 0`,
    },
    complexity: {
      bestTime: { notation: 'O(1)', reasoning: 'Push, pop, and peek touch only the top element.' },
      averageTime: { notation: 'O(1)', reasoning: 'Amortized O(1) per operation even with dynamic resizing.' },
      worstTime: { notation: 'O(1)', reasoning: 'Fixed-capacity or linked-node push/pop executes in constant steps.' },
      auxiliarySpace: { notation: 'O(1)', reasoning: 'Each operation uses constant extra variables beyond stored items.' },
      totalSpace: { notation: 'O(n)', reasoning: 'Stores n elements currently in the stack.' },
    },
    optimizationTechniques: ['Pre-reserve capacity when maximum stack depth is known to avoid resizing copies.'],
    commonMistakes: [
      'Calling `pop()` or `peek()` without checking `isEmpty()`, causing underflow or exceptions.',
      'Mutating elements in the middle of the stack, which violates the LIFO abstraction.',
    ],
    problemSolvingPatterns: ['LIFO state tracking', 'Explicit recursion simulation'],
    practiceProblems: [
      {
        title: 'Valid Parentheses',
        slug: 'valid-parentheses',
        difficulty: 'Easy',
        url: 'https://leetcode.com/problems/valid-parentheses/',
        relatedConcept: 'Matching most recently opened symbol via LIFO',
        recommendedOrder: 1,
      },
    ],
    assessment: [
      {
        id: 'stk1-q1',
        question: 'If elements 10, 20, 30 are pushed onto an empty stack in that order, which element is returned by the first `pop()`?',
        options: ['10', '20', '30', 'Depends on capacity'],
        correctIndex: 2,
        explanation: 'A stack follows LIFO (Last-In, First-Out), so 30 (the last pushed element) is popped first.',
      },
    ],
    topicSummary: 'Stacks enforce LIFO access at a single `top` end, supporting O(1) push, pop, and peek.',
    revisionChecklist: ['Always check `isEmpty()` before `pop()` or `peek()`.'],
  },
  {
    order: 2,
    slug: 'array-vs-linked-stack',
    title: 'Array-Backed vs Linked-List Stack',
    introduction:
      'A stack can be implemented over a contiguous dynamic array or a singly linked list—both achieve O(1) operations with different memory and cache tradeoffs.',
    learningObjectives: [
      'Compare contiguous dynamic-array stacks against singly-linked-node stacks.',
      'Analyze amortized O(1) resizing vs strict O(1) worst-case per-push pointer allocation.',
    ],
    prerequisites: ['Stack Fundamentals & LIFO Invariant'],
    conceptExplanation:
      'Both arrays and singly linked lists support $O(1)$ stack operations:\n- **Array-backed stack**: stores elements contiguously and uses the **back** of the array as `top`. Exceptional CPU cache locality and zero per-element pointer overhead, with occasional $O(n)$ resize spikes (amortized $O(1)$).\n- **Linked-list stack**: uses the **head** of a singly linked list as `top`. `push` prepends a node and `pop` unlinks `head` in strict worst-case $O(1)$ time, at the cost of a `next` pointer per element.',
    internalWorking:
      'In a linked-list stack, `newNode.next = head; head = newNode;` pushes in O(1), and `val = head.val; head = head.next;` pops in O(1) without needing a `tail` pointer.',
    mermaidDiagram: `flowchart LR
  subgraph ArrayStack
    A0["10"] --- A1["20"] --- A2["30 (top)"]
  end
  subgraph LinkedStack
    H["top -> 30"] --> N2["20"] --> N1["10"] --> NL["null"]
  end`,
    dryRunAlgorithm: 'stack_push_pop',
    levelContent: {
      Beginner: {
        focusTitle: 'Two Ways to Build the Same Stack',
        explanation:
          'Whether you store items in a growable array or chain nodes together with `next` pointers, users see the exact same `push`, `pop`, and `peek` behavior.',
        walkthrough: 'Push at the end of an array, or push at the `head` of a linked list.',
        keyTakeaway: 'Use the back of an array (not index 0!) so push/pop stay O(1).',
      },
      Intermediate: {
        focusTitle: 'Amortized vs Strict Worst-Case O(1)',
        explanation:
          'A dynamic array doubles capacity on overflow, making a single push O(n) rarely but O(1) amortized. A linked stack never resizes, giving strict O(1) worst-case push at the cost of heap allocation per node.',
        walkthrough: 'Trace pushing 5 items into a capacity-4 array vs prepending 5 nodes to `head`.',
        keyTakeaway: 'Array-backed stacks win on cache locality; linked stacks avoid resize pauses.',
      },
      Experienced: {
        focusTitle: 'Cache Locality, Memory Overhead & Lock-Free Stacks',
        explanation:
          'Contiguous array stacks pack values densely in L1/L2 cache lines, whereas linked stacks suffer pointer chasing and allocator overhead. However, singly linked stacks are the basis for lock-free Treiber stacks using atomic CAS on `head`.',
        walkthrough: 'Compare bytes per element: `sizeof(T)` in a contiguous buffer vs `sizeof(T) + sizeof(ptr) + allocator header` in a linked node.',
        keyTakeaway: 'Default to contiguous dynamic-array stacks unless strict per-op latency or lock-free CAS is required.',
      },
    },
    codeExamples: {
      C: `#include <stdlib.h>

typedef struct Node {
    int val;
    struct Node *next;
} Node;

void pushNode(Node **top, int val) {
    Node *node = (Node *)malloc(sizeof(Node));
    node->val = val;
    node->next = *top;
    *top = node;
}

int popNode(Node **top) {
    Node *victim = *top;
    int val = victim->val;
    *top = victim->next;
    free(victim);
    return val;
}`,
      'C++': `struct Node {
    int val;
    Node *next;
    Node(int v, Node *n) : val(v), next(n) {}
};

class LinkedStack {
    Node *top = nullptr;
public:
    void push(int val) { top = new Node(val, top); }
    int pop() {
        Node *victim = top;
        int val = victim->val;
        top = top->next;
        delete victim;
        return val;
    }
    bool empty() const { return top == nullptr; }
};`,
      Java: `public class LinkedStack {
    private static class Node {
        int val;
        Node next;
        Node(int v, Node n) { val = v; next = n; }
    }
    private Node top;
    public void push(int val) { top = new Node(val, top); }
    public int pop() {
        int val = top.val;
        top = top.next;
        return val;
    }
    public boolean isEmpty() { return top == null; }
}`,
      'C#': `public class LinkedStack {
    private class Node(int val, Node? next) {
        public int Val = val;
        public Node? Next = next;
    }
    private Node? top;
    public void Push(int val) => top = new Node(val, top);
    public int Pop() {
        int val = top!.Val;
        top = top.Next;
        return val;
    }
    public bool IsEmpty() => top == null;
}`,
      Python: `class Node:
    def __init__(self, val: int, next_node=None) -> None:
        self.val = val
        self.next = next_node

class LinkedStack:
    def __init__(self) -> None:
        self.top = None

    def push(self, val: int) -> None:
        self.top = Node(val, self.top)

    def pop(self) -> int:
        val = self.top.val
        self.top = self.top.next
        return val`,
    },
    complexity: {
      bestTime: { notation: 'O(1)', reasoning: 'Both array-back and linked-head push/pop execute in constant time.' },
      averageTime: { notation: 'O(1)', reasoning: 'Doubling strategy amortizes array resizing to O(1) per push.' },
      worstTime: { notation: 'O(n)', reasoning: 'Dynamic array resize copies n elements; linked stack stays O(1).' },
      auxiliarySpace: { notation: 'O(1)', reasoning: 'Single push/pop uses constant working variables.' },
      totalSpace: { notation: 'O(n)', reasoning: 'Stores n elements (plus O(n) next pointers if linked).' },
    },
    optimizationTechniques: ['Use the array back (not index 0) as `top` to avoid O(n) element shifting on every push/pop.'],
    commonMistakes: [
      'Using index 0 of a dynamic array as the stack top, turning every push/pop into O(n) shifts.',
      'Forgetting to free/unlink the popped node in a linked stack.',
    ],
    problemSolvingPatterns: ['Contiguous vs pointer-linked stack representation'],
    practiceProblems: [
      {
        title: 'Implement Stack using Queues',
        slug: 'implement-stack-using-queues',
        difficulty: 'Easy',
        url: 'https://leetcode.com/problems/implement-stack-using-queues/',
        relatedConcept: 'Simulating LIFO semantics over another underlying structure',
        recommendedOrder: 1,
      },
    ],
    assessment: [
      {
        id: 'stk2-q1',
        question: 'Which end of a singly linked list should serve as the `top` of a stack so both `push` and `pop` run in O(1) without a tail pointer?',
        options: ['The head node', 'The tail node', 'The middle node', 'Either end gives O(1) without tail'],
        correctIndex: 0,
        explanation: 'Prepending and unlinking at `head` requires only `head` and runs in O(1) time.',
      },
    ],
    topicSummary: 'Array-backed stacks optimize cache locality; linked stacks guarantee strict O(1) worst-case push/pop.',
    revisionChecklist: ['Always map `top` to the back of an array or the `head` of a singly linked list.'],
  },
  {
    order: 3,
    slug: 'bracket-matching-and-parsing',
    title: 'Parenthesis Matching & Expression Evaluation',
    introduction:
      'Stacks naturally match nested delimiters and evaluate postfix (Reverse Polish Notation) expressions in a single linear pass.',
    learningObjectives: [
      'Validate balanced brackets (`()`, `[]`, `{}`) by matching each closing bracket against `stack.peek()`.',
      'Evaluate Reverse Polish Notation (RPN) by pushing operands and applying operators to the top two values.',
    ],
    prerequisites: ['Stack Fundamentals & LIFO Invariant'],
    conceptExplanation:
      'Nested structures obey a strict rule: the **most recently opened** unclosed bracket must be the **first one closed**—that is literally LIFO!\n\n- On an opening bracket `(`, `[`, `{`: push it (or its expected closing partner) onto the stack.\n- On a closing bracket `)`, `]`, `}`: if the stack is empty or the top does not match, return `false` immediately.\n- At the end of the string, the string is valid **if and only if** the stack is empty.',
    internalWorking:
      'For RPN evaluation (`["2","1","+","3","*"]`), push numbers onto the stack; when an operator appears, pop `right` first, then `left`, compute `left op right`, and push the result back.',
    mermaidDiagram: `flowchart LR
  I["Input: ( [ ] )"] --> S1["push ( -> [ '(' ]"]
  S1 --> S2["push [ -> [ '(', '[' ]"]
  S2 --> S3["see ] matches [ -> pop -> [ '(' ]"]
  S3 --> S4["see ) matches ( -> pop -> [ ] (valid)"]`,
    dryRunAlgorithm: 'stack_valid_parens',
    levelContent: {
      Beginner: {
        focusTitle: 'Match the Most Recent Opener',
        explanation:
          'Whenever you see an opening bracket, put it on the stack. When you see a closing bracket, it must match whatever is sitting on top of the stack.',
        walkthrough: 'Trace `([)]`: push `(`, push `[`. Next is `)`, but top is `[` -> mismatch, invalid!',
        keyTakeaway: 'At the end of the string, a leftover opener in the stack means the brackets are invalid.',
      },
      Intermediate: {
        focusTitle: 'Expected-Closer Trick & Operand Order in RPN',
        explanation:
          'A clean trick for bracket matching is pushing the *expected closing bracket* (`)` when seeing `(`) so closing checks simplify to `stack.pop() == ch`. In RPN, remember `pop()` returns the *right* operand first—critical for `-` and `/`.',
        walkthrough: 'For `["4","13","5","/","+"]`: `13 / 5 = 2` (not `5 / 13`), then `4 + 2 = 6`.',
        keyTakeaway: 'In non-commutative operators (`-`, `/`), pop `b` then `a` and compute `a op b`.',
      },
      Experienced: {
        focusTitle: 'Shunting-Yard & AST-Free Parsing',
        explanation:
          'Dijkstra’s Shunting-Yard algorithm uses an operator stack with precedence and associativity rules to convert infix expressions to RPN in O(n) time, enabling single-pass evaluation without building an explicit syntax tree.',
        walkthrough: 'Track operator precedence and unary minus edge cases cleanly with explicit state.',
        keyTakeaway: 'Operator + operand stacks generalize bracket matching to full expression parsers.',
      },
    },
    codeExamples: {
      C: `#include <stdbool.h>
#include <string.h>

bool isValidParens(const char *s) {
    int n = (int)strlen(s);
    char stack[10000];
    int top = -1;
    for (int i = 0; i < n; i++) {
        char c = s[i];
        if (c == '(') stack[++top] = ')';
        else if (c == '[') stack[++top] = ']';
        else if (c == '{') stack[++top] = '}';
        else {
            if (top < 0 || stack[top--] != c) return false;
        }
    }
    return top == -1;
}`,
      'C++': `#include <stack>
#include <string>

bool isValidParens(const std::string& s) {
    std::stack<char> st;
    for (char c : s) {
        if (c == '(') st.push(')');
        else if (c == '[') st.push(']');
        else if (c == '{') st.push('}');
        else {
            if (st.empty() || st.top() != c) return false;
            st.pop();
        }
    }
    return st.empty();
}`,
      Java: `import java.util.ArrayDeque;
import java.util.Deque;

public class BracketMatcher {
    public static boolean isValid(String s) {
        Deque<Character> st = new ArrayDeque<>();
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c == '(') st.push(')');
            else if (c == '[') st.push(']');
            else if (c == '{') st.push('}');
            else if (st.isEmpty() || st.pop() != c) return false;
        }
        return st.isEmpty();
    }
}`,
      'C#': `using System.Collections.Generic;

public static class BracketMatcher {
    public static bool IsValid(string s) {
        var st = new Stack<char>();
        foreach (char c in s) {
            if (c == '(') st.Push(')');
            else if (c == '[') st.Push(']');
            else if (c == '{') st.Push('}');
            else if (st.Count == 0 || st.Pop() != c) return false;
        }
        return st.Count == 0;
    }
}`,
      Python: `def is_valid_parens(s: str) -> bool:
    pairs = {"(": ")", "[": "]", "{": "}"}
    stack: list[str] = []
    for ch in s:
        if ch in pairs:
            stack.append(pairs[ch])
        elif not stack or stack.pop() != ch:
            return False
    return not stack`,
    },
    complexity: {
      bestTime: { notation: 'O(1)', reasoning: 'An immediate closing bracket at index 0 returns false immediately.' },
      averageTime: { notation: 'O(n)', reasoning: 'Each character is pushed and popped at most once.' },
      worstTime: { notation: 'O(n)', reasoning: 'Valid nested string processes all n characters in one pass.' },
      auxiliarySpace: { notation: 'O(n)', reasoning: 'Worst case stores n/2 or n opening brackets on the stack.' },
      totalSpace: { notation: 'O(n)', reasoning: 'Input string plus stack space.' },
    },
    optimizationTechniques: ['Early-return `false` if string length `n` is odd when only bracket pairs are allowed.'],
    commonMistakes: [
      'Returning `true` at the end of the loop without checking `stack.isEmpty()` (fails on `"((("`).',
      'Reversing operand order (`b - a` instead of `a - b`) when popping two operands in RPN.',
    ],
    problemSolvingPatterns: ['Delimiter matching', 'Postfix expression evaluation'],
    practiceProblems: [
      {
        title: 'Evaluate Reverse Polish Notation',
        slug: 'evaluate-reverse-polish-notation',
        difficulty: 'Medium',
        url: 'https://leetcode.com/problems/evaluate-reverse-polish-notation/',
        relatedConcept: 'Operand stack evaluation of postfix expressions',
        recommendedOrder: 1,
      },
    ],
    assessment: [
      {
        id: 'stk3-q1',
        question: 'In Reverse Polish Notation evaluation, when encountering `-` and popping `x` then `y` from the stack, what value should be pushed back?',
        options: ['x - y', 'y - x', 'x + y', '-x'],
        correctIndex: 1,
        explanation: 'The first popped item `x` is the right-hand operand and the second popped item `y` is the left-hand operand, so the expression is `y - x`.',
      },
    ],
    topicSummary: 'Stacks validate nested delimiters and evaluate postfix expressions in O(n) time.',
    revisionChecklist: ['Verify `isEmpty()` both before popping on a closing symbol and after the loop finishes.'],
  },
  {
    order: 4,
    slug: 'min-stack-and-auxiliary-state',
    title: 'Min Stack & O(1) Auxiliary State',
    introduction:
      'Augmenting each stack state with a running aggregate lets you query `getMin()` (or `getMax()`) in O(1) time alongside standard push and pop.',
    learningObjectives: [
      'Design a stack supporting `push`, `pop`, `top`, and `getMin` all in O(1) time.',
      'Compare paired `(val, currentMin)` stacks against compressed auxiliary min-stacks.',
    ],
    prerequisites: ['Stack Fundamentals & LIFO Invariant'],
    conceptExplanation:
      'If you only store a single `minVal` variable, popping the current minimum leaves you with no $O(1)$ way to know the *previous* minimum. Because a stack only removes from the top, the minimum of any prefix `[0..i]` depends only on that prefix!\n\nStoring `(val, minSoFar)`—where `minSoFar = min(val, top.minSoFar)`—guarantees that popping automatically restores the exact minimum of the remaining elements in $O(1)$ time.',
    internalWorking:
      'Alternatively, keep a second `minStack` and push `val` onto `minStack` only when `minStack.isEmpty() || val <= minStack.peek()`. On `pop()`, pop `minStack` if `popped == minStack.peek()`.',
    mermaidDiagram: `flowchart TD
  A["push(5) -> (val:5, min:5)"] --> B["push(2) -> (val:2, min:2)"]
  B --> C["push(4) -> (val:4, min:2)"]
  C -->|"pop() removes (4,2)"| B`,
    dryRunAlgorithm: 'stack_push_pop',
    levelContent: {
      Beginner: {
        focusTitle: 'Remembering the Best Minimum So Far',
        explanation:
          'Each item on the stack carries a sticky note saying: "When I was on top, the smallest number in the stack was X." When you pop the top item, the item underneath already has its own sticky note!',
        walkthrough: 'Push 5 (min 5), push 2 (min 2), push 4 (min 2). Pop 4 -> top is (2, min 2). Pop 2 -> top is (5, min 5).',
        keyTakeaway: 'Pairing each value with its prefix minimum makes `getMin()` instant O(1).',
      },
      Intermediate: {
        focusTitle: 'Strict `<=` Rule in Auxiliary Min-Stacks',
        explanation:
          'When using a separate `minStack` to save space on non-minimum pushes, you MUST push duplicates (`val <= minStack.peek()`). If you use `<` instead of `<=`, popping one copy of a duplicate minimum would prematurely remove the minimum.',
        walkthrough: 'Push 2, push 2: `minStack` has `[2, 2]`. Pop one 2 -> `minStack` still has `[2]`.',
        keyTakeaway: 'Always use `<=` (not `<`) when pushing to a compressed auxiliary min-stack.',
      },
      Experienced: {
        focusTitle: 'O(1) Extra Space Difference-Encoding',
        explanation:
          'For numeric types without overflow (e.g., 64-bit `long` for 32-bit `int` inputs), you can encode `2 * val - minVal` when `val < minVal` to achieve O(1) auxiliary space beyond the single value stack.',
        walkthrough: 'If `top < minVal`, the actual value is `minVal` and the previous min is `2 * minVal - top`.',
        keyTakeaway: 'Prefix-state augmentation generalizes to MaxStack, GCD-stack, and two-stack queue aggregates.',
      },
    },
    codeExamples: {
      C: `#define MAX_N 10000
typedef struct {
    int vals[MAX_N];
    int mins[MAX_N];
    int top;
} MinStack;

void minStackInit(MinStack *s) { s->top = -1; }
void minStackPush(MinStack *s, int val) {
    int m = (s->top == -1 || val < s->mins[s->top]) ? val : s->mins[s->top];
    s->top++;
    s->vals[s->top] = val;
    s->mins[s->top] = m;
}
void minStackPop(MinStack *s) { s->top--; }
int minStackTop(const MinStack *s) { return s->vals[s->top]; }
int minStackGetMin(const MinStack *s) { return s->mins[s->top]; }`,
      'C++': `#include <algorithm>
#include <stack>

class MinStack {
    std::stack<std::pair<int, int>> st;
public:
    void push(int val) {
        int m = st.empty() ? val : std::min(val, st.top().second);
        st.push({val, m});
    }
    void pop() { st.pop(); }
    int top() const { return st.top().first; }
    int getMin() const { return st.top().second; }
};`,
      Java: `import java.util.ArrayDeque;
import java.util.Deque;

public class MinStack {
    private final Deque<int[]> st = new ArrayDeque<>();
    public void push(int val) {
        int m = st.isEmpty() ? val : Math.min(val, st.peek()[1]);
        st.push(new int[]{val, m});
    }
    public void pop() { st.pop(); }
    public int top() { return st.peek()[0]; }
    public int getMin() { return st.peek()[1]; }
}`,
      'C#': `using System;
using System.Collections.Generic;

public class MinStack {
    private readonly Stack<(int val, int min)> st = new();
    public void Push(int val) {
        int m = st.Count == 0 ? val : Math.Min(val, st.Peek().min);
        st.Push((val, m));
    }
    public void Pop() => st.Pop();
    public int Top() => st.Peek().val;
    public int GetMin() => st.Peek().min;
}`,
      Python: `class MinStack:
    def __init__(self) -> None:
        self._st: list[tuple[int, int]] = []

    def push(self, val: int) -> None:
        cur_min = val if not self._st else min(val, self._st[-1][1])
        self._st.append((val, cur_min))

    def pop(self) -> None:
        self._st.pop()

    def top(self) -> int:
        return self._st[-1][0]

    def get_min(self) -> int:
        return self._st[-1][1]`,
    },
    complexity: {
      bestTime: { notation: 'O(1)', reasoning: 'Every operation reads or updates only the top pair.' },
      averageTime: { notation: 'O(1)', reasoning: 'Constant-time push, pop, top, and getMin.' },
      worstTime: { notation: 'O(1)', reasoning: 'No scanning of stack elements is ever needed.' },
      auxiliarySpace: { notation: 'O(n)', reasoning: 'Stores one running minimum per stack entry.' },
      totalSpace: { notation: 'O(n)', reasoning: 'Proportional to the number of active elements.' },
    },
    optimizationTechniques: ['Use a compressed auxiliary `minStack` pushing only when `val <= minStack.peek()` to reduce memory on increasing sequences.'],
    commonMistakes: [
      'Using `<` instead of `<=` in a compressed `minStack`, breaking duplicate minimum values.',
      'Recomputing the minimum by scanning the stack on `pop()`, degrading `pop()` to O(n).',
    ],
    problemSolvingPatterns: ['Prefix-state stack augmentation'],
    practiceProblems: [
      {
        title: 'Min Stack',
        slug: 'min-stack',
        difficulty: 'Medium',
        url: 'https://leetcode.com/problems/min-stack/',
        relatedConcept: 'O(1) running minimum per stack frame',
        recommendedOrder: 1,
      },
    ],
    assessment: [
      {
        id: 'stk4-q1',
        question: 'Why must a compressed auxiliary `minStack` push `val` when `val <= minStack.peek()` rather than strictly `val < minStack.peek()`?',
        options: [
          'To preserve duplicate minimums so popping one copy does not erase the active minimum',
          'To keep the stack sorted in ascending order',
          'To reduce time complexity from O(log n) to O(1)',
          'Because `pop()` removes two elements at once',
        ],
        correctIndex: 0,
        explanation: 'If two equal minimums are pushed and only one is stored in `minStack`, popping the first copy would wrongly pop the minimum.',
      },
    ],
    topicSummary: 'Attaching prefix aggregates (or a `<=` auxiliary stack) supports O(1) `getMin()` without rescanning.',
    revisionChecklist: ['Ensure `getMin()` remains O(1) across arbitrary interleaved `push` and `pop` calls.'],
  },
  {
    order: 5,
    slug: 'monotonic-stack-pattern',
    title: 'Monotonic Stack & Next Greater Element',
    introduction:
      'A monotonic stack maintains elements in strictly increasing or decreasing order, solving Next Greater / Next Smaller Element problems in amortized O(n) time.',
    learningObjectives: [
      'Identify when a nested O(n^2) "find next greater/smaller" loop collapses to O(n) via a monotonic stack.',
      'Store indices (rather than values) on the stack to compute distances and span widths.',
    ],
    prerequisites: ['Stack Fundamentals & LIFO Invariant'],
    conceptExplanation:
      'Suppose for each element `nums[i]` you want the first element to its right that is strictly greater. A brute-force nested loop takes $O(n^2)$.\n\nInstead, maintain a **monotonically decreasing stack of indices**:\n- Before pushing index `i`, while the stack is non-empty and `nums[i] > nums[stack.peek()]`, index `i` is the **Next Greater Element** for `stack.peek()`!\n- Pop `idx = stack.pop()`, record `ans[idx] = i - idx` (or `nums[i]`), and repeat.\n- Push `i` onto the stack.\n\nBecause every index is pushed **at most once** and popped **at most once**, the total work across all $n$ elements is $O(n)$!',
    internalWorking:
      'Elements remaining on the stack at the end of the array never saw a greater element to their right, so their default answer (e.g., `0` or `-1`) remains.',
    mermaidDiagram: `flowchart LR
  I["nums[i] > nums[top]"] -->|"Yes: pop top & resolve"| R["ans[top] = i - top"]
  R --> I
  I -->|"No: invariant restored"| P["push(i)"]`,
    dryRunAlgorithm: 'stack_monotonic_nge',
    levelContent: {
      Beginner: {
        focusTitle: 'Waiting Line for a Warmer Day',
        explanation:
          'Imagine days waiting in a line for a warmer temperature. Whenever a warmer day arrives, every cooler day waiting at the front of the stack gets its answer and leaves!',
        walkthrough: 'Trace `[73, 74, 75, 71, 69, 72]`: `74` resolves `73` (wait 1 day); `72` resolves `69` and `71`.',
        keyTakeaway: 'Each element enters and leaves the stack at most once, so the total time is O(n).',
      },
      Intermediate: {
        focusTitle: 'Storing Indices & Choosing Increasing vs Decreasing',
        explanation:
          'Always push **indices** onto the stack, not values—from an index `idx` you can look up both the value `nums[idx]` and compute distance `i - idx`. Use a decreasing stack for Next Greater, and an increasing stack for Next Smaller.',
        walkthrough: 'Check `while (!st.isEmpty() && temps[i] > temps[st.peek()])` for strictly warmer days.',
        keyTakeaway: 'Push indices so both values and distances (`i - idx`) are available on pop.',
      },
      Experienced: {
        focusTitle: 'Amortized O(n) Potential Argument & Circular Arrays',
        explanation:
          'Even though the inner `while` loop can pop $O(n)$ items in a single step, the total number of pops over the entire run is bounded by the $n$ pushes—giving $O(n)$ amortized time. For circular arrays, iterate `i` from `0` to `2n - 1` using `i % n`, pushing only when `i < n`.',
        walkthrough: 'Analyze why `<=` vs `<` changes whether equal elements pop earlier entries.',
        keyTakeaway: 'Monotonic stacks compute nearest left/right bounds in O(n) for range and histogram problems.',
      },
    },
    codeExamples: {
      C: `#include <stdlib.h>

int* dailyTemperatures(const int* temps, int n) {
    int* ans = (int*)calloc((size_t)n, sizeof(int));
    int* st = (int*)malloc((size_t)n * sizeof(int));
    int top = -1;
    for (int i = 0; i < n; i++) {
        while (top >= 0 && temps[i] > temps[st[top]]) {
            int prev = st[top--];
            ans[prev] = i - prev;
        }
        st[++top] = i;
    }
    free(st);
    return ans;
}`,
      'C++': `#include <stack>
#include <vector>

std::vector<int> dailyTemperatures(const std::vector<int>& temps) {
    int n = static_cast<int>(temps.size());
    std::vector<int> ans(n, 0);
    std::stack<int> st;
    for (int i = 0; i < n; i++) {
        while (!st.empty() && temps[i] > temps[st.top()]) {
            int prev = st.top();
            st.pop();
            ans[prev] = i - prev;
        }
        st.push(i);
    }
    return ans;
}`,
      Java: `import java.util.ArrayDeque;
import java.util.Deque;

public class MonotonicStack {
    public static int[] dailyTemperatures(int[] temps) {
        int[] ans = new int[temps.length];
        Deque<Integer> st = new ArrayDeque<>();
        for (int i = 0; i < temps.length; i++) {
            while (!st.isEmpty() && temps[i] > temps[st.peek()]) {
                int prev = st.pop();
                ans[prev] = i - prev;
            }
            st.push(i);
        }
        return ans;
    }
}`,
      'C#': `using System.Collections.Generic;

public static class MonotonicStack {
    public static int[] DailyTemperatures(int[] temps) {
        int[] ans = new int[temps.Length];
        var st = new Stack<int>();
        for (int i = 0; i < temps.Length; i++) {
            while (st.Count > 0 && temps[i] > temps[st.Peek()]) {
                int prev = st.Pop();
                ans[prev] = i - prev;
            }
            st.Push(i);
        }
        return ans;
    }
}`,
      Python: `def daily_temperatures(temps: list[int]) -> list[int]:
    ans = [0] * len(temps)
    stack: list[int] = []
    for i, t in enumerate(temps):
        while stack and t > temps[stack[-1]]:
            prev = stack.pop()
            ans[prev] = i - prev
        stack.append(i)
    return ans`,
    },
    complexity: {
      bestTime: { notation: 'O(n)', reasoning: 'Decreasing input pushes each index once with zero pops.' },
      averageTime: { notation: 'O(n)', reasoning: 'Each index is pushed once and popped at most once.' },
      worstTime: { notation: 'O(n)', reasoning: 'Total inner-loop pops across the whole array cannot exceed n.' },
      auxiliarySpace: { notation: 'O(n)', reasoning: 'Stack holds at most n indices in the worst case.' },
      totalSpace: { notation: 'O(n)', reasoning: 'Output array plus monotonic stack.' },
    },
    optimizationTechniques: ['Push indices instead of values so both `temps[idx]` and distance `i - idx` are O(1) to compute.'],
    commonMistakes: [
      'Pushing values instead of indices when the problem asks for distances or widths.',
      'Confusing `<` vs `<=` when duplicates should or should not pop previous elements.',
    ],
    problemSolvingPatterns: ['Monotonically decreasing/increasing stack'],
    practiceProblems: [
      {
        title: 'Daily Temperatures',
        slug: 'daily-temperatures',
        difficulty: 'Medium',
        url: 'https://leetcode.com/problems/daily-temperatures/',
        relatedConcept: 'Monotonic decreasing stack storing indices',
        recommendedOrder: 1,
      },
    ],
    assessment: [
      {
        id: 'stk5-q1',
        question: 'Why is the time complexity of a monotonic stack algorithm O(n) despite having a `while` loop inside a `for` loop?',
        options: [
          'Each element is pushed once and popped at most once, so total pops across all iterations <= n',
          'The inner while loop runs at most log n times per iteration',
          'The array is sorted before pushing',
          'It skips half the elements',
        ],
        correctIndex: 0,
        explanation: 'Amortized analysis counts total operations: n pushes + at most n pops = O(n).',
      },
    ],
    topicSummary: 'Monotonic stacks resolve nearest greater/smaller bounds in O(n) amortized time by popping violated invariants.',
    revisionChecklist: ['Store indices on the stack; verify strict (`>`) vs non-strict (`>=`) comparison.'],
  },
  {
    order: 6,
    slug: 'largest-rectangle-and-hard-stack',
    title: 'Histogram Bounds & Hard Stack Patterns',
    introduction:
      'A monotonically increasing stack finds both the previous smaller and next smaller boundary for every bar in a single O(n) pass, unlocking Largest Rectangle in Histogram.',
    learningObjectives: [
      'Compute the maximal rectangle width for each bar `h` using its previous-smaller and next-smaller indices.',
      'Use a trailing sentinel `0` height to flush all remaining bars cleanly at the end of the pass.',
    ],
    prerequisites: ['Monotonic Stack & Next Greater Element'],
    conceptExplanation:
      'For any bar at index `mid` with height `h = heights[mid]`, the widest rectangle of height `h` extends left until the first bar strictly shorter than `h` (`leftIdx`) and right until the first bar strictly shorter than `h` (`rightIdx`).\n\nUsing a **monotonically increasing stack** of indices:\n- When `currHeight < heights[stack.peek()]`, `i` is the **right** boundary (`rightIdx = i`) for `mid = stack.pop()`.\n- The new `stack.peek()` (or `-1` if empty) is its **left** boundary (`leftIdx`)!\n- Width = `rightIdx - leftIdx - 1`, Area = `heights[mid] * width`.',
    internalWorking:
      'Appending a virtual height `0` at `i == n` forces every remaining bar in the stack to pop and compute its area without duplicating cleanup code.',
    mermaidDiagram: `flowchart LR
  B["Bar h popped at right = i"] --> L["left = stack.peek() or -1"]
  L --> W["width = i - left - 1"]
  W --> A["best = max(best, h * width)"]`,
    dryRunAlgorithm: 'stack_monotonic_nge',
    levelContent: {
      Beginner: {
        focusTitle: 'How Wide Can Each Bar Stretch?',
        explanation:
          'Pick a bar in a histogram and stretch it left and right until you hit a shorter bar. A stack lets us find both stopping points in one pass.',
        walkthrough: 'For `[2, 1, 5, 6, 2, 3]`, bar `5` stretches across `[5, 6]` (width 2, area 10).',
        keyTakeaway: 'Whenever a shorter bar arrives, taller bars on the stack cannot stretch any further right.',
      },
      Intermediate: {
        focusTitle: 'Both Boundaries from One Pop',
        explanation:
          'Because the stack is monotonically increasing, the item directly underneath `mid` is guaranteed to be the nearest smaller bar to the left, while the incoming bar `i` is the nearest smaller bar to the right.',
        walkthrough: 'Use `left = st.isEmpty() ? -1 : st.peek()` so `width = i - left - 1` works even when `mid` stretches all the way to index 0.',
        keyTakeaway: 'A single pop reveals both `left` and `right` bounds simultaneously.',
      },
      Experienced: {
        focusTitle: 'Sentinel Flush & 2D Maximal Rectangle Reduction',
        explanation:
          'Using a virtual `0` at `i = n` eliminates a separate post-loop cleanup block. Maximal Rectangle in a binary matrix reduces directly to running this O(cols) histogram solver row-by-row in O(rows * cols) total time.',
        walkthrough: 'Accumulate column heights `h[c] = cell == 1 ? h[c] + 1 : 0` per row and invoke `largestRectangleArea(h)`.',
        keyTakeaway: 'Monotonic-stack histogram solving is a reusable O(n) building block for 2D matrix problems.',
      },
    },
    codeExamples: {
      C: `#include <stdlib.h>

int largestRectangleArea(const int* heights, int n) {
    int* st = (int*)malloc((size_t)(n + 1) * sizeof(int));
    int top = -1, best = 0;
    for (int i = 0; i <= n; i++) {
        int cur = (i == n) ? 0 : heights[i];
        while (top >= 0 && cur < heights[st[top]]) {
            int h = heights[st[top--]];
            int left = (top >= 0) ? st[top] : -1;
            int area = h * (i - left - 1);
            if (area > best) best = area;
        }
        st[++top] = i;
    }
    free(st);
    return best;
}`,
      'C++': `#include <algorithm>
#include <stack>
#include <vector>

int largestRectangleArea(const std::vector<int>& heights) {
    int n = static_cast<int>(heights.size());
    std::stack<int> st;
    int best = 0;
    for (int i = 0; i <= n; i++) {
        int cur = (i == n) ? 0 : heights[i];
        while (!st.empty() && cur < heights[st.top()]) {
            int h = heights[st.top()];
            st.pop();
            int left = st.empty() ? -1 : st.top();
            best = std::max(best, h * (i - left - 1));
        }
        st.push(i);
    }
    return best;
}`,
      Java: `import java.util.ArrayDeque;
import java.util.Deque;

public class HistogramStack {
    public static int largestRectangleArea(int[] heights) {
        int n = heights.length, best = 0;
        Deque<Integer> st = new ArrayDeque<>();
        for (int i = 0; i <= n; i++) {
            int cur = (i == n) ? 0 : heights[i];
            while (!st.isEmpty() && cur < heights[st.peek()]) {
                int h = heights[st.pop()];
                int left = st.isEmpty() ? -1 : st.peek();
                best = Math.max(best, h * (i - left - 1));
            }
            st.push(i);
        }
        return best;
    }
}`,
      'C#': `using System;
using System.Collections.Generic;

public static class HistogramStack {
    public static int LargestRectangleArea(int[] heights) {
        int n = heights.Length, best = 0;
        var st = new Stack<int>();
        for (int i = 0; i <= n; i++) {
            int cur = (i == n) ? 0 : heights[i];
            while (st.Count > 0 && cur < heights[st.Peek()]) {
                int h = heights[st.Pop()];
                int left = st.Count == 0 ? -1 : st.Peek();
                best = Math.Max(best, h * (i - left - 1));
            }
            st.Push(i);
        }
        return best;
    }
}`,
      Python: `def largest_rectangle_area(heights: list[int]) -> int:
    stack: list[int] = []
    best = 0
    n = len(heights)
    for i in range(n + 1):
        cur = 0 if i == n else heights[i]
        while stack and cur < heights[stack[-1]]:
            h = heights[stack.pop()]
            left = stack[-1] if stack else -1
            best = max(best, h * (i - left - 1))
        stack.append(i)
    return best`,
    },
    complexity: {
      bestTime: { notation: 'O(n)', reasoning: 'Non-decreasing bars push n times and flush once at i = n.' },
      averageTime: { notation: 'O(n)', reasoning: 'Each bar index is pushed once and popped once.' },
      worstTime: { notation: 'O(n)', reasoning: 'Strict O(n) total stack operations across the entire histogram.' },
      auxiliarySpace: { notation: 'O(n)', reasoning: 'Monotonic stack stores at most n + 1 indices.' },
      totalSpace: { notation: 'O(n)', reasoning: 'Input heights plus stack space.' },
    },
    optimizationTechniques: ['Treat `i == n` as a virtual `0`-height sentinel bar to flush remaining stack bars in one loop.'],
    commonMistakes: [
      'Using `left = 0` instead of `left = -1` when the stack becomes empty after popping, undercounting width by 1.',
      'Forgetting to flush remaining bars after index `n - 1`.',
    ],
    problemSolvingPatterns: ['Monotonic increasing stack with sentinel flush'],
    practiceProblems: [
      {
        title: 'Largest Rectangle in Histogram',
        slug: 'largest-rectangle-in-histogram',
        difficulty: 'Hard',
        url: 'https://leetcode.com/problems/largest-rectangle-in-histogram/',
        relatedConcept: 'Finding previous & next smaller bar bounds in one O(n) pass',
        recommendedOrder: 1,
      },
    ],
    assessment: [
      {
        id: 'stk6-q1',
        question: 'In the monotonic increasing stack solution for Largest Rectangle in Histogram, what should `left` be when the stack is empty after popping `mid`?',
        options: ['-1', '0', 'mid', 'n'],
        correctIndex: 0,
        explanation: 'Setting `left = -1` makes `width = i - (-1) - 1 = i`, meaning the bar extends all the way to index 0.',
      },
    ],
    topicSummary: 'A monotonically increasing stack with a trailing zero sentinel solves Largest Rectangle in Histogram in O(n).',
    revisionChecklist: ['Use `left = stack.empty() ? -1 : stack.peek()` and `width = i - left - 1`.'],
  },
];

export const STACKS_TOPIC: CurriculumTopic = {
  slug: 'stacks',
  title: 'Stacks & LIFO Mechanics',
  description:
    'Master Last-In, First-Out (LIFO) stacks from array/linked representations and bracket matching to Min Stack and O(n) monotonic stack patterns.',
  learningObjectives: [
    'Implement O(1) push, pop, and peek using both dynamic arrays and singly linked lists.',
    'Solve delimiter matching, RPN evaluation, and O(1) Min Stack design.',
    'Apply monotonic stacks to Next Greater Element and Largest Rectangle in Histogram in O(n) time.',
  ],
  prerequisites: ['Arrays & Contiguous Memory'],
  estimatedHours: 4,
  lessons: STACK_LESSONS,
};
