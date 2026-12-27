import type { RawCurriculumTopic } from './types.js';

export const ALGORITHMIC_TOPICS: RawCurriculumTopic[] = [
  {
    slug: 'dynamic-programming',
    title: 'Dynamic Programming',
    description:
      'Identify overlapping subproblems and optimal substructure, transitioning from memoization to bottom-up tabulation.',
    lessons: [
      {
        order: 1,
        slug: 'memoization-and-tabulation',
        title: '1D DP: Memoization & Tabulation',
        introduction:
          'Dynamic Programming turns exponential recursive searches into polynomial time by caching subproblem results.',
        conceptExplanation:
          'In **Climbing Stairs**, the number of ways to reach step $n$ is `ways(n - 1) + ways(n - 2)`. Bottom-up tabulation computes this iteratively in $O(n)$ time and $O(1)$ space using two rolling variables.',
        codeExamples: {
          C: `int climbStairs(int n) {
    if (n <= 2) return n;
    int a = 1, b = 2;
    for (int i = 3; i <= n; i++) {
        int c = a + b;
        a = b;
        b = c;
    }
    return b;
}`,
          'C++': `int climbStairs(int n) {
    if (n <= 2) return n;
    int a = 1, b = 2;
    for (int i = 3; i <= n; i++) {
        int c = a + b;
        a = b;
        b = c;
    }
    return b;
}`,
          Java: `public class DpLesson {
    public static int climbStairs(int n) {
        if (n <= 2) return n;
        int a = 1, b = 2;
        for (int i = 3; i <= n; i++) {
            int c = a + b;
            a = b;
            b = c;
        }
        return b;
    }
}`,
          'C#': `public static class DpLesson {
    public static int ClimbStairs(int n) {
        if (n <= 2) return n;
        int a = 1, b = 2;
        for (int i = 3; i <= n; i++) {
            (a, b) = (b, a + b);
        }
        return b;
    }
}`,
          Python: `def climb_stairs(n: int) -> int:
    if n <= 2:
        return n
    a, b = 1, 2
    for _ in range(3, n + 1):
        a, b = b, a + b
    return b`,
        },
        complexity: {
          bestTime: { notation: 'O(1)', reasoning: 'Returns directly when n <= 2.' },
          averageTime: { notation: 'O(n)', reasoning: 'Computes each state from 3 to n once.' },
          worstTime: { notation: 'O(n)', reasoning: 'Single linear loop.' },
          auxiliarySpace: { notation: 'O(1)', reasoning: 'Rolling variables compress the DP table from O(n) to O(1).' },
          totalSpace: { notation: 'O(1)', reasoning: 'Constant scalar state.' },
        },
        commonMistakes: [
          'Defining DP state ambiguously without specifying what `dp[i]` represents.',
          'Forgetting base cases `dp[0]` and `dp[1]`.',
        ],
        practiceProblems: [
          {
            title: 'Climbing Stairs',
            slug: 'climbing-stairs',
            difficulty: 'Easy',
            url: 'https://leetcode.com/problems/climbing-stairs/',
            relatedConcept: '1D rolling-state DP',
            recommendedOrder: 1,
          },
          {
            title: 'House Robber',
            slug: 'house-robber',
            difficulty: 'Medium',
            url: 'https://leetcode.com/problems/house-robber/',
            relatedConcept: 'Include/exclude state transition',
            recommendedOrder: 2,
          },
        ],
      },
    ],
  },
  {
    slug: 'greedy-algorithms',
    title: 'Greedy Algorithms',
    description:
      'Make locally optimal choices at each step when the greedy-choice property guarantees a global optimum.',
    lessons: [
      {
        order: 1,
        slug: 'greedy-choice-and-jump-game',
        title: 'Greedy Choice Property & Reachability',
        introduction:
          'Greedy algorithms commit to the best immediate choice without reconsidering past decisions.',
        conceptExplanation:
          'In **Jump Game**, track `maxReach`, the farthest index reachable so far. If at any index `i > maxReach`, you are stuck and return `false`; otherwise update `maxReach = max(maxReach, i + nums[i])`.',
        codeExamples: {
          C: `#include <stdbool.h>
bool canJump(const int *nums, int n) {
    int maxReach = 0;
    for (int i = 0; i < n; i++) {
        if (i > maxReach) return false;
        if (i + nums[i] > maxReach) maxReach = i + nums[i];
    }
    return true;
}`,
          'C++': `#include <algorithm>
#include <vector>
bool canJump(const std::vector<int>& nums) {
    int maxReach = 0;
    for (int i = 0; i < static_cast<int>(nums.size()); i++) {
        if (i > maxReach) return false;
        maxReach = std::max(maxReach, i + nums[i]);
    }
    return true;
}`,
          Java: `public class GreedyLesson {
    public static boolean canJump(int[] nums) {
        int maxReach = 0;
        for (int i = 0; i < nums.length; i++) {
            if (i > maxReach) return false;
            maxReach = Math.max(maxReach, i + nums[i]);
        }
        return true;
    }
}`,
          'C#': `using System;
public static class GreedyLesson {
    public static bool CanJump(int[] nums) {
        int maxReach = 0;
        for (int i = 0; i < nums.Length; i++) {
            if (i > maxReach) return false;
            maxReach = Math.Max(maxReach, i + nums[i]);
        }
        return true;
    }
}`,
          Python: `def can_jump(nums: list[int]) -> bool:
    max_reach = 0
    for i, step in enumerate(nums):
        if i > max_reach:
            return False
        max_reach = max(max_reach, i + step)
    return True`,
        },
        complexity: {
          bestTime: { notation: 'O(1)', reasoning: 'Can fail early if nums[0] == 0 and n > 1.' },
          averageTime: { notation: 'O(n)', reasoning: 'Single linear pass updating maxReach.' },
          worstTime: { notation: 'O(n)', reasoning: 'Visits each index at most once.' },
          auxiliarySpace: { notation: 'O(1)', reasoning: 'Only tracks maxReach.' },
          totalSpace: { notation: 'O(n)', reasoning: 'Input array of size n.' },
        },
        commonMistakes: [
          'Assuming greedy works when DP is actually required (e.g. Coin Change with arbitrary denominations).',
        ],
        practiceProblems: [
          {
            title: 'Jump Game',
            slug: 'jump-game',
            difficulty: 'Medium',
            url: 'https://leetcode.com/problems/jump-game/',
            relatedConcept: 'Farthest-reach greedy invariant',
            recommendedOrder: 1,
          },
        ],
      },
    ],
  },
  {
    slug: 'sorting-algorithms',
    title: 'Sorting Algorithms',
    description:
      'Compare O(n^2) elementary sorts with O(n log n) divide-and-conquer Merge Sort and Quick Sort.',
    lessons: [
      {
        order: 1,
        slug: 'merge-sort-and-stability',
        title: 'Merge Sort & Stability',
        introduction:
          'Sorting orders elements to unlock binary search, two-pointer scans, and duplicate detection.',
        conceptExplanation:
          '**Merge Sort** recursively splits the array in half, sorts each half, and merges two sorted halves in $O(n)$ time. Because it always splits evenly, its worst-case time is guaranteed $O(n \\log n)$, and it is **stable**.',
        codeExamples: {
          C: `// Merge two sorted subarrays arr[l..m] and arr[m+1..r] in O(n) time and O(n) space.`,
          'C++': `#include <vector>

void mergeSort(std::vector<int>& arr, int l, int r) {
    if (l >= r) return;
    int m = l + (r - l) / 2;
    mergeSort(arr, l, m);
    mergeSort(arr, m + 1, r);
    std::vector<int> tmp;
    int i = l, j = m + 1;
    while (i <= m && j <= r) tmp.push_back(arr[i] <= arr[j] ? arr[i++] : arr[j++]);
    while (i <= m) tmp.push_back(arr[i++]);
    while (j <= r) tmp.push_back(arr[j++]);
    for (size_t k = 0; k < tmp.size(); k++) arr[l + k] = tmp[k];
}`,
          Java: `public class SortLesson {
    public static void mergeSort(int[] arr, int l, int r) {
        if (l >= r) return;
        int m = l + (r - l) / 2;
        mergeSort(arr, l, m);
        mergeSort(arr, m + 1, r);
        int[] tmp = new int[r - l + 1];
        int i = l, j = m + 1, k = 0;
        while (i <= m && j <= r) tmp[k++] = (arr[i] <= arr[j]) ? arr[i++] : arr[j++];
        while (i <= m) tmp[k++] = arr[i++];
        while (j <= r) tmp[k++] = arr[j++];
        System.arraycopy(tmp, 0, arr, l, tmp.length);
    }
}`,
          'C#': `public static class SortLesson {
    public static void MergeSort(int[] arr, int l, int r) {
        if (l >= r) return;
        int m = l + (r - l) / 2;
        MergeSort(arr, l, m);
        MergeSort(arr, m + 1, r);
        int[] tmp = new int[r - l + 1];
        int i = l, j = m + 1, k = 0;
        while (i <= m && j <= r) tmp[k++] = arr[i] <= arr[j] ? arr[i++] : arr[j++];
        while (i <= m) tmp[k++] = arr[i++];
        while (j <= r) tmp[k++] = arr[j++];
        System.Array.Copy(tmp, 0, arr, l, tmp.Length);
    }
}`,
          Python: `def merge_sort(arr: list[int]) -> list[int]:
    if len(arr) <= 1:
        return arr
    mid = len(arr) // 2
    left = merge_sort(arr[:mid])
    right = merge_sort(arr[mid:])
    res: list[int] = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            res.append(left[i]); i += 1
        else:
            res.append(right[j]); j += 1
    return res + left[i:] + right[j:]`,
        },
        complexity: {
          bestTime: { notation: 'O(n log n)', reasoning: 'Always divides into log n levels and merges n elements per level.' },
          averageTime: { notation: 'O(n log n)', reasoning: 'Balanced binary recursion tree.' },
          worstTime: { notation: 'O(n log n)', reasoning: 'Never degrades to O(n^2).' },
          auxiliarySpace: { notation: 'O(n)', reasoning: 'Temporary buffer used during merging.' },
          totalSpace: { notation: 'O(n)', reasoning: 'Input array plus merge buffer.' },
        },
        commonMistakes: [
          'Using `<` instead of `<=` when merging `left[i]` and `right[j]`, which breaks sort stability.',
        ],
        practiceProblems: [
          {
            title: 'Sort an Array',
            slug: 'sort-an-array',
            difficulty: 'Medium',
            url: 'https://leetcode.com/problems/sort-an-array/',
            relatedConcept: 'Guaranteed O(n log n) Merge Sort',
            recommendedOrder: 1,
          },
          {
            title: 'Merge Intervals',
            slug: 'merge-intervals',
            difficulty: 'Medium',
            url: 'https://leetcode.com/problems/merge-intervals/',
            relatedConcept: 'Sort-then-sweep interval merging',
            recommendedOrder: 2,
          },
        ],
      },
    ],
  },
  {
    slug: 'advanced-patterns',
    title: 'Advanced Problem-Solving Patterns',
    description:
      'Combine Union-Find (Disjoint Set), Topological Sort, and Tries to solve complex multi-structure problems.',
    lessons: [
      {
        order: 1,
        slug: 'union-find-disjoint-set',
        title: 'Union-Find (Disjoint Set Union)',
        introduction:
          'Union-Find maintains dynamic connected components in near-constant amortized time per operation.',
        conceptExplanation:
          'With **Path Compression** in `find` and **Union by Rank/Size**, each operation runs in $O(\\alpha(n))$ amortized time, where $\\alpha$ is the inverse Ackermann function (practically $\\le 4$).',
        codeExamples: {
          C: `int find(int *parent, int x) {
    if (parent[x] != x) parent[x] = find(parent, parent[x]);
    return parent[x];
}`,
          'C++': `#include <vector>

struct DSU {
    std::vector<int> parent;
    DSU(int n) : parent(n) { for (int i = 0; i < n; i++) parent[i] = i; }
    int find(int x) { return parent[x] == x ? x : (parent[x] = find(parent[x])); }
    bool unite(int a, int b) {
        a = find(a); b = find(b);
        if (a == b) return false;
        parent[b] = a;
        return true;
    }
};`,
          Java: `public class DSU {
    private final int[] parent;
    public DSU(int n) {
        parent = new int[n];
        for (int i = 0; i < n; i++) parent[i] = i;
    }
    public int find(int x) {
        return parent[x] == x ? x : (parent[x] = find(parent[x]));
    }
    public boolean unite(int a, int b) {
        a = find(a); b = find(b);
        if (a == b) return false;
        parent[b] = a;
        return true;
    }
}`,
          'C#': `public class DSU {
    private readonly int[] parent;
    public DSU(int n) {
        parent = new int[n];
        for (int i = 0; i < n; i++) parent[i] = i;
    }
    public int Find(int x) => parent[x] == x ? x : (parent[x] = Find(parent[x]));
    public bool Unite(int a, int b) {
        a = Find(a); b = Find(b);
        if (a == b) return false;
        parent[b] = a;
        return true;
    }
}`,
          Python: `class DSU:
    def __init__(self, n: int) -> None:
        self.parent = list(range(n))

    def find(self, x: int) -> int:
        if self.parent[x] != x:
            self.parent[x] = self.find(self.parent[x])
        return self.parent[x]

    def union(self, a: int, b: int) -> bool:
        ra, rb = self.find(a), self.find(b)
        if ra == rb:
            return False
        self.parent[rb] = ra
        return True`,
        },
        complexity: {
          bestTime: { notation: 'O(1)', reasoning: 'Direct root lookup when already compressed.' },
          averageTime: { notation: 'O(alpha(n))', reasoning: 'Path compression + union by rank yields inverse Ackermann amortized time.' },
          worstTime: { notation: 'O(alpha(n)) amortized', reasoning: 'Near-constant per find/union across m operations.' },
          auxiliarySpace: { notation: 'O(n)', reasoning: 'Stores parent (and optional rank) arrays of size n.' },
          totalSpace: { notation: 'O(n)', reasoning: 'Disjoint set structure for n elements.' },
        },
        commonMistakes: [
          'Connecting `a` to `b` directly instead of connecting `find(a)` to `find(b)`.',
        ],
        practiceProblems: [
          {
            title: 'Redundant Connection',
            slug: 'redundant-connection',
            difficulty: 'Medium',
            url: 'https://leetcode.com/problems/redundant-connection/',
            relatedConcept: 'Cycle detection with Union-Find',
            recommendedOrder: 1,
          },
        ],
      },
    ],
  },
];
