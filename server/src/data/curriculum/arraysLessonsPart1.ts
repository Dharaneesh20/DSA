import type { RawCurriculumLesson, RawCurriculumTopic } from './types.js';

const ARRAYS_LESSONS_PART_1: RawCurriculumLesson[] = [
  {
    order: 1,
    slug: 'what-is-an-array',
    title: 'What Is an Array?',
    introduction:
      'An array is the foundational linear data structure in computer science: a fixed-size, ordered collection of elements of the same type stored in contiguous memory.',
    conceptExplanation:
      'Every element in an array sits immediately next to its neighbors in memory and is identified by a zero-based integer index. Because all elements share a uniform size and sit side by side, the CPU can jump directly to any position in constant time.\n\nIn static-typed languages like C, C++, Java, and C#, arrays hold homogeneous elements of a declared type. In Python, a `list` behaves as a dynamic array of object references, while the `array` module stores typed primitives.',
    codeExamples: {
      C: `#include <stdio.h>

int main(void) {
    int scores[4] = {10, 25, 40, 55};
    printf("First: %d, Third: %d\\n", scores[0], scores[2]);
    return 0;
}`,
      'C++': `#include <iostream>
#include <array>

int main() {
    std::array<int, 4> scores = {10, 25, 40, 55};
    std::cout << "First: " << scores[0] << ", Third: " << scores[2] << "\\n";
    return 0;
}`,
      Java: `public class Main {
    public static void main(String[] args) {
        int[] scores = {10, 25, 40, 55};
        System.out.println("First: " + scores[0] + ", Third: " + scores[2]);
    }
}`,
      'C#': `using System;

class Program {
    static void Main() {
        int[] scores = { 10, 25, 40, 55 };
        Console.WriteLine($"First: {scores[0]}, Third: {scores[2]}");
    }
}`,
      Python: `scores = [10, 25, 40, 55]
print(f"First: {scores[0]}, Third: {scores[2]}")`,
    },
    complexity: {
      bestTime: {
        notation: 'O(1)',
        reasoning: 'Reading a known index performs a single address calculation regardless of array length.',
      },
      averageTime: {
        notation: 'O(1)',
        reasoning: 'Random access by index always takes one arithmetic offset plus one memory load.',
      },
      worstTime: {
        notation: 'O(1)',
        reasoning: 'Direct indexing never loops or branches based on the number of elements n.',
      },
      auxiliarySpace: {
        notation: 'O(1)',
        reasoning: 'Reading an element by index requires no extra working memory beyond a register.',
      },
      totalSpace: {
        notation: 'O(n)',
        reasoning: 'Storing n elements requires memory proportional to n times the element size.',
      },
    },
    commonMistakes: [
      'Using 1-based indexing instead of 0-based indexing (the last valid index is n - 1, not n).',
      'Assuming Python lists and C arrays have identical memory layout (Python lists store pointers to objects).',
      'Forgetting to check array bounds before accessing an index.',
    ],
    practiceProblems: [
      {
        title: 'Build Array from Permutation',
        slug: 'build-array-from-permutation',
        difficulty: 'Easy',
        url: 'https://leetcode.com/problems/build-array-from-permutation/',
        relatedConcept: 'Zero-based indexing and element mapping',
        recommendedOrder: 1,
      },
      {
        title: 'Concatenation of Array',
        slug: 'concatenation-of-array',
        difficulty: 'Easy',
        url: 'https://leetcode.com/problems/concatenation-of-array/',
        relatedConcept: 'Fixed-size array allocation and index offsets',
        recommendedOrder: 2,
      },
    ],
  },
  {
    order: 2,
    slug: 'why-arrays-exist',
    title: 'Why Do Arrays Exist?',
    introduction:
      'Before choosing any advanced structure, you need to understand what hardware and algorithmic problems arrays solve better than anything else.',
    conceptExplanation:
      'Arrays exist to give programs **O(1) random access** and **CPU cache locality**. Modern processors fetch memory in cache lines (typically 64 bytes). Because array elements are contiguous, iterating sequentially loads multiple upcoming elements into L1/L2 cache in a single fetch.\n\nWithout arrays, every lookup would require following pointers (like a linked list in O(n) time) and jumping across scattered heap addresses, causing frequent cache misses.',
    codeExamples: {
      C: `#include <stdio.h>

int sumContiguous(const int *arr, int n) {
    int sum = 0;
    for (int i = 0; i < n; i++) {
        sum += arr[i];
    }
    return sum;
}`,
      'C++': `#include <vector>

int sumContiguous(const std::vector<int>& arr) {
    int sum = 0;
    for (int x : arr) {
        sum += x;
    }
    return sum;
}`,
      Java: `public class ArrayPurpose {
    public static int sumContiguous(int[] arr) {
        int sum = 0;
        for (int x : arr) {
            sum += x;
        }
        return sum;
    }
}`,
      'C#': `public static class ArrayPurpose {
    public static int SumContiguous(int[] arr) {
        int sum = 0;
        foreach (int x in arr) {
            sum += x;
        }
        return sum;
    }
}`,
      Python: `def sum_contiguous(arr: list[int]) -> int:
    total = 0
    for x in arr:
        total += x
    return total`,
    },
    complexity: {
      bestTime: {
        notation: 'O(n)',
        reasoning: 'Summing all elements must visit every element at least once.',
      },
      averageTime: {
        notation: 'O(n)',
        reasoning: 'Sequential traversal touches each of the n elements once, benefiting from cache prefetching.',
      },
      worstTime: {
        notation: 'O(n)',
        reasoning: 'Every element contributes to the sum, so runtime scales linearly with n.',
      },
      auxiliarySpace: {
        notation: 'O(1)',
        reasoning: 'Only a single accumulator variable is maintained during the pass.',
      },
      totalSpace: {
        notation: 'O(n)',
        reasoning: 'The input array occupies n contiguous slots in memory.',
      },
    },
    commonMistakes: [
      'Choosing a linked list when frequent random access by index is required.',
      'Ignoring cache locality when comparing theoretical O(n) operations on arrays vs pointer-based structures.',
    ],
    practiceProblems: [
      {
        title: 'Running Sum of 1d Array',
        slug: 'running-sum-of-1d-array',
        difficulty: 'Easy',
        url: 'https://leetcode.com/problems/running-sum-of-1d-array/',
        relatedConcept: 'Sequential array scan and accumulation',
        recommendedOrder: 1,
      },
    ],
  },
  {
    order: 3,
    slug: 'array-memory-representation',
    title: 'Array Memory Representation',
    introduction:
      'Understanding how an array maps to physical byte addresses explains why indexing is instant and why resizing a static array is expensive.',
    conceptExplanation:
      'An array of $n$ elements of size $S$ bytes starting at base address $B$ places element $i$ at:\n\n$$\\text{Address}(i) = B + (i \\times S)$$\n\nFor example, if an integer array starts at address `1000` and each `int` is `4` bytes, `arr[0]` is at `1000`, `arr[1]` is at `1004`, and `arr[2]` is at `1008`. Because this is a single multiply-and-add instruction, access time does not depend on $n$.',
    codeExamples: {
      C: `#include <stdio.h>

int main(void) {
    int arr[3] = {10, 20, 30};
    for (int i = 0; i < 3; i++) {
        printf("arr[%d] = %d at %p\\n", i, arr[i], (void*)&arr[i]);
    }
    return 0;
}`,
      'C++': `#include <iostream>

int main() {
    int arr[3] = {10, 20, 30};
    for (int i = 0; i < 3; i++) {
        std::cout << "arr[" << i << "] = " << arr[i] << " at " << &arr[i] << "\\n";
    }
    return 0;
}`,
      Java: `public class MemoryLayout {
    public static void main(String[] args) {
        int[] arr = {10, 20, 30};
        // Java abstracts raw addresses, but elements remain contiguous in heap memory
        for (int i = 0; i < arr.length; i++) {
            System.out.println("arr[" + i + "] = " + arr[i]);
        }
    }
}`,
      'C#': `using System;

class MemoryLayout {
    static void Main() {
        int[] arr = { 10, 20, 30 };
        for (int i = 0; i < arr.Length; i++) {
            Console.WriteLine($"arr[{i}] = {arr[i]}");
        }
    }
}`,
      Python: `import array

# Typed contiguous C-style integer array in Python
arr = array.array('i', [10, 20, 30])
for i, val in enumerate(arr):
    print(f"arr[{i}] = {val}, itemsize = {arr.itemsize} bytes")`,
    },
    complexity: {
      bestTime: {
        notation: 'O(1)',
        reasoning: 'Computing Base + i * Size takes constant CPU cycles for any index i.',
      },
      averageTime: {
        notation: 'O(1)',
        reasoning: 'Offset arithmetic is independent of array length.',
      },
      worstTime: {
        notation: 'O(1)',
        reasoning: 'No search or pointer chasing is needed to locate index i.',
      },
      auxiliarySpace: {
        notation: 'O(1)',
        reasoning: 'Address calculation uses only constant temporary registers.',
      },
      totalSpace: {
        notation: 'O(n)',
        reasoning: 'Total allocated bytes equal n * sizeof(element).',
      },
    },
    commonMistakes: [
      'Confusing byte offsets with element offsets in pointer arithmetic (C/C++ scales pointer + 1 by sizeof(*ptr)).',
      'Assuming a fixed-size array can grow in place without allocating a new contiguous block.',
    ],
    practiceProblems: [
      {
        title: 'Concatenation of Array',
        slug: 'concatenation-of-array',
        difficulty: 'Easy',
        url: 'https://leetcode.com/problems/concatenation-of-array/',
        relatedConcept: 'Index offset mapping across contiguous memory',
        recommendedOrder: 1,
      },
    ],
  },
  {
    order: 4,
    slug: 'array-indexing',
    title: 'Indexing',
    introduction:
      'Indexing is the superpower of arrays: reading or writing any valid position `arr[i]` in a single step.',
    conceptExplanation:
      'Valid indices in an array of length $n$ range from `0` to `n - 1`. Attempting to read or write outside `[0, n - 1]` causes undefined behavior in C/C++, throws `IndexOutOfBoundsException` / `IndexOutOfRangeException` in Java/C#, or raises `IndexError` in Python.\n\nNote that Python also supports negative indices (`arr[-1]` for the last element), which internally translate to `n + index`.',
    codeExamples: {
      C: `#include <stdbool.h>

bool safeGet(const int *arr, int n, int index, int *out) {
    if (index < 0 || index >= n) return false;
    *out = arr[index];
    return true;
}`,
      'C++': `#include <optional>
#include <vector>

std::optional<int> safeGet(const std::vector<int>& arr, int index) {
    if (index < 0 || index >= static_cast<int>(arr.size())) return std::nullopt;
    return arr[index];
}`,
      Java: `public class SafeIndexing {
    public static Integer safeGet(int[] arr, int index) {
        if (index < 0 || index >= arr.length) return null;
        return arr[index];
    }
}`,
      'C#': `public static class SafeIndexing {
    public static int? SafeGet(int[] arr, int index) {
        if (index < 0 || index >= arr.Length) return null;
        return arr[index];
    }
}`,
      Python: `def safe_get(arr: list[int], index: int) -> int | None:
    if index < 0 or index >= len(arr):
        return None
    return arr[index]`,
    },
    complexity: {
      bestTime: {
        notation: 'O(1)',
        reasoning: 'Bounds check + direct index lookup executes in constant time.',
      },
      averageTime: {
        notation: 'O(1)',
        reasoning: 'Every valid index is reached in a single offset calculation.',
      },
      worstTime: {
        notation: 'O(1)',
        reasoning: 'Both out-of-bounds rejection and valid lookup execute a fixed number of operations.',
      },
      auxiliarySpace: {
        notation: 'O(1)',
        reasoning: 'No extra data structures are allocated.',
      },
      totalSpace: {
        notation: 'O(n)',
        reasoning: 'The underlying array stores n elements.',
      },
    },
    commonMistakes: [
      'Off-by-one error: checking `index <= n` instead of `index < n`.',
      'Forgetting negative index validation in languages where negative indices crash or wrap unexpectedly.',
    ],
    practiceProblems: [
      {
        title: 'Build Array from Permutation',
        slug: 'build-array-from-permutation',
        difficulty: 'Easy',
        url: 'https://leetcode.com/problems/build-array-from-permutation/',
        relatedConcept: 'Nested indexing arr[arr[i]]',
        recommendedOrder: 1,
      },
    ],
  },
  {
    order: 5,
    slug: 'array-traversal',
    title: 'Traversal',
    introduction:
      'Traversal means visiting every element of an array systematically—forward, backward, or with a custom step.',
    conceptExplanation:
      'A linear traversal visits indices `0, 1, ..., n - 1` (or in reverse `n - 1, ..., 0`). Almost every array algorithm—searching, counting, transforming, or validating—builds on a clean traversal loop.',
    codeExamples: {
      C: `#include <stdio.h>

void printReverse(const int *arr, int n) {
    for (int i = n - 1; i >= 0; i--) {
        printf("%d ", arr[i]);
    }
    printf("\\n");
}`,
      'C++': `#include <iostream>
#include <vector>

void printReverse(const std::vector<int>& arr) {
    for (int i = static_cast<int>(arr.size()) - 1; i >= 0; i--) {
        std::cout << arr[i] << " ";
    }
    std::cout << "\\n";
}`,
      Java: `public class Traversal {
    public static void printReverse(int[] arr) {
        for (int i = arr.length - 1; i >= 0; i--) {
            System.out.print(arr[i] + " ");
        }
        System.out.println();
    }
}`,
      'C#': `using System;

public static class Traversal {
    public static void PrintReverse(int[] arr) {
        for (int i = arr.Length - 1; i >= 0; i--) {
            Console.Write(arr[i] + " ");
        }
        Console.WriteLine();
    }
}`,
      Python: `def print_reverse(arr: list[int]) -> None:
    for i in range(len(arr) - 1, -1, -1):
        print(arr[i], end=" ")
    print()`,
    },
    complexity: {
      bestTime: {
        notation: 'O(n)',
        reasoning: 'Full traversal always visits all n elements.',
      },
      averageTime: {
        notation: 'O(n)',
        reasoning: 'Each of the n indices is processed once in O(1) per step.',
      },
      worstTime: {
        notation: 'O(n)',
        reasoning: 'Loop runs exactly n iterations.',
      },
      auxiliarySpace: {
        notation: 'O(1)',
        reasoning: 'Only a loop index variable is used.',
      },
      totalSpace: {
        notation: 'O(n)',
        reasoning: 'Input array holds n elements.',
      },
    },
    commonMistakes: [
      'Using an unsigned loop counter (`size_t`) when counting down to 0, causing underflow when `i--` wraps below 0.',
      'Mutating array length while iterating forward without adjusting the index.',
    ],
    practiceProblems: [
      {
        title: 'Running Sum of 1d Array',
        slug: 'running-sum-of-1d-array',
        difficulty: 'Easy',
        url: 'https://leetcode.com/problems/running-sum-of-1d-array/',
        relatedConcept: 'Single-pass forward traversal',
        recommendedOrder: 1,
      },
    ],
  },
  {
    order: 6,
    slug: 'array-insertion',
    title: 'Insertion',
    introduction:
      'Inserting an element into an array requires preserving contiguous order, which means shifting elements when inserting at the front or middle.',
    conceptExplanation:
      'Appending at the end of a dynamic array with spare capacity takes $O(1)$ amortized time. However, inserting at index $k$ requires shifting elements `k .. n - 1` one position to the right so no data is overwritten.\n\nAlways shift from **right to left** (`i = n` down to `k + 1`) so you do not overwrite elements before moving them.',
    codeExamples: {
      C: `// Assumes arr has capacity >= n + 1
void insertAt(int *arr, int *n, int index, int value) {
    for (int i = *n; i > index; i--) {
        arr[i] = arr[i - 1];
    }
    arr[index] = value;
    (*n)++;
}`,
      'C++': `#include <vector>

void insertAt(std::vector<int>& arr, int index, int value) {
    arr.push_back(0);
    for (int i = static_cast<int>(arr.size()) - 1; i > index; i--) {
        arr[i] = arr[i - 1];
    }
    arr[index] = value;
}`,
      Java: `public class ArrayInsert {
    // Returns a new array with value inserted at index
    public static int[] insertAt(int[] arr, int index, int value) {
        int[] result = new int[arr.length + 1];
        for (int i = 0; i < index; i++) result[i] = arr[i];
        result[index] = value;
        for (int i = index; i < arr.length; i++) result[i + 1] = arr[i];
        return result;
    }
}`,
      'C#': `public static class ArrayInsert {
    public static int[] InsertAt(int[] arr, int index, int value) {
        int[] result = new int[arr.Length + 1];
        for (int i = 0; i < index; i++) result[i] = arr[i];
        result[index] = value;
        for (int i = index; i < arr.Length; i++) result[i + 1] = arr[i];
        return result;
    }
}`,
      Python: `def insert_at(arr: list[int], index: int, value: int) -> None:
    arr.append(0)
    for i in range(len(arr) - 1, index, -1):
        arr[i] = arr[i - 1]
    arr[index] = value`,
    },
    complexity: {
      bestTime: {
        notation: 'O(1)',
        reasoning: 'Inserting at the end (index = n) with available capacity requires zero shifts.',
      },
      averageTime: {
        notation: 'O(n)',
        reasoning: 'Inserting at a random position shifts n / 2 elements on average.',
      },
      worstTime: {
        notation: 'O(n)',
        reasoning: 'Inserting at index 0 shifts all n elements right by one slot.',
      },
      auxiliarySpace: {
        notation: 'O(1) in-place / O(n) new array',
        reasoning: 'In-place shifting uses O(1) extra space; fixed-size languages allocating a larger array use O(n).',
      },
      totalSpace: {
        notation: 'O(n)',
        reasoning: 'Resulting array holds n + 1 elements.',
      },
    },
    commonMistakes: [
      'Shifting left-to-right during insertion, which duplicates `arr[index]` across the rest of the array.',
      'Inserting into a fixed-size C/Java array without checking capacity first.',
    ],
    practiceProblems: [
      {
        title: 'Duplicate Zeros',
        slug: 'duplicate-zeros',
        difficulty: 'Easy',
        url: 'https://leetcode.com/problems/duplicate-zeros/',
        relatedConcept: 'Right-to-left shifting without overwriting',
        recommendedOrder: 1,
      },
    ],
  },
  {
    order: 7,
    slug: 'array-deletion',
    title: 'Deletion',
    introduction:
      'Deleting an element at a specific index leaves a gap that must be closed by shifting subsequent elements left.',
    conceptExplanation:
      'To delete the element at index $k$ while preserving order, copy `arr[i + 1]` into `arr[i]` for `i = k` up to `n - 2`, then decrement the logical length `n`. Unlike insertion, deletion shifts **left to right**.\n\nIf order does *not* matter, you can delete in $O(1)$ by overwriting `arr[k]` with `arr[n - 1]` and shrinking `n`.',
    codeExamples: {
      C: `void deleteAt(int *arr, int *n, int index) {
    for (int i = index; i < *n - 1; i++) {
        arr[i] = arr[i + 1];
    }
    (*n)--;
}`,
      'C++': `#include <vector>

void deleteAt(std::vector<int>& arr, int index) {
    for (int i = index; i + 1 < static_cast<int>(arr.size()); i++) {
        arr[i] = arr[i + 1];
    }
    arr.pop_back();
}`,
      Java: `public class ArrayDelete {
    public static int[] deleteAt(int[] arr, int index) {
        int[] result = new int[arr.length - 1];
        for (int i = 0; i < index; i++) result[i] = arr[i];
        for (int i = index + 1; i < arr.length; i++) result[i - 1] = arr[i];
        return result;
    }
}`,
      'C#': `public static class ArrayDelete {
    public static int[] DeleteAt(int[] arr, int index) {
        int[] result = new int[arr.Length - 1];
        for (int i = 0; i < index; i++) result[i] = arr[i];
        for (int i = index + 1; i < arr.Length; i++) result[i - 1] = arr[i];
        return result;
    }
}`,
      Python: `def delete_at(arr: list[int], index: int) -> None:
    for i in range(index, len(arr) - 1):
        arr[i] = arr[i + 1]
    arr.pop()`,
    },
    complexity: {
      bestTime: {
        notation: 'O(1)',
        reasoning: 'Deleting the last element (index = n - 1) requires zero shifts.',
      },
      averageTime: {
        notation: 'O(n)',
        reasoning: 'Deleting from a random index shifts roughly n / 2 elements left.',
      },
      worstTime: {
        notation: 'O(n)',
        reasoning: 'Deleting index 0 shifts all n - 1 remaining elements.',
      },
      auxiliarySpace: {
        notation: 'O(1) in-place / O(n) new array',
        reasoning: 'In-place shifting only uses a loop counter; allocating a smaller copy takes O(n).',
      },
      totalSpace: {
        notation: 'O(n)',
        reasoning: 'Stores n - 1 remaining elements.',
      },
    },
    commonMistakes: [
      'Accessing `arr[i + 1]` when `i == n - 1` (off-by-one out-of-bounds read).',
      'Forgetting to decrement the logical size or pop the trailing duplicate slot.',
    ],
    practiceProblems: [
      {
        title: 'Remove Element',
        slug: 'remove-element',
        difficulty: 'Easy',
        url: 'https://leetcode.com/problems/remove-element/',
        relatedConcept: 'In-place element removal without O(n²) shifting',
        recommendedOrder: 1,
      },
    ],
  },
  {
    order: 8,
    slug: 'array-searching',
    title: 'Searching',
    introduction:
      'Searching an array depends critically on whether the data is unsorted (Linear Search) or sorted (Binary Search).',
    conceptExplanation:
      'On an **unsorted** array, you must inspect elements sequentially (**Linear Search**, $O(n)$) because the target could be anywhere.\n\nOn a **sorted** array, **Binary Search** compares the middle element to the target and discards half of the remaining search space on every step, achieving $O(\\log n)$ time.',
    codeExamples: {
      C: `int binarySearch(const int *arr, int n, int target) {
    int left = 0, right = n - 1;
    while (left <= right) {
        int mid = left + (right - left) / 2;
        if (arr[mid] == target) return mid;
        if (arr[mid] < target) left = mid + 1;
        else right = mid - 1;
    }
    return -1;
}`,
      'C++': `#include <vector>

int binarySearch(const std::vector<int>& arr, int target) {
    int left = 0, right = static_cast<int>(arr.size()) - 1;
    while (left <= right) {
        int mid = left + (right - left) / 2;
        if (arr[mid] == target) return mid;
        if (arr[mid] < target) left = mid + 1;
        else right = mid - 1;
    }
    return -1;
}`,
      Java: `public class ArraySearch {
    public static int binarySearch(int[] arr, int target) {
        int left = 0, right = arr.length - 1;
        while (left <= right) {
            int mid = left + (right - left) / 2;
            if (arr[mid] == target) return mid;
            if (arr[mid] < target) left = mid + 1;
            else right = mid - 1;
        }
        return -1;
    }
}`,
      'C#': `public static class ArraySearch {
    public static int BinarySearch(int[] arr, int target) {
        int left = 0, right = arr.Length - 1;
        while (left <= right) {
            int mid = left + (right - left) / 2;
            if (arr[mid] == target) return mid;
            if (arr[mid] < target) left = mid + 1;
            else right = mid - 1;
        }
        return -1;
    }
}`,
      Python: `def binary_search(arr: list[int], target: int) -> int:
    left, right = 0, len(arr) - 1
    while left <= right:
        mid = left + (right - left) // 2
        if arr[mid] == target:
            return mid
        if arr[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    return -1`,
    },
    complexity: {
      bestTime: {
        notation: 'O(1)',
        reasoning: 'Binary search finds the target on the first midpoint check if it sits at the center.',
      },
      averageTime: {
        notation: 'O(log n)',
        reasoning: 'Each comparison halves the search interval, taking at most log2(n) steps on average.',
      },
      worstTime: {
        notation: 'O(log n)',
        reasoning: 'Even when the target is absent, the interval shrinks by half until left > right.',
      },
      auxiliarySpace: {
        notation: 'O(1)',
        reasoning: 'Iterative binary search only stores left, right, and mid pointers.',
      },
      totalSpace: {
        notation: 'O(n)',
        reasoning: 'The sorted input array occupies n elements.',
      },
    },
    commonMistakes: [
      'Running Binary Search on an unsorted array without sorting first.',
      'Computing `(left + right) / 2` in C/C++/Java/C#, which can overflow `int` for large indices; use `left + (right - left) / 2`.',
      'Using `while (left < right)` when returning inside the loop, skipping the final single-element check.',
    ],
    practiceProblems: [
      {
        title: 'Binary Search',
        slug: 'binary-search',
        difficulty: 'Easy',
        url: 'https://leetcode.com/problems/binary-search/',
        relatedConcept: 'Iterative binary search on a sorted array',
        recommendedOrder: 1,
      },
      {
        title: 'Search Insert Position',
        slug: 'search-insert-position',
        difficulty: 'Easy',
        url: 'https://leetcode.com/problems/search-insert-position/',
        relatedConcept: 'Lower-bound binary search',
        recommendedOrder: 2,
      },
    ],
  },
];

export const ARRAYS_CURRICULUM_PART_1: RawCurriculumTopic = {
  slug: 'arrays',
  title: 'Arrays & Contiguous Memory',
  description:
    'Master the foundational linear data structure from memory layout and basic operations to two pointers, sliding window, and prefix sums.',
  lessons: ARRAYS_LESSONS_PART_1,
};
