import type { RawCurriculumTopic } from './types.js';

export const LINEAR_TOPICS: RawCurriculumTopic[] = [
  {
    slug: 'strings',
    title: 'Strings',
    description:
      'Master character encodings, immutability tradeoffs, palindrome checks, and pattern matching on text.',
    lessons: [
      {
        order: 1,
        slug: 'string-fundamentals-and-palindromes',
        title: 'String Fundamentals & Palindromes',
        introduction:
          'Strings are sequences of characters—often immutable in high-level languages—and form the basis of text processing and parsing.',
        conceptExplanation:
          'In C, strings are null-terminated `char[]` arrays; in Java, C#, and Python, strings are **immutable** objects, so repeated concatenation in a loop creates $O(n^2)$ copies unless you use a `StringBuilder` or list join.\n\nChecking if a string is a palindrome uses converging two pointers (`left`, `right`) in $O(n)$ time and $O(1)$ space.',
        codeExamples: {
          C: `#include <stdbool.h>
#include <string.h>

bool isPalindrome(const char *s) {
    int left = 0, right = (int)strlen(s) - 1;
    while (left < right) {
        if (s[left] != s[right]) return false;
        left++;
        right--;
    }
    return true;
}`,
          'C++': `#include <string>

bool isPalindrome(const std::string& s) {
    int left = 0, right = static_cast<int>(s.size()) - 1;
    while (left < right) {
        if (s[left] != s[right]) return false;
        left++;
        right--;
    }
    return true;
}`,
          Java: `public class StringsLesson {
    public static boolean isPalindrome(String s) {
        int left = 0, right = s.length() - 1;
        while (left < right) {
            if (s.charAt(left) != s.charAt(right)) return false;
            left++;
            right--;
        }
        return true;
    }
}`,
          'C#': `public static class StringsLesson {
    public static bool IsPalindrome(string s) {
        int left = 0, right = s.Length - 1;
        while (left < right) {
            if (s[left] != s[right]) return false;
            left++;
            right--;
        }
        return true;
    }
}`,
          Python: `def is_palindrome(s: str) -> bool:
    left, right = 0, len(s) - 1
    while left < right:
        if s[left] != s[right]:
            return False
        left += 1
        right -= 1
    return True`,
        },
        complexity: {
          bestTime: { notation: 'O(1)', reasoning: 'Mismatched first and last characters return immediately.' },
          averageTime: { notation: 'O(n)', reasoning: 'Pointers scan inward proportionally to string length.' },
          worstTime: { notation: 'O(n)', reasoning: 'A valid palindrome compares n / 2 symmetric character pairs.' },
          auxiliarySpace: { notation: 'O(1)', reasoning: 'Uses only two integer indices without copying the string.' },
          totalSpace: { notation: 'O(n)', reasoning: 'Input string of length n.' },
        },
        commonMistakes: [
          'Concatenating immutable strings inside a loop (`res += ch`), causing $O(n^2)$ allocations.',
          'Forgetting case normalization or non-alphanumeric filtering when specified.',
        ],
        practiceProblems: [
          {
            title: 'Valid Palindrome',
            slug: 'valid-palindrome',
            difficulty: 'Easy',
            url: 'https://leetcode.com/problems/valid-palindrome/',
            relatedConcept: 'Converging two-pointer character comparison',
            recommendedOrder: 1,
          },
          {
            title: 'Longest Substring Without Repeating Characters',
            slug: 'longest-substring-without-repeating-characters',
            difficulty: 'Medium',
            url: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/',
            relatedConcept: 'Variable sliding window on strings',
            recommendedOrder: 2,
          },
        ],
      },
    ],
  },
  {
    slug: 'linked-lists',
    title: 'Linked Lists',
    description:
      'Learn pointer-based node chains, O(1) head/tail splicing, dummy head nodes, and fast/slow cycle detection.',
    lessons: [
      {
        order: 1,
        slug: 'singly-linked-list-reversal',
        title: 'Singly Linked List & In-Place Reversal',
        introduction:
          'A linked list stores elements in non-contiguous heap nodes connected by pointers, trading O(1) random access for O(1) pointer-based insertion and deletion.',
        conceptExplanation:
          'Reversing a singly linked list iteratively uses three pointers: `prev = null`, `curr = head`, and `next`. At each step, save `curr.next`, redirect `curr.next = prev`, and advance `prev = curr`, `curr = next`.',
        codeExamples: {
          C: `struct ListNode { int val; struct ListNode *next; };

struct ListNode* reverseList(struct ListNode* head) {
    struct ListNode *prev = NULL, *curr = head;
    while (curr != NULL) {
        struct ListNode *next = curr->next;
        curr->next = prev;
        prev = curr;
        curr = next;
    }
    return prev;
}`,
          'C++': `struct ListNode { int val; ListNode *next; };

ListNode* reverseList(ListNode* head) {
    ListNode *prev = nullptr, *curr = head;
    while (curr != nullptr) {
        ListNode *next = curr->next;
        curr->next = prev;
        prev = curr;
        curr = next;
    }
    return prev;
}`,
          Java: `public class LinkedListOps {
    static class ListNode { int val; ListNode next; }
    public static ListNode reverseList(ListNode head) {
        ListNode prev = null, curr = head;
        while (curr != null) {
            ListNode next = curr.next;
            curr.next = prev;
            prev = curr;
            curr = next;
        }
        return prev;
    }
}`,
          'C#': `public class ListNode { public int val; public ListNode? next; }

public static class LinkedListOps {
    public static ListNode? ReverseList(ListNode? head) {
        ListNode? prev = null, curr = head;
        while (curr != null) {
            ListNode? next = curr.next;
            curr.next = prev;
            prev = curr;
            curr = next;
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
          bestTime: { notation: 'O(n)', reasoning: 'Every node pointer must be reversed once.' },
          averageTime: { notation: 'O(n)', reasoning: 'Processes each of the n nodes in constant time.' },
          worstTime: { notation: 'O(n)', reasoning: 'Single traversal from head to null.' },
          auxiliarySpace: { notation: 'O(1)', reasoning: 'Only three pointer variables are used.' },
          totalSpace: { notation: 'O(n)', reasoning: 'n existing nodes in the list.' },
        },
        commonMistakes: [
          'Overwriting `curr.next = prev` before saving `curr.next`, losing the rest of the list.',
          'Forgetting to return `prev` (the new head) instead of `head`.',
        ],
        practiceProblems: [
          {
            title: 'Reverse Linked List',
            slug: 'reverse-linked-list',
            difficulty: 'Easy',
            url: 'https://leetcode.com/problems/reverse-linked-list/',
            relatedConcept: 'Three-pointer iterative reversal',
            recommendedOrder: 1,
          },
          {
            title: 'Linked List Cycle',
            slug: 'linked-list-cycle',
            difficulty: 'Easy',
            url: 'https://leetcode.com/problems/linked-list-cycle/',
            relatedConcept: "Floyd's fast and slow pointers",
            recommendedOrder: 2,
          },
        ],
      },
    ],
  },
  {
    slug: 'stacks',
    title: 'Stacks',
    description:
      'Master Last-In-First-Out (LIFO) semantics, balanced parenthesis matching, and monotonic stack patterns.',
    lessons: [
      {
        order: 1,
        slug: 'lifo-and-valid-parentheses',
        title: 'LIFO Principle & Valid Parentheses',
        introduction:
          'A stack restricts insertions and removals to one end (the top), enabling O(1) push, pop, and peek operations.',
        conceptExplanation:
          'Stacks naturally model nested structures such as function call frames, expression parsing, and bracket matching. When scanning brackets left to right, push opening brackets and verify each closing bracket matches the stack top.',
        codeExamples: {
          C: `#include <stdbool.h>
#include <string.h>

bool isValid(const char *s) {
    int n = (int)strlen(s), top = 0;
    char stack[n + 1];
    for (int i = 0; i < n; i++) {
        char c = s[i];
        if (c == '(' || c == '[' || c == '{') stack[top++] = c;
        else {
            if (top == 0) return false;
            char open = stack[--top];
            if ((c == ')' && open != '(') || (c == ']' && open != '[') || (c == '}' && open != '{'))
                return false;
        }
    }
    return top == 0;
}`,
          'C++': `#include <stack>
#include <string>

bool isValid(const std::string& s) {
    std::stack<char> st;
    for (char c : s) {
        if (c == '(' || c == '[' || c == '{') st.push(c);
        else {
            if (st.empty()) return false;
            char open = st.top(); st.pop();
            if ((c == ')' && open != '(') || (c == ']' && open != '[') || (c == '}' && open != '{'))
                return false;
        }
    }
    return st.empty();
}`,
          Java: `import java.util.ArrayDeque;
import java.util.Deque;

public class StackLesson {
    public static boolean isValid(String s) {
        Deque<Character> st = new ArrayDeque<>();
        for (char c : s.toCharArray()) {
            if (c == '(' || c == '[' || c == '{') st.push(c);
            else {
                if (st.isEmpty()) return false;
                char open = st.pop();
                if ((c == ')' && open != '(') || (c == ']' && open != '[') || (c == '}' && open != '{'))
                    return false;
            }
        }
        return st.isEmpty();
    }
}`,
          'C#': `using System.Collections.Generic;

public static class StackLesson {
    public static bool IsValid(string s) {
        var st = new Stack<char>();
        foreach (char c in s) {
            if (c == '(' || c == '[' || c == '{') st.Push(c);
            else {
                if (st.Count == 0) return false;
                char open = st.Pop();
                if ((c == ')' && open != '(') || (c == ']' && open != '[') || (c == '}' && open != '{'))
                    return false;
            }
        }
        return st.Count == 0;
    }
}`,
          Python: `def is_valid(s: str) -> bool:
    pairs = {')': '(', ']': '[', '}': '{'}
    stack: list[str] = []
    for c in s:
        if c in '([{':
            stack.append(c)
        elif not stack or stack.pop() != pairs.get(c):
            return False
    return len(stack) == 0`,
        },
        complexity: {
          bestTime: { notation: 'O(1)', reasoning: 'A leading closing bracket fails immediately.' },
          averageTime: { notation: 'O(n)', reasoning: 'Each character is pushed and popped at most once.' },
          worstTime: { notation: 'O(n)', reasoning: 'Valid input scans all n characters once.' },
          auxiliarySpace: { notation: 'O(n)', reasoning: 'Stack holds up to n opening brackets in the worst case.' },
          totalSpace: { notation: 'O(n)', reasoning: 'Input string plus stack storage.' },
        },
        commonMistakes: [
          'Popping from an empty stack without checking `empty()` first.',
          'Returning `true` at the end of the loop without checking if unclosed brackets remain in the stack.',
        ],
        practiceProblems: [
          {
            title: 'Valid Parentheses',
            slug: 'valid-parentheses',
            difficulty: 'Easy',
            url: 'https://leetcode.com/problems/valid-parentheses/',
            relatedConcept: 'LIFO bracket matching',
            recommendedOrder: 1,
          },
          {
            title: 'Daily Temperatures',
            slug: 'daily-temperatures',
            difficulty: 'Medium',
            url: 'https://leetcode.com/problems/daily-temperatures/',
            relatedConcept: 'Monotonic decreasing stack',
            recommendedOrder: 2,
          },
        ],
      },
    ],
  },
  {
    slug: 'queues',
    title: 'Queues',
    description:
      'Understand First-In-First-Out (FIFO) buffers, circular arrays, deques, and BFS level-order traversal.',
    lessons: [
      {
        order: 1,
        slug: 'fifo-and-circular-queue',
        title: 'FIFO Queues & Circular Buffers',
        introduction:
          'A queue processes elements in First-In-First-Out (FIFO) order, powering task scheduling, streaming buffers, and Breadth-First Search.',
        conceptExplanation:
          'Using a naive array for a queue causes $O(n)$ shifts on dequeue. A **circular buffer** wraps `front` and `rear` indices modulo capacity (`(idx + 1) % cap`), making both `enqueue` and `dequeue` $O(1)$.',
        codeExamples: {
          C: `typedef struct { int *data; int front, rear, size, cap; } CircularQueue;

bool enqueue(CircularQueue *q, int val) {
    if (q->size == q->cap) return false;
    q->rear = (q->rear + 1) % q->cap;
    q->data[q->rear] = val;
    q->size++;
    return true;
}`,
          'C++': `#include <queue>

int processQueue(std::queue<int>& q) {
    int front = q.front();
    q.pop();
    return front;
}`,
          Java: `import java.util.ArrayDeque;
import java.util.Queue;

public class QueueLesson {
    public static Integer pollNext(Queue<Integer> q) {
        return q.poll();
    }
}`,
          'C#': `using System.Collections.Generic;

public static class QueueLesson {
    public static int DequeueNext(Queue<int> q) => q.Dequeue();
}`,
          Python: `from collections import deque

def dequeue_next(q: deque[int]) -> int:
    return q.popleft()`,
        },
        complexity: {
          bestTime: { notation: 'O(1)', reasoning: 'Enqueue and dequeue update front/rear pointers directly.' },
          averageTime: { notation: 'O(1)', reasoning: 'Circular modulo indexing avoids shifting.' },
          worstTime: { notation: 'O(1)', reasoning: 'Constant pointer arithmetic.' },
          auxiliarySpace: { notation: 'O(n)', reasoning: 'Buffer stores up to n queued items.' },
          totalSpace: { notation: 'O(n)', reasoning: 'Queue capacity n.' },
        },
        commonMistakes: [
          'Using Python `list.pop(0)` instead of `collections.deque.popleft()`, which degrades to $O(n)$.',
          'Confusing empty vs full states in a circular queue without tracking `size`.',
        ],
        practiceProblems: [
          {
            title: 'Design Circular Queue',
            slug: 'design-circular-queue',
            difficulty: 'Medium',
            url: 'https://leetcode.com/problems/design-circular-queue/',
            relatedConcept: 'Modulo wrap-around buffer',
            recommendedOrder: 1,
          },
          {
            title: 'Number of Recent Calls',
            slug: 'number-of-recent-calls',
            difficulty: 'Easy',
            url: 'https://leetcode.com/problems/number-of-recent-calls/',
            relatedConcept: 'FIFO sliding time window',
            recommendedOrder: 2,
          },
        ],
      },
    ],
  },
  {
    slug: 'hash-tables',
    title: 'Hash Tables',
    description:
      'Leverage hash functions, collision resolution, and O(1) expected lookups for frequency counting and pair matching.',
    lessons: [
      {
        order: 1,
        slug: 'hashing-and-two-sum',
        title: 'Hash Maps & Complement Lookups',
        introduction:
          'Hash tables map keys to array buckets via a hash function, delivering $O(1)$ average-case insert, lookup, and delete.',
        conceptExplanation:
          'In **Two Sum**, instead of checking all pairs in $O(n^2)$, store each visited number’s index in a hash map. For `nums[i]`, check if `target - nums[i]` is already in the map in $O(1)$ expected time.',
        codeExamples: {
          C: `// C typically uses open addressing or uthash; brute-force fallback shown for clarity
void twoSumIndices(const int *nums, int n, int target, int *outA, int *outB) {
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            if (nums[i] + nums[j] == target) { *outA = i; *outB = j; return; }
}`,
          'C++': `#include <unordered_map>
#include <vector>

std::vector<int> twoSum(const std::vector<int>& nums, int target) {
    std::unordered_map<int, int> seen;
    for (int i = 0; i < static_cast<int>(nums.size()); i++) {
        int comp = target - nums[i];
        if (seen.count(comp)) return {seen[comp], i};
        seen[nums[i]] = i;
    }
    return {};
}`,
          Java: `import java.util.HashMap;
import java.util.Map;

public class HashMapLesson {
    public static int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int comp = target - nums[i];
            if (seen.containsKey(comp)) return new int[] { seen.get(comp), i };
            seen.put(nums[i], i);
        }
        return new int[0];
    }
}`,
          'C#': `using System.Collections.Generic;

public static class HashMapLesson {
    public static int[] TwoSum(int[] nums, int target) {
        var seen = new Dictionary<int, int>();
        for (int i = 0; i < nums.Length; i++) {
            int comp = target - nums[i];
            if (seen.TryGetValue(comp, out int j)) return new[] { j, i };
            seen[nums[i]] = i;
        }
        return System.Array.Empty<int>();
    }
}`,
          Python: `def two_sum(nums: list[int], target: int) -> list[int]:
    seen: dict[int, int] = {}
    for i, val in enumerate(nums):
        comp = target - val
        if comp in seen:
            return [seen[comp], i]
        seen[val] = i
    return []`,
        },
        complexity: {
          bestTime: { notation: 'O(1)', reasoning: 'First two elements sum to target.' },
          averageTime: { notation: 'O(n)', reasoning: 'n elements each perform O(1) expected hash lookup and insert.' },
          worstTime: { notation: 'O(n^2) theoretical / O(n) expected', reasoning: 'Hash collisions degrade worst case, though randomized hashing keeps expected time O(n).' },
          auxiliarySpace: { notation: 'O(n)', reasoning: 'Hash map stores up to n key-index entries.' },
          totalSpace: { notation: 'O(n)', reasoning: 'Input array plus hash table.' },
        },
        commonMistakes: [
          'Inserting `nums[i]` into the map *before* checking `target - nums[i]`, causing an element to pair with itself.',
          'Using mutable objects (like Python lists) as hash map keys.',
        ],
        practiceProblems: [
          {
            title: 'Two Sum',
            slug: 'two-sum',
            difficulty: 'Easy',
            url: 'https://leetcode.com/problems/two-sum/',
            relatedConcept: 'Single-pass complement hash map',
            recommendedOrder: 1,
          },
          {
            title: 'Group Anagrams',
            slug: 'group-anagrams',
            difficulty: 'Medium',
            url: 'https://leetcode.com/problems/group-anagrams/',
            relatedConcept: 'Canonical signature hashing',
            recommendedOrder: 2,
          },
        ],
      },
    ],
  },
];
