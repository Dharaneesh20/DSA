import type { RawCurriculumLesson } from './types.js';

export const ARRAYS_LESSONS_PART_2: RawCurriculumLesson[] = [
  {
    order: 9,
    slug: 'array-updating',
    title: 'Updating Elements',
    introduction:
      'Updating an element at a known index is an $O(1)$ operation, while conditional bulk updates require a linear scan.',
    conceptExplanation:
      'Direct assignment `arr[i] = newValue` overwrites the memory slot at $B + i \\times S$ in constant time. When updating elements matching a condition (such as replacing values or applying in-place transformations), you traverse the array in $O(n)$ time with $O(1)$ auxiliary space.',
    codeExamples: {
      C: `#include <stdbool.h>

bool updateAt(int *arr, int n, int index, int newValue) {
    if (index < 0 || index >= n) return false;
    arr[index] = newValue;
    return true;
}`,
      'C++': `#include <vector>

bool updateAt(std::vector<int>& arr, int index, int newValue) {
    if (index < 0 || index >= static_cast<int>(arr.size())) return false;
    arr[index] = newValue;
    return true;
}`,
      Java: `public class ArrayUpdate {
    public static boolean updateAt(int[] arr, int index, int newValue) {
        if (index < 0 || index >= arr.length) return false;
        arr[index] = newValue;
        return true;
    }
}`,
      'C#': `public static class ArrayUpdate {
    public static bool UpdateAt(int[] arr, int index, int newValue) {
        if (index < 0 || index >= arr.Length) return false;
        arr[index] = newValue;
        return true;
    }
}`,
      Python: `def update_at(arr: list[int], index: int, new_value: int) -> bool:
    if index < 0 or index >= len(arr):
        return False
    arr[index] = new_value
    return True`,
    },
    complexity: {
      bestTime: {
        notation: 'O(1)',
        reasoning: 'Writing to a known index computes the address directly.',
      },
      averageTime: {
        notation: 'O(1)',
        reasoning: 'Direct index update always performs one bounds check and one write.',
      },
      worstTime: {
        notation: 'O(1)',
        reasoning: 'Independent of array length n.',
      },
      auxiliarySpace: {
        notation: 'O(1)',
        reasoning: 'Modifies the existing slot in place without extra memory.',
      },
      totalSpace: {
        notation: 'O(n)',
        reasoning: 'The array stores n elements.',
      },
    },
    commonMistakes: [
      'Mutating an array in place when callers still expect the original snapshot.',
      'Skipping bounds validation before writing to `arr[index]`.',
    ],
    practiceProblems: [
      {
        title: 'Replace Elements with Greatest Element on Right Side',
        slug: 'replace-elements-with-greatest-element-on-right-side',
        difficulty: 'Easy',
        url: 'https://leetcode.com/problems/replace-elements-with-greatest-element-on-right-side/',
        relatedConcept: 'In-place right-to-left array update',
        recommendedOrder: 1,
      },
    ],
  },
  {
    order: 10,
    slug: 'reversing-an-array',
    title: 'Reversing an Array',
    introduction:
      'Reversing an array in place swaps symmetric pairs from the outside in until the pointers meet.',
    conceptExplanation:
      'Initialize `left = 0` and `right = n - 1`. While `left < right`, swap `arr[left]` and `arr[right]`, then move `left++` and `right--`. This performs $\\lfloor n / 2 \\rfloor$ swaps and avoids allocating a second array.\n\nIn-place reversal is also a key building block for **array rotation** (the 3-reversal trick).',
    codeExamples: {
      C: `void reverseArray(int *arr, int n) {
    int left = 0, right = n - 1;
    while (left < right) {
        int tmp = arr[left];
        arr[left] = arr[right];
        arr[right] = tmp;
        left++;
        right--;
    }
}`,
      'C++': `#include <utility>
#include <vector>

void reverseArray(std::vector<int>& arr) {
    int left = 0, right = static_cast<int>(arr.size()) - 1;
    while (left < right) {
        std::swap(arr[left], arr[right]);
        left++;
        right--;
    }
}`,
      Java: `public class ReverseArray {
    public static void reverse(int[] arr) {
        int left = 0, right = arr.length - 1;
        while (left < right) {
            int tmp = arr[left];
            arr[left] = arr[right];
            arr[right] = tmp;
            left++;
            right--;
        }
    }
}`,
      'C#': `public static class ReverseArray {
    public static void Reverse(int[] arr) {
        int left = 0, right = arr.Length - 1;
        while (left < right) {
            (arr[left], arr[right]) = (arr[right], arr[left]);
            left++;
            right--;
        }
    }
}`,
      Python: `def reverse_array(arr: list[int]) -> None:
    left, right = 0, len(arr) - 1
    while left < right:
        arr[left], arr[right] = arr[right], arr[left]
        left += 1
        right -= 1`,
    },
    complexity: {
      bestTime: {
        notation: 'O(n)',
        reasoning: 'Even on an already-symmetric array, the algorithm performs n / 2 iterations.',
      },
      averageTime: {
        notation: 'O(n)',
        reasoning: 'Each of the n / 2 swaps takes constant time.',
      },
      worstTime: {
        notation: 'O(n)',
        reasoning: 'Always executes floor(n / 2) swaps.',
      },
      auxiliarySpace: {
        notation: 'O(1)',
        reasoning: 'Swaps elements in place using only two index pointers and one temporary value.',
      },
      totalSpace: {
        notation: 'O(n)',
        reasoning: 'Input array holds n elements.',
      },
    },
    commonMistakes: [
      'Looping `i` from `0` to `n - 1` and swapping `arr[i]` with `arr[n - 1 - i]`, which reverses the array twice back to the original!',
      'Using `arr[::-1]` in Python when $O(1)$ in-place space is required (`arr[::-1]` allocates a new list).',
    ],
    practiceProblems: [
      {
        title: 'Reverse String',
        slug: 'reverse-string',
        difficulty: 'Easy',
        url: 'https://leetcode.com/problems/reverse-string/',
        relatedConcept: 'In-place two-pointer swap',
        recommendedOrder: 1,
      },
      {
        title: 'Rotate Array',
        slug: 'rotate-array',
        difficulty: 'Medium',
        url: 'https://leetcode.com/problems/rotate-array/',
        relatedConcept: 'Three-step subarray reversal',
        recommendedOrder: 2,
      },
    ],
  },
  {
    order: 11,
    slug: 'finding-min-max',
    title: 'Finding Minimum and Maximum',
    introduction:
      'Finding the extreme values in an unsorted array teaches single-pass state tracking and proper initialization.',
    conceptExplanation:
      'Initialize `minVal` and `maxVal` to `arr[0]` (never to `0`!), then scan `i = 1 .. n - 1` updating both whenever a smaller or larger value is seen. This guarantees correctness even when all numbers in the array are negative.',
    codeExamples: {
      C: `void findMinMax(const int *arr, int n, int *outMin, int *outMax) {
    int minVal = arr[0], maxVal = arr[0];
    for (int i = 1; i < n; i++) {
        if (arr[i] < minVal) minVal = arr[i];
        if (arr[i] > maxVal) maxVal = arr[i];
    }
    *outMin = minVal;
    *outMax = maxVal;
}`,
      'C++': `#include <utility>
#include <vector>

std::pair<int, int> findMinMax(const std::vector<int>& arr) {
    int minVal = arr[0], maxVal = arr[0];
    for (size_t i = 1; i < arr.size(); i++) {
        if (arr[i] < minVal) minVal = arr[i];
        if (arr[i] > maxVal) maxVal = arr[i];
    }
    return {minVal, maxVal};
}`,
      Java: `public class MinMaxFinder {
    public static int[] findMinMax(int[] arr) {
        int minVal = arr[0], maxVal = arr[0];
        for (int i = 1; i < arr.length; i++) {
            if (arr[i] < minVal) minVal = arr[i];
            if (arr[i] > maxVal) maxVal = arr[i];
        }
        return new int[] { minVal, maxVal };
    }
}`,
      'C#': `public static class MinMaxFinder {
    public static (int Min, int Max) FindMinMax(int[] arr) {
        int minVal = arr[0], maxVal = arr[0];
        for (int i = 1; i < arr.Length; i++) {
            if (arr[i] < minVal) minVal = arr[i];
            if (arr[i] > maxVal) maxVal = arr[i];
        }
        return (minVal, maxVal);
    }
}`,
      Python: `def find_min_max(arr: list[int]) -> tuple[int, int]:
    min_val = max_val = arr[0]
    for x in arr[1:]:
        if x < min_val:
            min_val = x
        if x > max_val:
            max_val = x
    return min_val, max_val`,
    },
    complexity: {
      bestTime: {
        notation: 'O(n)',
        reasoning: 'In an unsorted array, every element must be inspected at least once to be sure none is smaller or larger.',
      },
      averageTime: {
        notation: 'O(n)',
        reasoning: 'Single linear pass with 2 comparisons per element (or 1.5n with pairwise comparison).',
      },
      worstTime: {
        notation: 'O(n)',
        reasoning: 'Always scans all n - 1 remaining elements.',
      },
      auxiliarySpace: {
        notation: 'O(1)',
        reasoning: 'Tracks only minVal and maxVal scalars.',
      },
      totalSpace: {
        notation: 'O(n)',
        reasoning: 'Input array stores n elements.',
      },
    },
    commonMistakes: [
      'Initializing `minVal = 0` or `maxVal = 0`, which fails on arrays of all negative numbers like `[-5, -2, -9]`.',
      'Not handling an empty array before reading `arr[0]`.',
    ],
    practiceProblems: [
      {
        title: 'Best Time to Buy and Sell Stock',
        slug: 'best-time-to-buy-and-sell-stock',
        difficulty: 'Easy',
        url: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/',
        relatedConcept: 'Tracking running minimum while scanning for maximum profit',
        recommendedOrder: 1,
      },
    ],
  },
  {
    order: 12,
    slug: 'finding-duplicates',
    title: 'Finding Duplicates',
    introduction:
      'Detecting duplicate values highlights the classic time-space tradeoff between nested loops, sorting, and hash sets.',
    conceptExplanation:
      'Comparing every pair takes $O(n^2)$ time and $O(1)$ space. Sorting first takes $O(n \\log n)$ time and $O(1)$ or $O(\\log n)$ space, placing duplicates next to each other. Using a **Hash Set** checks membership in $O(1)$ average time, giving $O(n)$ total time at the cost of $O(n)$ extra space.',
    codeExamples: {
      C: `#include <stdbool.h>
#include <stdlib.h>

static int cmpInt(const void *a, const void *b) {
    int va = *(const int *)a, vb = *(const int *)b;
    return (va > vb) - (va < vb);
}

bool containsDuplicateSorted(int *arr, int n) {
    qsort(arr, n, sizeof(int), cmpInt);
    for (int i = 1; i < n; i++) {
        if (arr[i] == arr[i - 1]) return true;
    }
    return false;
}`,
      'C++': `#include <unordered_set>
#include <vector>

bool containsDuplicate(const std::vector<int>& arr) {
    std::unordered_set<int> seen;
    for (int x : arr) {
        if (!seen.insert(x).second) return true;
    }
    return false;
}`,
      Java: `import java.util.HashSet;
import java.util.Set;

public class DuplicateFinder {
    public static boolean containsDuplicate(int[] arr) {
        Set<Integer> seen = new HashSet<>();
        for (int x : arr) {
            if (!seen.add(x)) return true;
        }
        return false;
    }
}`,
      'C#': `using System.Collections.Generic;

public static class DuplicateFinder {
    public static bool ContainsDuplicate(int[] arr) {
        var seen = new HashSet<int>();
        foreach (int x in arr) {
            if (!seen.Add(x)) return true;
        }
        return false;
    }
}`,
      Python: `def contains_duplicate(arr: list[int]) -> bool:
    seen: set[int] = set()
    for x in arr:
        if x in seen:
            return True
        seen.add(x)
    return False`,
    },
    complexity: {
      bestTime: {
        notation: 'O(1)',
        reasoning: 'Hash-set approach can return true on the second element if arr[0] == arr[1].',
      },
      averageTime: {
        notation: 'O(n)',
        reasoning: 'Each of the n elements performs an O(1) average-case hash set lookup and insert.',
      },
      worstTime: {
        notation: 'O(n) expected (O(n log n) via sorting)',
        reasoning: 'All n elements are inserted if all values are unique.',
      },
      auxiliarySpace: {
        notation: 'O(n)',
        reasoning: 'The hash set stores up to n unique elements in the worst case.',
      },
      totalSpace: {
        notation: 'O(n)',
        reasoning: 'Input array plus up to n elements in the hash set.',
      },
    },
    commonMistakes: [
      'Using an $O(n^2)$ nested loop on large inputs (`n = 10^5`), causing Time Limit Exceeded.',
      'Mutating the input array by sorting in place when the caller requires the original order preserved.',
    ],
    practiceProblems: [
      {
        title: 'Contains Duplicate',
        slug: 'contains-duplicate',
        difficulty: 'Easy',
        url: 'https://leetcode.com/problems/contains-duplicate/',
        relatedConcept: 'Hash-set membership vs sorting',
        recommendedOrder: 1,
      },
      {
        title: 'Find All Duplicates in an Array',
        slug: 'find-all-duplicates-in-an-array',
        difficulty: 'Medium',
        url: 'https://leetcode.com/problems/find-all-duplicates-in-an-array/',
        relatedConcept: 'In-place index-sign marking for O(1) auxiliary space',
        recommendedOrder: 2,
      },
    ],
  },
  {
    order: 13,
    slug: 'two-pointer-technique',
    title: 'Two-Pointer Technique',
    introduction:
      'Two pointers collapse $O(n^2)$ pair or partitioning problems into $O(n)$ linear passes with $O(1)$ extra space.',
    conceptExplanation:
      'Two pointers come in two main flavors:\n1. **Converging pointers** (`left = 0`, `right = n - 1`): ideal for sorted pair-sum (`Two Sum II`) or container problems.\n2. **Fast & slow pointers** (`read` and `write`): ideal for in-place filtering or deduplicating a sorted array without allocating a second array.',
    codeExamples: {
      C: `int removeDuplicates(int *arr, int n) {
    if (n == 0) return 0;
    int write = 1;
    for (int read = 1; read < n; read++) {
        if (arr[read] != arr[write - 1]) {
            arr[write++] = arr[read];
        }
    }
    return write;
}`,
      'C++': `#include <vector>

int removeDuplicates(std::vector<int>& arr) {
    if (arr.empty()) return 0;
    int write = 1;
    for (size_t read = 1; read < arr.size(); read++) {
        if (arr[read] != arr[write - 1]) {
            arr[write++] = arr[read];
        }
    }
    return write;
}`,
      Java: `public class TwoPointers {
    public static int removeDuplicates(int[] arr) {
        if (arr.length == 0) return 0;
        int write = 1;
        for (int read = 1; read < arr.length; read++) {
            if (arr[read] != arr[write - 1]) {
                arr[write++] = arr[read];
            }
        }
        return write;
    }
}`,
      'C#': `public static class TwoPointers {
    public static int RemoveDuplicates(int[] arr) {
        if (arr.Length == 0) return 0;
        int write = 1;
        for (int read = 1; read < arr.Length; read++) {
            if (arr[read] != arr[write - 1]) {
                arr[write++] = arr[read];
            }
        }
        return write;
    }
}`,
      Python: `def remove_duplicates(arr: list[int]) -> int:
    if not arr:
        return 0
    write = 1
    for read in range(1, len(arr)):
        if arr[read] != arr[write - 1]:
            arr[write] = arr[read]
            write += 1
    return write`,
    },
    complexity: {
      bestTime: {
        notation: 'O(n)',
        reasoning: 'The read pointer must inspect every element in the array once.',
      },
      averageTime: {
        notation: 'O(n)',
        reasoning: 'Both pointers only move forward, totaling at most 2n steps.',
      },
      worstTime: {
        notation: 'O(n)',
        reasoning: 'Single linear pass regardless of duplicate frequency.',
      },
      auxiliarySpace: {
        notation: 'O(1)',
        reasoning: 'Only two integer indices (read and write) are maintained.',
      },
      totalSpace: {
        notation: 'O(n)',
        reasoning: 'Operates directly on the input array of size n.',
      },
    },
    commonMistakes: [
      'Applying converging two-pointer pair sum to an *unsorted* array.',
      'Advancing both `left` and `right` simultaneously when only one pointer should move.',
    ],
    practiceProblems: [
      {
        title: 'Remove Duplicates from Sorted Array',
        slug: 'remove-duplicates-from-sorted-array',
        difficulty: 'Easy',
        url: 'https://leetcode.com/problems/remove-duplicates-from-sorted-array/',
        relatedConcept: 'Fast and slow read/write pointers',
        recommendedOrder: 1,
      },
      {
        title: 'Two Sum II - Input Array Is Sorted',
        slug: 'two-sum-ii-input-array-is-sorted',
        difficulty: 'Medium',
        url: 'https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/',
        relatedConcept: 'Converging left/right pointers',
        recommendedOrder: 2,
      },
      {
        title: 'Container With Most Water',
        slug: 'container-with-most-water',
        difficulty: 'Medium',
        url: 'https://leetcode.com/problems/container-with-most-water/',
        relatedConcept: 'Greedy pointer shrinking',
        recommendedOrder: 3,
      },
    ],
  },
  {
    order: 14,
    slug: 'sliding-window-intro',
    title: 'Sliding Window Introduction',
    introduction:
      'Sliding window maintains a running state over a contiguous subarray `[left, right]` so you never recompute overlapping elements.',
    conceptExplanation:
      'For a fixed window of size $k$, instead of summing $k$ elements for every starting position in $O(n \\cdot k)$ time, add the incoming element `arr[right]` and subtract the outgoing element `arr[right - k]` in $O(1)$ per step.\n\nFor variable-size windows, expand `right` to include elements and shrink `left` while a constraint is violated.',
    codeExamples: {
      C: `double maxAverageSubarray(const int *arr, int n, int k) {
    long long windowSum = 0;
    for (int i = 0; i < k; i++) windowSum += arr[i];
    long long best = windowSum;
    for (int i = k; i < n; i++) {
        windowSum += arr[i] - arr[i - k];
        if (windowSum > best) best = windowSum;
    }
    return (double)best / k;
}`,
      'C++': `#include <algorithm>
#include <vector>

double maxAverageSubarray(const std::vector<int>& arr, int k) {
    long long windowSum = 0;
    for (int i = 0; i < k; i++) windowSum += arr[i];
    long long best = windowSum;
    for (size_t i = k; i < arr.size(); i++) {
        windowSum += arr[i] - arr[i - k];
        best = std::max(best, windowSum);
    }
    return static_cast<double>(best) / k;
}`,
      Java: `public class SlidingWindow {
    public static double maxAverageSubarray(int[] arr, int k) {
        long windowSum = 0;
        for (int i = 0; i < k; i++) windowSum += arr[i];
        long best = windowSum;
        for (int i = k; i < arr.length; i++) {
            windowSum += arr[i] - arr[i - k];
            best = Math.max(best, windowSum);
        }
        return (double) best / k;
    }
}`,
      'C#': `using System;

public static class SlidingWindow {
    public static double MaxAverageSubarray(int[] arr, int k) {
        long windowSum = 0;
        for (int i = 0; i < k; i++) windowSum += arr[i];
        long best = windowSum;
        for (int i = k; i < arr.Length; i++) {
            windowSum += arr[i] - arr[i - k];
            best = Math.Max(best, windowSum);
        }
        return (double)best / k;
    }
}`,
      Python: `def max_average_subarray(arr: list[int], k: int) -> float:
    window_sum = sum(arr[:k])
    best = window_sum
    for i in range(k, len(arr)):
        window_sum += arr[i] - arr[i - k]
        if window_sum > best:
            best = window_sum
    return best / k`,
    },
    complexity: {
      bestTime: {
        notation: 'O(n)',
        reasoning: 'Each element enters and leaves the window at most once.',
      },
      averageTime: {
        notation: 'O(n)',
        reasoning: 'Initial k-element sum plus (n - k) constant-time window slides equals O(n).',
      },
      worstTime: {
        notation: 'O(n)',
        reasoning: 'No nested window recomputation occurs.',
      },
      auxiliarySpace: {
        notation: 'O(1)',
        reasoning: 'Maintains only windowSum and best scalar variables.',
      },
      totalSpace: {
        notation: 'O(n)',
        reasoning: 'Input array stores n elements.',
      },
    },
    commonMistakes: [
      'Recomputing `sum(arr[i : i + k])` inside the loop, degrading complexity from $O(n)$ to $O(n \\cdot k)$.',
      'Using variable sliding window when negative numbers are present (shrinking `left` is no longer monotonic).',
    ],
    practiceProblems: [
      {
        title: 'Maximum Average Subarray I',
        slug: 'maximum-average-subarray-i',
        difficulty: 'Easy',
        url: 'https://leetcode.com/problems/maximum-average-subarray-i/',
        relatedConcept: 'Fixed-size sliding window',
        recommendedOrder: 1,
      },
      {
        title: 'Minimum Size Subarray Sum',
        slug: 'minimum-size-subarray-sum',
        difficulty: 'Medium',
        url: 'https://leetcode.com/problems/minimum-size-subarray-sum/',
        relatedConcept: 'Variable-size sliding window',
        recommendedOrder: 2,
      },
    ],
  },
  {
    order: 15,
    slug: 'prefix-sums',
    title: 'Prefix Sums',
    introduction:
      'Prefix sums precompute cumulative totals so any subarray range sum `[l, r]` can be answered in $O(1)$ time.',
    conceptExplanation:
      'Define `prefix[0] = 0` and `prefix[i + 1] = prefix[i] + arr[i]`. Then the sum of subarray `arr[l .. r]` (inclusive) is:\n\n$$\\text{Sum}(l, r) = \\text{prefix}[r + 1] - \\text{prefix}[l]$$\n\nNotice how the extra leading `0` eliminates edge-case branches when `l == 0`.',
    codeExamples: {
      C: `#include <stdlib.h>

int *buildPrefix(const int *arr, int n) {
    int *prefix = (int *)calloc((size_t)(n + 1), sizeof(int));
    for (int i = 0; i < n; i++) {
        prefix[i + 1] = prefix[i] + arr[i];
    }
    return prefix;
}

int rangeSum(const int *prefix, int l, int r) {
    return prefix[r + 1] - prefix[l];
}`,
      'C++': `#include <vector>

std::vector<int> buildPrefix(const std::vector<int>& arr) {
    std::vector<int> prefix(arr.size() + 1, 0);
    for (size_t i = 0; i < arr.size(); i++) {
        prefix[i + 1] = prefix[i] + arr[i];
    }
    return prefix;
}

int rangeSum(const std::vector<int>& prefix, int l, int r) {
    return prefix[r + 1] - prefix[l];
}`,
      Java: `public class PrefixSums {
    public static int[] buildPrefix(int[] arr) {
        int[] prefix = new int[arr.length + 1];
        for (int i = 0; i < arr.length; i++) {
            prefix[i + 1] = prefix[i] + arr[i];
        }
        return prefix;
    }

    public static int rangeSum(int[] prefix, int l, int r) {
        return prefix[r + 1] - prefix[l];
    }
}`,
      'C#': `public static class PrefixSums {
    public static int[] BuildPrefix(int[] arr) {
        int[] prefix = new int[arr.Length + 1];
        for (int i = 0; i < arr.Length; i++) {
            prefix[i + 1] = prefix[i] + arr[i];
        }
        return prefix;
    }

    public static int RangeSum(int[] prefix, int l, int r) => prefix[r + 1] - prefix[l];
}`,
      Python: `def build_prefix(arr: list[int]) -> list[int]:
    prefix = [0] * (len(arr) + 1)
    for i, val in enumerate(arr):
        prefix[i + 1] = prefix[i] + val
    return prefix

def range_sum(prefix: list[int], l: int, r: int) -> int:
    return prefix[r + 1] - prefix[l]`,
    },
    complexity: {
      bestTime: {
        notation: 'O(n) build / O(1) query',
        reasoning: 'Preprocessing visits each element once; every subsequent range query is one subtraction.',
      },
      averageTime: {
        notation: 'O(n) build / O(1) query',
        reasoning: 'Every range [l, r] takes constant time regardless of range width.',
      },
      worstTime: {
        notation: 'O(n) build / O(1) query',
        reasoning: 'Query time never degrades even for [0, n - 1].',
      },
      auxiliarySpace: {
        notation: 'O(n)',
        reasoning: 'Stores an additional prefix array of length n + 1.',
      },
      totalSpace: {
        notation: 'O(n)',
        reasoning: 'Input array (n) plus prefix array (n + 1).',
      },
    },
    commonMistakes: [
      'Using an n-length prefix array without a leading 0 and forgetting the `l == 0` special case.',
      'Integer overflow in C/C++/Java/C# when summing large 32-bit integers (use 64-bit `long` / `long long`).',
    ],
    practiceProblems: [
      {
        title: 'Range Sum Query - Immutable',
        slug: 'range-sum-query-immutable',
        difficulty: 'Easy',
        url: 'https://leetcode.com/problems/range-sum-query-immutable/',
        relatedConcept: 'O(1) range sum queries with prefix array',
        recommendedOrder: 1,
      },
      {
        title: 'Find Pivot Index',
        slug: 'find-pivot-index',
        difficulty: 'Easy',
        url: 'https://leetcode.com/problems/find-pivot-index/',
        relatedConcept: 'Left sum vs total sum - left sum - arr[i]',
        recommendedOrder: 2,
      },
    ],
  },
  {
    order: 16,
    slug: 'common-array-patterns',
    title: 'Common Array Patterns',
    introduction:
      'Most interview and real-world array problems combine a handful of reusable patterns: Kadane’s algorithm, prefix/suffix products, and in-place state.',
    conceptExplanation:
      '**Kadane’s Algorithm** finds the maximum-sum contiguous subarray in $O(n)$ time by deciding at each index whether to extend the current subarray (`current + x`) or start fresh (`x`).\n\nRecognizing which pattern applies—Two Pointers, Sliding Window, Prefix/Suffix, or Kadane’s—turns unfamiliar array problems into structured derivations.',
    codeExamples: {
      C: `int maxSubarraySum(const int *arr, int n) {
    int current = arr[0], best = arr[0];
    for (int i = 1; i < n; i++) {
        current = (current + arr[i] > arr[i]) ? current + arr[i] : arr[i];
        if (current > best) best = current;
    }
    return best;
}`,
      'C++': `#include <algorithm>
#include <vector>

int maxSubarraySum(const std::vector<int>& arr) {
    int current = arr[0], best = arr[0];
    for (size_t i = 1; i < arr.size(); i++) {
        current = std::max(arr[i], current + arr[i]);
        best = std::max(best, current);
    }
    return best;
}`,
      Java: `public class ArrayPatterns {
    public static int maxSubarraySum(int[] arr) {
        int current = arr[0], best = arr[0];
        for (int i = 1; i < arr.length; i++) {
            current = Math.max(arr[i], current + arr[i]);
            best = Math.max(best, current);
        }
        return best;
    }
}`,
      'C#': `using System;

public static class ArrayPatterns {
    public static int MaxSubarraySum(int[] arr) {
        int current = arr[0], best = arr[0];
        for (int i = 1; i < arr.Length; i++) {
            current = Math.Max(arr[i], current + arr[i]);
            best = Math.Max(best, current);
        }
        return best;
    }
}`,
      Python: `def max_subarray_sum(arr: list[int]) -> int:
    current = best = arr[0]
    for x in arr[1:]:
        current = max(x, current + x)
        best = max(best, current)
    return best`,
    },
    complexity: {
      bestTime: {
        notation: 'O(n)',
        reasoning: 'Kadane’s algorithm performs one pass over all n elements.',
      },
      averageTime: {
        notation: 'O(n)',
        reasoning: 'Each element is processed in O(1) with two max comparisons.',
      },
      worstTime: {
        notation: 'O(n)',
        reasoning: 'Linear scan regardless of negative or positive value distribution.',
      },
      auxiliarySpace: {
        notation: 'O(1)',
        reasoning: 'Maintains only current and best running sums.',
      },
      totalSpace: {
        notation: 'O(n)',
        reasoning: 'Input array stores n elements.',
      },
    },
    commonMistakes: [
      'Initializing `best = 0` in Kadane’s algorithm, which wrongly returns `0` when all elements are negative.',
      'Forgetting that subarrays must be contiguous (unlike subsequences).',
    ],
    practiceProblems: [
      {
        title: 'Maximum Subarray',
        slug: 'maximum-subarray',
        difficulty: 'Medium',
        url: 'https://leetcode.com/problems/maximum-subarray/',
        relatedConcept: 'Kadane’s algorithm',
        recommendedOrder: 1,
      },
      {
        title: 'Product of Array Except Self',
        slug: 'product-of-array-except-self',
        difficulty: 'Medium',
        url: 'https://leetcode.com/problems/product-of-array-except-self/',
        relatedConcept: 'Prefix and suffix product passes',
        recommendedOrder: 2,
      },
    ],
  },
];
