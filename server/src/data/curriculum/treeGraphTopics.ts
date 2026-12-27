import type { RawCurriculumTopic } from './types.js';

export const TREE_GRAPH_TOPICS: RawCurriculumTopic[] = [
  {
    slug: 'recursion',
    title: 'Recursion',
    description:
      'Master base cases, recurrence relations, call-stack frames, and divide-and-conquer thinking.',
    lessons: [
      {
        order: 1,
        slug: 'base-cases-and-call-stack',
        title: 'Base Cases, Recurrence & Call Stack',
        introduction:
          'Recursion solves a problem by reducing it to smaller instances of itself until reaching a base case.',
        conceptExplanation:
          'Every valid recursive function needs: (1) a **base case** that terminates without recursing, and (2) a **recursive step** that strictly shrinks the problem toward the base case. Each active call occupies a frame on the call stack, determining auxiliary space complexity.',
        codeExamples: {
          C: `int factorial(int n) {
    if (n <= 1) return 1;
    return n * factorial(n - 1);
}`,
          'C++': `int factorial(int n) {
    if (n <= 1) return 1;
    return n * factorial(n - 1);
}`,
          Java: `public class RecursionLesson {
    public static int factorial(int n) {
        if (n <= 1) return 1;
        return n * factorial(n - 1);
    }
}`,
          'C#': `public static class RecursionLesson {
    public static int Factorial(int n) => n <= 1 ? 1 : n * Factorial(n - 1);
}`,
          Python: `def factorial(n: int) -> int:
    if n <= 1:
        return 1
    return n * factorial(n - 1)`,
        },
        complexity: {
          bestTime: { notation: 'O(1)', reasoning: 'When n <= 1, base case returns immediately.' },
          averageTime: { notation: 'O(n)', reasoning: 'Makes n recursive calls from n down to 1.' },
          worstTime: { notation: 'O(n)', reasoning: 'Linear chain of n stack frames.' },
          auxiliarySpace: { notation: 'O(n)', reasoning: 'Call stack holds n active frames simultaneously.' },
          totalSpace: { notation: 'O(n)', reasoning: 'Stack depth is proportional to n.' },
        },
        commonMistakes: [
          'Omitting or miswriting the base case, causing Stack Overflow / RecursionError.',
          'Recomputing overlapping subproblems (e.g. naive Fibonacci) in $O(2^n)$ without memoization.',
        ],
        practiceProblems: [
          {
            title: 'Fibonacci Number',
            slug: 'fibonacci-number',
            difficulty: 'Easy',
            url: 'https://leetcode.com/problems/fibonacci-number/',
            relatedConcept: 'Recurrence relation and base cases',
            recommendedOrder: 1,
          },
          {
            title: 'Pow(x, n)',
            slug: 'powx-n',
            difficulty: 'Medium',
            url: 'https://leetcode.com/problems/powx-n/',
            relatedConcept: 'Divide-and-conquer binary exponentiation',
            recommendedOrder: 2,
          },
        ],
      },
    ],
  },
  {
    slug: 'backtracking',
    title: 'Backtracking',
    description:
      'Explore decision trees systematically with choose-explore-unchoose state restoration.',
    lessons: [
      {
        order: 1,
        slug: 'subsets-and-decision-trees',
        title: 'Decision Trees & Subsets',
        introduction:
          'Backtracking builds candidate solutions incrementally and abandons ("backtracks") a branch as soon as it violates constraints or finishes exploring.',
        conceptExplanation:
          'The core template is **Choose → Explore → Unchoose**. When generating all subsets of an array of length $n$, at each index you branch into including or excluding `nums[i]`, yielding $2^n$ subsets.',
        codeExamples: {
          C: `// Conceptual backtracking template: choose -> recurse -> unchoose
void backtrackSubsets(int idx, int n) {
    if (idx == n) return;
    backtrackSubsets(idx + 1, n); // exclude
    backtrackSubsets(idx + 1, n); // include
}`,
          'C++': `#include <vector>

void dfs(int idx, const std::vector<int>& nums, std::vector<int>& curr, std::vector<std::vector<int>>& res) {
    if (idx == static_cast<int>(nums.size())) {
        res.push_back(curr);
        return;
    }
    dfs(idx + 1, nums, curr, res);
    curr.push_back(nums[idx]);
    dfs(idx + 1, nums, curr, res);
    curr.pop_back();
}`,
          Java: `import java.util.ArrayList;
import java.util.List;

public class BacktrackingLesson {
    public static void dfs(int idx, int[] nums, List<Integer> curr, List<List<Integer>> res) {
        if (idx == nums.length) { res.add(new ArrayList<>(curr)); return; }
        dfs(idx + 1, nums, curr, res);
        curr.add(nums[idx]);
        dfs(idx + 1, nums, curr, res);
        curr.remove(curr.size() - 1);
    }
}`,
          'C#': `using System.Collections.Generic;

public static class BacktrackingLesson {
    public static void Dfs(int idx, int[] nums, List<int> curr, List<IList<int>> res) {
        if (idx == nums.Length) { res.Add(new List<int>(curr)); return; }
        Dfs(idx + 1, nums, curr, res);
        curr.Add(nums[idx]);
        Dfs(idx + 1, nums, curr, res);
        curr.RemoveAt(curr.Count - 1);
    }
}`,
          Python: `def subsets(nums: list[int]) -> list[list[int]]:
    res: list[list[int]] = []
    curr: list[int] = []

    def dfs(idx: int) -> None:
        if idx == len(nums):
            res.append(curr.copy())
            return
        dfs(idx + 1)
        curr.append(nums[idx])
        dfs(idx + 1)
        curr.pop()

    dfs(0)
    return res`,
        },
        complexity: {
          bestTime: { notation: 'O(n * 2^n)', reasoning: 'All 2^n subsets must be generated and copied.' },
          averageTime: { notation: 'O(n * 2^n)', reasoning: 'Decision tree has 2^n leaves, each copy taking up to O(n).' },
          worstTime: { notation: 'O(n * 2^n)', reasoning: 'Exponential search space.' },
          auxiliarySpace: { notation: 'O(n)', reasoning: 'Recursion depth and current path are at most n.' },
          totalSpace: { notation: 'O(n * 2^n)', reasoning: 'Output list stores all 2^n subsets.' },
        },
        commonMistakes: [
          'Appending `curr` by reference instead of `curr.copy()`, resulting in empty lists at the end.',
          'Forgetting to undo the choice (`curr.pop()`) after returning from recursion.',
        ],
        practiceProblems: [
          {
            title: 'Subsets',
            slug: 'subsets',
            difficulty: 'Medium',
            url: 'https://leetcode.com/problems/subsets/',
            relatedConcept: 'Binary include/exclude decision tree',
            recommendedOrder: 1,
          },
          {
            title: 'Permutations',
            slug: 'permutations',
            difficulty: 'Medium',
            url: 'https://leetcode.com/problems/permutations/',
            relatedConcept: 'Visited tracking in backtracking',
            recommendedOrder: 2,
          },
        ],
      },
    ],
  },
  {
    slug: 'trees',
    title: 'Trees',
    description:
      'Master hierarchical node structures, DFS traversals (preorder, inorder, postorder), and BFS level-order traversal.',
    lessons: [
      {
        order: 1,
        slug: 'binary-tree-traversals',
        title: 'Binary Tree Depth & Traversals',
        introduction:
          'Trees organize hierarchical data without cycles; binary trees limit each node to at most two children (`left` and `right`).',
        conceptExplanation:
          'Computing the maximum depth of a binary tree recursively returns `0` for `null`, and `1 + max(depth(left), depth(right))` otherwise. Every node is visited exactly once.',
        codeExamples: {
          C: `struct TreeNode { int val; struct TreeNode *left, *right; };
int maxDepth(struct TreeNode *root) {
    if (!root) return 0;
    int l = maxDepth(root->left), r = maxDepth(root->right);
    return 1 + (l > r ? l : r);
}`,
          'C++': `#include <algorithm>
struct TreeNode { int val; TreeNode *left, *right; };
int maxDepth(TreeNode* root) {
    if (!root) return 0;
    return 1 + std::max(maxDepth(root->left), maxDepth(root->right));
}`,
          Java: `public class TreeLesson {
    static class TreeNode { int val; TreeNode left, right; }
    public static int maxDepth(TreeNode root) {
        if (root == null) return 0;
        return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
    }
}`,
          'C#': `using System;
public class TreeNode { public int val; public TreeNode? left, right; }
public static class TreeLesson {
    public static int MaxDepth(TreeNode? root) =>
        root == null ? 0 : 1 + Math.Max(MaxDepth(root.left), MaxDepth(root.right));
}`,
          Python: `def max_depth(root) -> int:
    if root is None:
        return 0
    return 1 + max(max_depth(root.left), max_depth(root.right))`,
        },
        complexity: {
          bestTime: { notation: 'O(1)', reasoning: 'Empty tree returns immediately.' },
          averageTime: { notation: 'O(n)', reasoning: 'Visits every node once.' },
          worstTime: { notation: 'O(n)', reasoning: 'Must inspect all n nodes.' },
          auxiliarySpace: { notation: 'O(h)', reasoning: 'Recursion stack proportional to tree height h (O(log n) balanced, O(n) skewed).' },
          totalSpace: { notation: 'O(n)', reasoning: 'n tree nodes.' },
        },
        commonMistakes: [
          'Assuming tree height is always $O(\\log n)$ (a skewed tree has height $O(n)$).',
          'Forgetting the null base case before accessing `root.left`.',
        ],
        practiceProblems: [
          {
            title: 'Maximum Depth of Binary Tree',
            slug: 'maximum-depth-of-binary-tree',
            difficulty: 'Easy',
            url: 'https://leetcode.com/problems/maximum-depth-of-binary-tree/',
            relatedConcept: 'Postorder DFS depth calculation',
            recommendedOrder: 1,
          },
          {
            title: 'Binary Tree Level Order Traversal',
            slug: 'binary-tree-level-order-traversal',
            difficulty: 'Medium',
            url: 'https://leetcode.com/problems/binary-tree-level-order-traversal/',
            relatedConcept: 'Queue-based BFS',
            recommendedOrder: 2,
          },
        ],
      },
    ],
  },
  {
    slug: 'binary-search-trees',
    title: 'Binary Search Trees',
    description:
      'Use the BST ordering invariant (left < root < right) for O(h) search, insertion, and sorted inorder traversal.',
    lessons: [
      {
        order: 1,
        slug: 'bst-search-and-invariant',
        title: 'BST Invariant & Search',
        introduction:
          'A Binary Search Tree maintains `left < node < right` at every node, allowing half of the remaining tree to be pruned at each step.',
        conceptExplanation:
          'To search for `target` in a BST, compare `target` with `root.val`. Go left if smaller, right if larger, and return `root` on equality. An **inorder traversal** of a BST always visits keys in sorted ascending order.',
        codeExamples: {
          C: `struct TreeNode { int val; struct TreeNode *left, *right; };
struct TreeNode* searchBST(struct TreeNode* root, int val) {
    while (root && root->val != val)
        root = (val < root->val) ? root->left : root->right;
    return root;
}`,
          'C++': `struct TreeNode { int val; TreeNode *left, *right; };
TreeNode* searchBST(TreeNode* root, int val) {
    while (root && root->val != val)
        root = (val < root->val) ? root->left : root->right;
    return root;
}`,
          Java: `public class BstLesson {
    static class TreeNode { int val; TreeNode left, right; }
    public static TreeNode searchBST(TreeNode root, int val) {
        while (root != null && root.val != val)
            root = (val < root.val) ? root.left : root.right;
        return root;
    }
}`,
          'C#': `public static class BstLesson {
    public static TreeNode? SearchBST(TreeNode? root, int val) {
        while (root != null && root.val != val)
            root = val < root.val ? root.left : root.right;
        return root;
    }
}`,
          Python: `def search_bst(root, val: int):
    while root is not None and root.val != val:
        root = root.left if val < root.val else root.right
    return root`,
        },
        complexity: {
          bestTime: { notation: 'O(1)', reasoning: 'Target is at the root.' },
          averageTime: { notation: 'O(log n)', reasoning: 'Balanced BST halves search space each step.' },
          worstTime: { notation: 'O(n)', reasoning: 'A degenerate skewed BST behaves like a linked list.' },
          auxiliarySpace: { notation: 'O(1)', reasoning: 'Iterative traversal uses a single pointer.' },
          totalSpace: { notation: 'O(n)', reasoning: 'n nodes in the BST.' },
        },
        commonMistakes: [
          'Validating a BST by checking only immediate children (`left < root < right`) instead of propagating `(min, max)` bounds.',
        ],
        practiceProblems: [
          {
            title: 'Search in a Binary Search Tree',
            slug: 'search-in-a-binary-search-tree',
            difficulty: 'Easy',
            url: 'https://leetcode.com/problems/search-in-a-binary-search-tree/',
            relatedConcept: 'BST search invariant',
            recommendedOrder: 1,
          },
          {
            title: 'Validate Binary Search Tree',
            slug: 'validate-binary-search-tree',
            difficulty: 'Medium',
            url: 'https://leetcode.com/problems/validate-binary-search-tree/',
            relatedConcept: 'Range-bounded BST validation',
            recommendedOrder: 2,
          },
        ],
      },
    ],
  },
  {
    slug: 'heaps',
    title: 'Heaps',
    description:
      'Use binary min/max heaps and priority queues for O(log n) insertion, O(1) extreme access, and Top-K problems.',
    lessons: [
      {
        order: 1,
        slug: 'priority-queues-and-top-k',
        title: 'Binary Heaps & Top-K Pattern',
        introduction:
          'A binary heap is a complete binary tree stored compactly in an array where every parent dominates its children.',
        conceptExplanation:
          'To find the **Kth Largest Element** in $O(n \\log k)$ time, maintain a **min-heap** of size $k$. Push each element and pop whenever size exceeds $k$; the heap root is the Kth largest.',
        codeExamples: {
          C: `// Heap parent/child index formulas in a 0-indexed array:
// parent(i) = (i - 1) / 2, left(i) = 2*i + 1, right(i) = 2*i + 2`,
          'C++': `#include <queue>
#include <vector>

int findKthLargest(const std::vector<int>& nums, int k) {
    std::priority_queue<int, std::vector<int>, std::greater<int>> minHeap;
    for (int x : nums) {
        minHeap.push(x);
        if (static_cast<int>(minHeap.size()) > k) minHeap.pop();
    }
    return minHeap.top();
}`,
          Java: `import java.util.PriorityQueue;

public class HeapLesson {
    public static int findKthLargest(int[] nums, int k) {
        PriorityQueue<Integer> minHeap = new PriorityQueue<>();
        for (int x : nums) {
            minHeap.offer(x);
            if (minHeap.size() > k) minHeap.poll();
        }
        return minHeap.peek();
    }
}`,
          'C#': `using System.Collections.Generic;

public static class HeapLesson {
    public static int FindKthLargest(int[] nums, int k) {
        var minHeap = new PriorityQueue<int, int>();
        foreach (int x in nums) {
            minHeap.Enqueue(x, x);
            if (minHeap.Count > k) minHeap.Dequeue();
        }
        return minHeap.Peek();
    }
}`,
          Python: `import heapq

def find_kth_largest(nums: list[int], k: int) -> int:
    min_heap: list[int] = []
    for x in nums:
        heapq.heappush(min_heap, x)
        if len(min_heap) > k:
            heapq.heappop(min_heap)
    return min_heap[0]`,
        },
        complexity: {
          bestTime: { notation: 'O(n log k)', reasoning: 'Each of the n elements performs a heap push/pop of height log k.' },
          averageTime: { notation: 'O(n log k)', reasoning: 'Heap size never exceeds k + 1.' },
          worstTime: { notation: 'O(n log k)', reasoning: 'Consistent logarithmic heapify cost.' },
          auxiliarySpace: { notation: 'O(k)', reasoning: 'Min-heap stores at most k elements.' },
          totalSpace: { notation: 'O(n + k)', reasoning: 'Input array plus size-k heap.' },
        },
        commonMistakes: [
          'Using a max-heap of size $n$ ($O(n)$ space) when a min-heap of size $k$ ($O(k)$ space) is cleaner and faster.',
        ],
        practiceProblems: [
          {
            title: 'Kth Largest Element in an Array',
            slug: 'kth-largest-element-in-an-array',
            difficulty: 'Medium',
            url: 'https://leetcode.com/problems/kth-largest-element-in-an-array/',
            relatedConcept: 'Size-k min-heap',
            recommendedOrder: 1,
          },
        ],
      },
    ],
  },
  {
    slug: 'graphs',
    title: 'Graphs',
    description:
      'Represent adjacency lists, traverse connected components with BFS and DFS, and find shortest paths.',
    lessons: [
      {
        order: 1,
        slug: 'adjacency-lists-bfs-dfs',
        title: 'Graph Representation, BFS & DFS',
        introduction:
          'Graphs model arbitrary networks of vertices and edges; adjacency lists store sparse graphs in $O(V + E)$ space.',
        conceptExplanation:
          'Unlike trees, graphs can contain cycles, so BFS and DFS must track a `visited` set. BFS explores level-by-level (shortest unweighted path), while DFS explores deep into each component.',
        codeExamples: {
          C: `// Adjacency matrix/list DFS marks visited[node] = 1 before recursing on neighbors.`,
          'C++': `#include <vector>

void dfs(int node, const std::vector<std::vector<int>>& adj, std::vector<bool>& visited) {
    visited[node] = true;
    for (int nei : adj[node]) {
        if (!visited[nei]) dfs(nei, adj, visited);
    }
}`,
          Java: `import java.util.List;

public class GraphLesson {
    public static void dfs(int node, List<List<Integer>> adj, boolean[] visited) {
        visited[node] = true;
        for (int nei : adj.get(node)) {
            if (!visited[nei]) dfs(nei, adj, visited);
        }
    }
}`,
          'C#': `using System.Collections.Generic;

public static class GraphLesson {
    public static void Dfs(int node, List<List<int>> adj, bool[] visited) {
        visited[node] = true;
        foreach (int nei in adj[node]) {
            if (!visited[nei]) Dfs(nei, adj, visited);
        }
    }
}`,
          Python: `def dfs(node: int, adj: list[list[int]], visited: set[int]) -> None:
    visited.add(node)
    for nei in adj[node]:
        if nei not in visited:
            dfs(nei, adj, visited)`,
        },
        complexity: {
          bestTime: { notation: 'O(V + E)', reasoning: 'Visits every reachable vertex and edge once.' },
          averageTime: { notation: 'O(V + E)', reasoning: 'Adjacency list traversal scales with vertices plus edges.' },
          worstTime: { notation: 'O(V + E)', reasoning: 'Each edge is inspected at most twice in an undirected graph.' },
          auxiliarySpace: { notation: 'O(V)', reasoning: 'Visited set and recursion/queue hold up to V vertices.' },
          totalSpace: { notation: 'O(V + E)', reasoning: 'Adjacency list plus visited tracking.' },
        },
        commonMistakes: [
          'Forgetting to mark a node visited *when enqueuing* in BFS, causing duplicate queue entries.',
        ],
        practiceProblems: [
          {
            title: 'Number of Islands',
            slug: 'number-of-islands',
            difficulty: 'Medium',
            url: 'https://leetcode.com/problems/number-of-islands/',
            relatedConcept: 'Grid DFS / BFS connected components',
            recommendedOrder: 1,
          },
          {
            title: 'Clone Graph',
            slug: 'clone-graph',
            difficulty: 'Medium',
            url: 'https://leetcode.com/problems/clone-graph/',
            relatedConcept: 'Graph traversal with node map',
            recommendedOrder: 2,
          },
        ],
      },
    ],
  },
];
