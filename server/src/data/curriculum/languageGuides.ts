import type { KnowledgeLevel, ProgrammingLanguage } from '../../constants/learning.js';

export interface LanguageLevelGuide {
  title: string;
  representation: string;
  progressiveSteps: string[];
  internalWorking: string;
  commonMistakes: string[];
  optimizationTips: string[];
  workedExampleCode?: string;
  workedExampleExplanation?: string;
}

type TopicSlug =
  | 'arrays'
  | 'strings'
  | 'singly-linked-lists'
  | 'doubly-linked-lists'
  | 'circular-linked-lists';

export const LANGUAGE_GUIDES: Record<
  TopicSlug,
  Record<ProgrammingLanguage, Record<KnowledgeLevel, LanguageLevelGuide>>
> = {
  arrays: {
    C: {
      Beginner: {
        title: 'Fixed-Size Arrays in C',
        representation:
          'In C, an array such as `int scores[5]` allocates 5 contiguous `int` slots on the stack (or static/heap memory). Indexing starts at `0`, so valid indices are `0` through `4`.',
        progressiveSteps: [
          'Declare a fixed-size array with `int scores[5] = {10, 20, 30, 40, 50};`.',
          'Access elements in O(1) using `scores[i]`, which computes `base + i * sizeof(int)`.',
          'Pass the array length `n` separately to functions because C arrays decay to pointers.',
        ],
        internalWorking:
          'When `scores` is passed to a function `void printArr(int arr[], int n)`, `arr` decays to `int*` (the address of `scores[0]`). Always pass `n` explicitly.',
        commonMistakes: [
          'Accessing `scores[n]` instead of `scores[n - 1]`, causing undefined behavior.',
          'Using `sizeof(arr) / sizeof(arr[0])` inside a helper function where `arr` has decayed to a pointer.',
        ],
        optimizationTips: [
          'Keep array traversals sequential so the CPU cache prefetcher loads neighboring elements in L1 cache.',
        ],
      },
      Intermediate: {
        title: 'Static vs Heap Arrays & Pointer Arithmetic in C',
        representation:
          'C separates fixed compile-time arrays (`int a[100]`) from heap-allocated resizable buffers (`malloc` / `realloc` / `free`).',
        progressiveSteps: [
          'Allocate dynamic arrays on the heap with `int *arr = malloc(n * sizeof(int));`.',
          'Check `arr != NULL` before dereferencing and `free(arr)` when finished.',
          'Use two-index or pointer-based in-place algorithms (`left`, `right`) to avoid extra heap allocations.',
        ],
        internalWorking:
          '`arr[i]` is syntactic sugar for `*(arr + i)`. Stepping through memory sequentially maximizes spatial locality.',
        commonMistakes: [
          'Forgetting to `free()` heap-allocated buffers or losing the original base pointer before `free()`.',
        ],
        optimizationTips: [
          'Grow dynamic buffers geometrically (doubling capacity with `realloc`) for O(1) amortized append.',
        ],
      },
      Experienced: {
        title: 'Memory Alignment, Restrict & Cache-Line Tuning in C',
        representation:
          'Contiguous C arrays give direct control over alignment, struct-of-arrays layout, and alias-free loops.',
        progressiveSteps: [
          'Prefer Structure-of-Arrays (SoA) over Array-of-Structures (AoS) when scanning a single field.',
          'Use `restrict` pointers where buffers do not overlap so the compiler can auto-vectorize loops.',
          'Minimize branch mispredictions inside tight array scans.',
        ],
        internalWorking:
          'Modern CPUs fetch 64-byte cache lines; sequential `int32_t` scans process 16 elements per cache line miss.',
        commonMistakes: [
          'Calling `realloc` inside a tight loop without exponential capacity growth, degrading to O(n^2).',
        ],
        optimizationTips: [
          'Pre-allocate worst-case capacity once when `n` is bounded to eliminate allocator overhead.',
        ],
      },
    },
    'C++': {
      Beginner: {
        title: 'Arrays & std::vector in C++',
        representation:
          'C++ provides fixed-size `std::array<int, N>` when size is known at compile time and `std::vector<int>` when the array needs to grow dynamically.',
        progressiveSteps: [
          'Create a dynamic array with `std::vector<int> nums = {10, 20, 30, 40};`.',
          'Read its element count with `nums.size()` in O(1) time.',
          'Access elements using `nums[i]` (fast unchecked access) or `nums.at(i)` (bounds-checked).',
        ],
        internalWorking:
          '`std::vector` stores a contiguous heap buffer plus `size` and `capacity`. Calling `push_back` appends in O(1) amortized time.',
        commonMistakes: [
          'Indexing an empty vector or going past `nums.size() - 1`.',
          'Passing `std::vector<int>` by value instead of `const std::vector<int>&`, causing an accidental O(n) copy.',
        ],
        optimizationTips: [
          'Pass read-only vectors by `const std::vector<int>&` to avoid copying.',
        ],
      },
      Intermediate: {
        title: 'In-Place Algorithms & STL Iterators in C++',
        representation:
          '`std::vector` supports random-access iterators (`nums.begin()`, `nums.end()`), enabling STL algorithms like `std::sort`, `std::reverse`, and `std::lower_bound`.',
        progressiveSteps: [
          'Use `nums.reserve(n)` when the final size is known to prevent mid-loop reallocations.',
          'Apply two-pointer and sliding-window patterns with index pairs `left` and `right`.',
          'Use `std::swap(nums[left], nums[right])` for clean in-place swaps.',
        ],
        internalWorking:
          'When `push_back` exceeds `capacity()`, `std::vector` allocates a larger contiguous block (typically 2x), moves elements, and frees the old block.',
        commonMistakes: [
          'Holding iterators or references into a `std::vector` across a `push_back` that triggers reallocation (iterator invalidation).',
        ],
        optimizationTips: [
          'Use `emplace_back` for complex objects and `reserve` before bulk insertions.',
        ],
      },
      Experienced: {
        title: 'Capacity Growth, std::span & Cache Locality in C++',
        representation:
          'C++ separates owning contiguous containers (`std::vector`, `std::array`) from non-owning views (`std::span<const int>`).',
        progressiveSteps: [
          'Accept `std::span<const int>` in read-only helpers so callers can pass `std::vector`, `std::array`, or sub-slices without copying.',
          'Ensure move constructors are `noexcept` so `std::vector` moves rather than copies during reallocation.',
          'Use `std::vector::data()` when interfacing with low-level contiguous APIs.',
        ],
        internalWorking:
          'Contiguous `std::vector<int>` storage achieves full L1 cache-line utilization compared to pointer-heavy node containers.',
        commonMistakes: [
          'Assuming `nums.clear()` frees heap capacity (`clear()` sets size to 0 while keeping capacity).',
        ],
        optimizationTips: [
          'Avoid `std::vector<bool>` in performance-critical bitsets; prefer `std::vector<uint8_t>` or `std::bitset`.',
        ],
      },
    },
    Java: {
      Beginner: {
        title: 'Primitive Arrays & ArrayList in Java',
        representation:
          'Java offers fixed-length arrays (`int[] nums = {10, 20, 30};`) with `.length` and resizable generic lists (`ArrayList<Integer>`) with `.size()`.',
        progressiveSteps: [
          'Declare a fixed array with `int[] nums = new int[5];` or an initializer list.',
          'Read its size using the `nums.length` property (no parentheses).',
          'Access elements safely within `0 <= i < nums.length` to avoid `ArrayIndexOutOfBoundsException`.',
        ],
        internalWorking:
          'Primitive arrays (`int[]`) store 32-bit integers contiguously inside the array object, whereas `ArrayList<Integer>` stores references to boxed `Integer` objects.',
        commonMistakes: [
          'Writing `nums.length()` with parentheses on a Java array (`.length` is a field; `.size()` is for `ArrayList`).',
          'Off-by-one loops (`i <= nums.length`) triggering `ArrayIndexOutOfBoundsException`.',
        ],
        optimizationTips: [
          'Prefer `int[]` over `ArrayList<Integer>` for numeric DP or prefix-sum arrays to avoid autoboxing overhead.',
        ],
      },
      Intermediate: {
        title: 'Dynamic Resizing & Prefix/Sliding Window in Java',
        representation:
          '`ArrayList<E>` wraps a backing `Object[]` buffer that grows by 1.5x when full, giving O(1) amortized `add()`.',
        progressiveSteps: [
          'Initialize `new ArrayList<>(expectedCapacity)` when size is known.',
          'Use `Arrays.sort(nums)` and `Arrays.binarySearch(nums, target)` for sorted-array workflows.',
          'Use `long` for prefix sums when array values can exceed 32-bit `int` bounds.',
        ],
        internalWorking:
          '`Arrays.copyOf` allocates a larger backing array during `ArrayList` growth and copies existing references.',
        commonMistakes: [
          '32-bit `int` overflow when accumulating prefix sums or subarray totals.',
        ],
        optimizationTips: [
          'Use `System.arraycopy` for bulk range shifts.',
        ],
      },
      Experienced: {
        title: 'Memory Layout, Boxing Overhead & Primitive Arrays in Java',
        representation:
          'Java primitive arrays (`int[]`, `long[]`) are flat contiguous blocks on the JVM heap, whereas `Integer[]` adds object-header and pointer-indirection overhead.',
        progressiveSteps: [
          'Eliminate boxing in hot loops by using primitive arrays instead of `List<Integer>`.',
          'Use `Arrays.sort(int[])` (Dual-Pivot Quicksort) vs `Collections.sort` (TimSort) appropriately.',
          'Pre-size `ArrayList` instances to prevent repeated GC pressure from temporary backing arrays.',
        ],
        internalWorking:
          'Sequential access on `int[]` streams contiguous memory through CPU cache lines, whereas `Integer[]` chases heap references.',
        commonMistakes: [
          'Using `Arrays.asList(intArray)` expecting a `List<Integer>`—it produces `List<int[]>`.',
        ],
        optimizationTips: [
          'Reuse scratch `int[]` buffers across sliding-window or merge passes in tight latency paths.',
        ],
      },
    },
    'C#': {
      Beginner: {
        title: 'Arrays & List<T> in C#',
        representation:
          'C# provides fixed-length arrays (`int[] nums = {10, 20, 30};`) with `.Length` and generic resizable lists (`List<int>`) with `.Count`.',
        progressiveSteps: [
          'Declare an array with `int[] nums = new int[5];` or `{ 10, 20, 30 }`.',
          'Check its length with `nums.Length` and iterate from `0` to `nums.Length - 1`.',
          'Use `List<int>` when elements are added or removed dynamically.',
        ],
        internalWorking:
          'Both `int[]` and `List<int>` store value-type `int` elements contiguously in memory without boxing.',
        commonMistakes: [
          'Using `<= nums.Length` in `for` loops, causing `IndexOutOfRangeException`.',
          'Confusing `.Length` (arrays) with `.Count` (`List<T>`).',
        ],
        optimizationTips: [
          'Pass expected capacity to `new List<int>(capacity)` when known.',
        ],
      },
      Intermediate: {
        title: 'Array Patterns, Array.Sort & Span<T> in C#',
        representation:
          '`List<T>` doubles its internal `T[]` capacity on overflow; `Array.Sort` and `Array.Reverse` mutate arrays in place.',
        progressiveSteps: [
          'Use `long` accumulators for prefix sums to prevent `int` overflow.',
          'Use `Array.Sort(nums)` and `Array.BinarySearch(nums, target)` for O(n log n) / O(log n) workflows.',
          'Apply in-place two-pointer swaps using tuple deconstruction `(nums[l], nums[r]) = (nums[r], nums[l]);`.',
        ],
        internalWorking:
          '`List<T>` maintains a contiguous `T[] _items` array and `_size` counter.',
        commonMistakes: [
          'Mutating a `List<T>` inside a `foreach` loop, which throws `InvalidOperationException`.',
        ],
        optimizationTips: [
          'Use `Span<int>` or `ReadOnlySpan<int>` to slice arrays without allocating new subarrays.',
        ],
      },
      Experienced: {
        title: 'Zero-Allocation Slicing with Span<T> & ArrayPool in C#',
        representation:
          'C# supports `Span<T>` for stack-only zero-allocation slices over arrays and `CollectionsMarshal.AsSpan(list)` for direct buffer access.',
        progressiveSteps: [
          'Replace `subarray` allocations with `nums.AsSpan(start, length)`.',
          'Use `ArrayPool<int>.Shared` for large temporary scratch buffers to reduce GC Gen2 collections.',
          'Keep hot loops free of LINQ allocations (`Where`/`Select`) when latency matters.',
        ],
        internalWorking:
          '`Span<T>` holds a managed interior pointer + length, giving bounds-checked O(1) indexing with zero heap allocation.',
        commonMistakes: [
          'Using LINQ `.ToArray()` inside nested loops, turning O(n) memory into O(n^2) GC allocations.',
        ],
        optimizationTips: [
          'Prefer `for` loops over `Span<int>` in performance-critical DSA kernels.',
        ],
      },
    },
    Python: {
      Beginner: {
        title: 'Lists as Dynamic Arrays in Python',
        representation:
          'In Python, the built-in `list` (`nums = [10, 20, 30]`) is a dynamic array that grows automatically as you append elements.',
        progressiveSteps: [
          'Create a list with `nums = [10, 20, 30, 40]`.',
          'Check its length with `len(nums)` in O(1) time and access elements via `nums[0]` or `nums[-1]` (last element).',
          'Append to the end with `nums.append(50)` in O(1) amortized time.',
        ],
        internalWorking:
          'A Python `list` stores a contiguous array of object references (`PyObject*`), allowing O(1) indexing by position.',
        commonMistakes: [
          'Using `nums.insert(0, val)` or `nums.pop(0)` repeatedly in a loop—both are O(n) because every remaining element shifts.',
          'Creating a slice `nums[l:r]` inside a loop without realizing slicing copies `r - l` elements in O(k) time.',
        ],
        optimizationTips: [
          'Prefer `append()` and `pop()` at the end of a `list`, or use `collections.deque` if you need O(1) front operations.',
        ],
      },
      Intermediate: {
        title: 'Slicing Costs, Two Pointers & Prefix Sums in Python',
        representation:
          'Python `list` supports O(1) indexing and O(1) amortized `append`, while slices `nums[l:r]` allocate a new list of length `r - l`.',
        progressiveSteps: [
          'Pass `(nums, left, right)` indices to recursive or two-pointer helpers instead of slicing `nums[l:r]`.',
          'Build prefix sums with `prefix = [0] * (len(nums) + 1)` in O(n) time.',
          'Use `nums.sort()` for in-place O(n log n) TimSort.',
        ],
        internalWorking:
          'CPython over-allocates the underlying pointer array when `append()` grows the list so consecutive appends average O(1) time.',
        commonMistakes: [
          'Writing `[[0] * m] * n` to create a 2D matrix—this duplicates the *same* inner list reference `n` times!',
        ],
        optimizationTips: [
          'Always build 2D arrays with list comprehensions: `[[0] * m for _ in range(n)]`.',
        ],
      },
      Experienced: {
        title: 'Pointer Indirection, array.array & Amortized Resize in Python',
        representation:
          'Because a Python `list` stores pointers to heap-allocated `PyObject`s, large numeric workloads trade memory density for flexibility.',
        progressiveSteps: [
          'Avoid slice copies in divide-and-conquer or sliding-window loops by tracking integer bounds.',
          'Use `bisect` for O(log n) binary search on sorted lists.',
          'Recognize when `collections.deque` or typed `array.array` beats `list`.',
        ],
        internalWorking:
          'List resizing allocates a new pointer table (~1.125x growth factor in CPython) and copies pointer addresses in O(n) worst-case, O(1) amortized.',
        commonMistakes: [
          'Assuming `in` on a `list` is O(1); membership testing on a `list` is O(n) linear scan (use `set` for O(1)).',
        ],
        optimizationTips: [
          'Use `enumerate(nums)` and `zip(a, b)` for clean, low-overhead iteration.',
        ],
      },
    },
  },

  strings: {
    C: {
      Beginner: {
        title: 'Null-Terminated Strings in C',
        representation:
          'In C, a string is a `char` array ending with the special null character `\'\\0\'` (for example, `char name[] = "hi";` stores `\'h\'`, `\'i\'`, `\'\\0\'`).',
        progressiveSteps: [
          'Declare a string as `char word[20] = "hello";` leaving room for `\'\\0\'`.',
          'Read individual characters with `word[i]` and print with `printf("%s\\n", word);`.',
          'Find its length with `strlen(word)` from `<string.h>` and cache it in a variable before looping.',
        ],
        internalWorking:
          'Because C does not store string length separately, `strlen(word)` scans forward from index `0` until it encounters `\'\\0\'`, taking O(n) time.',
        commonMistakes: [
          'Forgetting `+ 1` byte for `\'\\0\'` when allocating a character buffer.',
          'Calling `strlen(s)` inside the `for` loop condition (`i < strlen(s)`), which turns an O(n) scan into O(n^2).',
        ],
        optimizationTips: [
          'Compute `size_t n = strlen(s);` once before the loop.',
        ],
      },
      Intermediate: {
        title: 'In-Place String Manipulation & <string.h> in C',
        representation:
          'C strings are mutable `char` buffers, enabling true O(1) auxiliary-space in-place reversals and two-pointer filtering.',
        progressiveSteps: [
          'Use two indices `left = 0` and `right = strlen(s) - 1` to reverse or validate palindromes in place.',
          'Use `strcmp` for lexicographical comparison instead of `==` (which compares pointer addresses!).',
          'Use `fgets` instead of unsafe `gets` for line input.',
        ],
        internalWorking:
          '`s1 == s2` in C compares memory addresses, not characters; `strcmp(s1, s2) == 0` compares contents.',
        commonMistakes: [
          'Attempting to mutate a string literal (`char *s = "abc"; s[0] = \'x\';`), which causes undefined behavior / segfault.',
        ],
        optimizationTips: [
          'Use `char s[] = "abc";` when you need a mutable stack buffer.',
        ],
      },
      Experienced: {
        title: 'Buffer Bounds, Single-Pass KMP & UTF-8 Byte Awareness in C',
        representation:
          'In C, `char*` operates directly on raw bytes, giving zero-overhead sequential scans when buffer bounds are strictly tracked.',
        progressiveSteps: [
          'Maintain explicit `(ptr, len)` slices to avoid repeated `strlen` scans.',
          'Use `memcmp` / `memcpy` when lengths are already known.',
          'Handle multi-byte UTF-8 sequences carefully if processing non-ASCII text.',
        ],
        internalWorking:
          'Contiguous `char` buffers stream cleanly through CPU cache lines with no object headers.',
        commonMistakes: [
          'Buffer overflows from unbounded `strcpy` or `strcat` instead of length-checked `snprintf`/`strncpy`.',
        ],
        optimizationTips: [
          'Pass `(const char *s, size_t len)` pairs across internal helper functions.',
        ],
      },
    },
    'C++': {
      Beginner: {
        title: 'Introduction to std::string in C++',
        representation:
          'In C++, `std::string` is the standard string class (`#include <string>`). Unlike a fixed-size C-style character array, `std::string` manages its own memory, knows its length, and supports safe concatenation and resizing.',
        progressiveSteps: [
          '1. Include `<iostream>` and `<string>`, then declare `string name = "Dharaneesh";`.',
          '2. Read input with `cin >> word` (single word) or `getline(cin, line)` (full line with spaces).',
          '3. Find length with `name.length()` or `name.size()` (both are identical and run in O(1) time).',
          '4. Access or modify characters with `name[0]`, append with `+` or `+=`, and compare directly with `==` or `<`.',
        ],
        internalWorking:
          '`std::string` stores its characters contiguously and keeps track of its current length (`size()`). Calling `.length()` or `.size()` returns the number of stored `char` elements (bytes in standard UTF-8/ASCII usage) in O(1) time—no scanning is needed.',
        commonMistakes: [
          'Mixing `cin >> x;` followed immediately by `getline(cin, s)` without clearing the leftover newline (`cin.ignore()`).',
          'Writing `s = s + c` in a loop instead of `s += c` or `s.push_back(c)`, which creates unnecessary temporary copies.',
        ],
        optimizationTips: [
          'Use `s.push_back(ch)` or `s += ch` to append in O(1) amortized time.',
          'Pass read-only strings as `const std::string&` to avoid copying.',
        ],
        workedExampleCode: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string name = "Dharaneesh";

    cout << name << endl;
    cout << name.length() << endl;
    cout << name[0] << endl;

    return 0;
}`,
        workedExampleExplanation:
          'Line 1-2 include I/O and `std::string`. `string name = "Dharaneesh";` creates a `std::string` object initialized with 10 characters. `cout << name` prints `Dharaneesh`, `name.length()` returns `10` in O(1) time, and `name[0]` accesses the first character `\'D\'`.',
      },
      Intermediate: {
        title: 'std::string Operations, Substrings & Patterns in C++',
        representation:
          '`std::string` is mutable in C++, supporting in-place two-pointer swaps, `.substr(pos, len)`, and `.find(pattern)`.',
        progressiveSteps: [
          'Iterate with range-based `for (char ch : s)` or index loops `for (size_t i = 0; i < s.size(); ++i)`.',
          'Use `s.substr(pos, len)` knowing it allocates a new `std::string` of length `len` in O(len) time.',
          'Use `s.find(target) != string::npos` to search for substrings.',
        ],
        internalWorking:
          '`std::string` is mutable and grows geometrically when appending via `+=` or `push_back`.',
        commonMistakes: [
          'Using `s = s + ch` inside a loop (O(n^2) total copies) instead of `s += ch` (O(n) amortized).',
          'Unsigned underflow when subtracting from `s.size()` on an empty string (`s.size() - 1` wraps around!).',
        ],
        optimizationTips: [
          'Call `s.reserve(n)` before building large strings and pass `const string&` to helpers.',
        ],
      },
      Experienced: {
        title: 'Small String Optimization (SSO) & std::string_view in C++',
        representation:
          'Modern C++ `std::string` implementations use Small String Optimization (SSO) to store short strings directly inside the object without heap allocation, while `std::string_view` provides a non-owning O(1) slice view.',
        progressiveSteps: [
          'Use `std::string_view` for read-only substring slicing (`sv.substr(l, r - l)`) in O(1) time and O(1) space.',
          'Be mindful of UTF-8 multi-byte sequences when processing non-ASCII text (`std::string::size()` counts bytes, not user-perceived characters).',
          'Avoid dangling `std::string_view` references to temporary `std::string` objects.',
        ],
        internalWorking:
          'SSO avoids heap allocation for short strings (~15–22 bytes depending on the standard library), while longer strings use a contiguous heap buffer.',
        commonMistakes: [
          'Returning a `std::string_view` pointing to a local `std::string` that goes out of scope.',
        ],
        optimizationTips: [
          'Use `std::string_view` in recursive parsers and sliding-window helpers that only inspect slices.',
        ],
      },
    },
    Java: {
      Beginner: {
        title: 'Strings & StringBuilder in Java',
        representation:
          'In Java, `String` is an immutable class (`String name = "Dharaneesh";`). Once created, its characters cannot be changed in place.',
        progressiveSteps: [
          'Declare a string with `String name = "Dharaneesh";`.',
          'Get its length with `name.length()` (O(1) time) and read a character with `name.charAt(0)`.',
          'Compare two strings with `a.equals(b)` (never `==`, which compares object references).',
        ],
        internalWorking:
          'Java `String` stores its length explicitly so `.length()` is O(1). Because `String` is immutable, concatenating inside a loop creates new `String` objects unless you use `StringBuilder`.',
        commonMistakes: [
          'Using `s1 == s2` instead of `s1.equals(s2)`.',
          'Using `s += ch` inside a loop instead of `StringBuilder`, causing O(n^2) copying.',
        ],
        optimizationTips: [
          'Use `StringBuilder` whenever building or modifying strings inside loops.',
        ],
      },
      Intermediate: {
        title: 'StringBuilder, Slicing & Character Frequency in Java',
        representation:
          '`StringBuilder` provides a mutable character buffer with O(1) amortized `append()`, while `s.substring(l, r)` creates a new `String` in O(r - l) time.',
        progressiveSteps: [
          'Convert to `char[] chars = s.toCharArray()` when doing in-place two-pointer swaps.',
          'Use `StringBuilder` for dynamic construction and call `.toString()` once at the end.',
          'Use `int[26]` frequency arrays indexed by `c - \'a\'` for lowercase problems.',
        ],
        internalWorking:
          'Since Java 7+, `substring()` copies the character slice into a new `String` rather than sharing the parent backing array.',
        commonMistakes: [
          'Calling `s.substring()` repeatedly inside backtracking/recursion when passing `(l, r)` indices works in O(1) space.',
        ],
        optimizationTips: [
          'Pre-size `new StringBuilder(s.length())` when the output size is known.',
        ],
      },
      Experienced: {
        title: 'Compact Strings, UTF-16 Code Units & String Pool in Java',
        representation:
          'Modern JVMs use Compact Strings (`byte[]` + coder tag for Latin-1 vs UTF-16), while `String.length()` returns the number of UTF-16 `char` code units in O(1) time.',
        progressiveSteps: [
          'Use `s.codePointAt(i)` and `Character.charCount(cp)` when handling supplementary Unicode characters (surrogate pairs).',
          'Distinguish `String` literals (interned in the String Pool) from heap-allocated `new String(...)`.',
          'Minimize temporary `String` allocations in sliding-window or DP transitions.',
        ],
        internalWorking:
          'A `char` in Java is a 16-bit UTF-16 code unit; supplementary characters above `U+FFFF` occupy two `char` slots.',
        commonMistakes: [
          'Assuming `s.length()` always equals user-perceived grapheme count for international text or emoji.',
        ],
        optimizationTips: [
          'Pass index bounds `(s, start, end)` instead of allocating substrings in recursive parsers.',
        ],
      },
    },
    'C#': {
      Beginner: {
        title: 'Strings & StringBuilder in C#',
        representation:
          'In C#, `string` is an immutable reference type (`string name = "Dharaneesh";`).',
        progressiveSteps: [
          'Declare a string with `string name = "Dharaneesh";`.',
          'Read its length with `name.Length` (O(1)) and index characters with `name[0]`.',
          'Compare strings with `==` (in C#, `string ==` checks value equality) or `string.Equals`.',
        ],
        internalWorking:
          'Because `string` is immutable, `name[0]` is read-only. To build or edit strings in a loop, use `System.Text.StringBuilder`.',
        commonMistakes: [
          'Trying to assign `name[0] = \'d\';` directly (compile error because `string` is immutable).',
          'Concatenating with `+=` inside a large loop instead of `StringBuilder`.',
        ],
        optimizationTips: [
          'Use `StringBuilder` for repeated appends and `ToCharArray()` for in-place character swaps.',
        ],
      },
      Intermediate: {
        title: 'StringBuilder, Substring & Frequency Counting in C#',
        representation:
          '`StringBuilder` manages a mutable character buffer, while `s.Substring(start, len)` allocates a new `string` in O(len) time.',
        progressiveSteps: [
          'Use `char[] arr = s.ToCharArray();` for in-place two-pointer algorithms.',
          'Use `s.IndexOf(pattern, StringComparison.Ordinal)` for fast ordinal substring search.',
          'Prefer `StringComparison.Ordinal` in DSA comparisons to avoid culture-sensitive overhead.',
        ],
        internalWorking:
          'Default `string.Compare` can apply locale rules unless `StringComparison.Ordinal` is specified.',
        commonMistakes: [
          'Using `Substring()` inside tight sliding-window loops when `ReadOnlySpan<char>` or index bounds avoid allocation.',
        ],
        optimizationTips: [
          'Pre-size `new StringBuilder(s.Length)` when output length is predictable.',
        ],
      },
      Experienced: {
        title: 'UTF-16 Code Units, ReadOnlySpan<char> & Rune in C#',
        representation:
          'C# `string.Length` returns the count of 16-bit UTF-16 `char` code units in O(1) time; `ReadOnlySpan<char>` enables zero-allocation slicing.',
        progressiveSteps: [
          'Use `s.AsSpan(start, length)` instead of `Substring` to eliminate heap allocations.',
          'Use `System.Text.Rune` (`s.EnumerateRunes()`) when iterating by Unicode scalar value instead of UTF-16 code units.',
          'Use `string.Create` for single-pass exact-length string construction.',
        ],
        internalWorking:
          '`ReadOnlySpan<char>` points directly into the existing `string` buffer without copying.',
        commonMistakes: [
          'Splitting a UTF-16 surrogate pair in half with naive `Substring(0, k)` on non-BMP text.',
        ],
        optimizationTips: [
          'Prefer `StringComparison.Ordinal` and `ReadOnlySpan<char>` in performance-sensitive parsers.',
        ],
      },
    },
    Python: {
      Beginner: {
        title: 'Strings (str) in Python',
        representation:
          'In Python, `str` is an immutable sequence of characters (`name = "Dharaneesh"`).',
        progressiveSteps: [
          'Create a string with `name = "Dharaneesh"` and print it with `print(name)`.',
          'Get its length with `len(name)` in O(1) time and read characters with `name[0]` or `name[-1]`.',
          'Build modified strings by collecting parts in a list and joining with `"".join(parts)`.',
        ],
        internalWorking:
          'Python `str` is immutable, so `name[0] = "d"` raises `TypeError`. `len(name)` returns the stored length in O(1) time.',
        commonMistakes: [
          'Trying to mutate `s[i]` directly.',
          'Building a string with `res += ch` inside a loop instead of `"".join(chars)`.',
        ],
        optimizationTips: [
          'Convert to `list(s)` for in-place swaps, then convert back with `"".join(chars)`.',
        ],
      },
      Intermediate: {
        title: 'Slicing, Frequency Dictionaries & ord() in Python',
        representation:
          'Python strings support slicing `s[l:r]` in O(r - l) time and `ord(c)` / `chr(code)` for character-offset math.',
        progressiveSteps: [
          'Use `collections.Counter(s)` or `counts = [0] * 26` with `ord(c) - ord("a")` for anagram/frequency problems.',
          'Use `s[::-1]` to create a reversed copy in O(n) time, or two-pointer indices `l, r` for O(1) space palindrome checks.',
          'Use `s.find(sub)` or `sub in s` for substring checks.',
        ],
        internalWorking:
          'Each slice `s[l:r]` allocates a new `str` object; passing `(s, l, r)` indices avoids extra copies in recursion.',
        commonMistakes: [
          'Calling `s[l:r]` inside nested loops without counting its O(r - l) copy cost.',
        ],
        optimizationTips: [
          'Use `"".join(...)` instead of repeated `+` concatenation.',
        ],
      },
      Experienced: {
        title: 'Compact Unicode Representation & Code Points in Python',
        representation:
          'CPython stores `str` using a compact representation (1, 2, or 4 bytes per code point based on the highest code point in the string), and `len(s)` counts Unicode code points in O(1) time.',
        progressiveSteps: [
          'Remember that `len(s)` counts Unicode code points, whereas user-perceived grapheme clusters (such as combining accents) may span multiple code points.',
          'Avoid repeated slicing in KMP/Z-algorithm or rolling-hash implementations by indexing `s[i]` directly.',
          'Use `bytes` / `bytearray` when operating on raw ASCII/UTF-8 byte streams.',
        ],
        internalWorking:
          'PEP 393 compact strings give O(1) indexing into code points without allocating 4 bytes per character for ASCII strings.',
        commonMistakes: [
          'Assuming `len(s)` equals UTF-8 byte length (`len(s.encode("utf-8"))`).',
        ],
        optimizationTips: [
          'Use rolling hashes over `ord(s[i])` rather than slicing substrings at every window step.',
        ],
      },
    },
  },

  'singly-linked-lists': {
    C: {
      Beginner: {
        title: 'Nodes & Pointers in C Singly Linked Lists',
        representation:
          'In C, each node is a `struct Node { int val; struct Node *next; };` allocated with `malloc` and linked via raw pointers.',
        progressiveSteps: [
          'Define `struct Node` with a `val` field and a `struct Node *next` pointer.',
          'Allocate a node with `malloc(sizeof(struct Node))` and initialize `node->next = NULL;`.',
          'Traverse from `head` using `curr = curr->next` until `curr == NULL`.',
        ],
        internalWorking:
          'Each node lives at an independent heap address; `next` holds the address of the following node or `NULL` at the tail.',
        commonMistakes: [
          'Dereferencing `curr->val` when `curr == NULL` (segmentation fault).',
          'Forgetting to `free()` removed nodes.',
        ],
        optimizationTips: ['Use a stack-allocated dummy node `struct Node dummy = {0, head};` to simplify head insertions/deletions.'],
      },
      Intermediate: {
        title: 'Pointer Rewiring & Dummy Head in C',
        representation:
          'Pointer-to-pointer (`struct Node **`) or a stack `dummy` node eliminates special cases when `head` itself changes.',
        progressiveSteps: [
          'Save `struct Node *victim = prev->next;` before relinking `prev->next = victim->next; free(victim);`.',
          'Use fast/slow pointers (`slow = slow->next; fast = fast->next->next;`) for middle-node and cycle detection.',
        ],
        internalWorking: 'Dummy head sits on the stack with zero heap overhead.',
        commonMistakes: ['Freeing `victim` before reading `victim->next` (use-after-free).'],
        optimizationTips: ['Check `fast != NULL && fast->next != NULL` before advancing `fast` twice.'],
      },
      Experienced: {
        title: 'Heap Fragmentation & Arena Allocation in C',
        representation: 'Individual `malloc` calls scatter nodes across heap pages, reducing cache locality.',
        progressiveSteps: ['Consider node pools/arenas for high-frequency allocations.', 'Keep `Node` fields ordered to minimize struct padding.'],
        internalWorking: 'Pointer chasing stalls CPU prefetchers compared to contiguous arrays.',
        commonMistakes: ['Memory leaks on early error returns before freeing partially built lists.'],
        optimizationTips: ['Use `struct Node dummy` on the stack rather than `malloc`ing sentinel nodes.'],
      },
    },
    'C++': {
      Beginner: {
        title: 'ListNode Struct & Pointers in C++',
        representation:
          'In C++, a singly linked list node is typically `struct ListNode { int val; ListNode* next; ListNode(int x) : val(x), next(nullptr) {} };`.',
        progressiveSteps: [
          'Create nodes with `new ListNode(10)` and terminate the tail with `nullptr`.',
          'Walk the list with `ListNode* curr = head; while (curr != nullptr) { curr = curr->next; }`.',
          'Return the updated `head` pointer when inserting or deleting at the front.',
        ],
        internalWorking:
          'Each node is allocated separately on the heap; `next` stores the memory address of the next `ListNode` or `nullptr`.',
        commonMistakes: [
          'Dereferencing `curr->next` without checking `curr != nullptr`.',
          'Forgetting `delete victim;` when removing a node manually.',
        ],
        optimizationTips: ['Use a stack-allocated sentinel `ListNode dummy(0, head);` to simplify head updates.'],
      },
      Intermediate: {
        title: 'In-Place Rewiring, Sentinels & Fast/Slow Pointers in C++',
        representation:
          'Manual `ListNode*` manipulation gives O(1) auxiliary-space reversal, merging, and cycle detection.',
        progressiveSteps: [
          'Use `ListNode dummy(0); dummy.next = head;` so head deletion uses the same code path as middle deletion.',
          'Capture `ListNode* nxt = curr->next;` before reversing `curr->next = prev;`.',
        ],
        internalWorking: 'Stack-allocated `dummy` avoids an extra heap `new`/`delete` pair.',
        commonMistakes: ['Use-after-free if `delete curr;` runs before saving `curr->next`.'],
        optimizationTips: ['Prefer `std::forward_list<int>` in production C++ when you need a standard singly linked list.'],
      },
      Experienced: {
        title: 'Ownership, Smart Pointers & Cache Behavior in C++',
        representation:
          'Raw `ListNode*` is standard in DSA interviews; in production C++, `std::unique_ptr<ListNode>` avoids leaks, though recursive destruction can overflow the call stack on long lists.',
        progressiveSteps: [
          'Destroy long `unique_ptr`-owned lists iteratively in a destructor loop.',
          'Compare `std::vector` vs `std::forward_list` cache-line miss rates.',
        ],
        internalWorking: 'Each heap node incurs allocator metadata overhead and non-contiguous memory traversal.',
        commonMistakes: ['Recursive `~ListNode()` causing stack overflow on lists with 100k+ nodes.'],
        optimizationTips: ['Iterative `while (head)` cleanup keeps destruction O(1) stack space.'],
      },
    },
    Java: {
      Beginner: {
        title: 'ListNode Class & References in Java',
        representation:
          'In Java, each node is a `ListNode` object containing `int val` and `ListNode next` (defaulting to `null`).',
        progressiveSteps: [
          'Create nodes with `new ListNode(10)` and link them via `n1.next = n2;`.',
          'Traverse with `ListNode curr = head; while (curr != null) { curr = curr.next; }`.',
          'Understand that `null` marks the end of the list.',
        ],
        internalWorking:
          'Variables hold object references; assigning `curr = curr.next` moves the reference without copying the node.',
        commonMistakes: ['Calling `curr.next.val` without checking `curr != null && curr.next != null` (`NullPointerException`).'],
        optimizationTips: ['Use `ListNode dummy = new ListNode(0, head);` to avoid null checks on `head`.'],
      },
      Intermediate: {
        title: 'Sentinel Nodes & GC-Safe Unlinking in Java',
        representation: 'Unlinking a node by updating `prev.next = prev.next.next` lets the JVM garbage collector reclaim unreachable nodes.',
        progressiveSteps: [
          'Use dummy nodes for merge, partition, and delete operations.',
          'Always advance `fast = fast.next.next` only after checking `fast != null && fast.next != null`.',
        ],
        internalWorking: 'No manual `free` is needed; unreachable nodes are collected by GC.',
        commonMistakes: ['Leaving cycles when detaching sublists if `tail.next` is not set to `null`.'],
        optimizationTips: ['Use `LinkedList<T>` (doubly linked) from `java.util` for production deque needs, or `ArrayDeque<T>` for better cache performance.'],
      },
      Experienced: {
        title: 'JVM Object Header Overhead & Pointer Chasing in Java',
        representation: 'Each Java `ListNode` object carries a 12–16 byte object header plus `int val` and `next` reference (~24–32 bytes per node).',
        progressiveSteps: [
          'Recognize why `ArrayDeque` / `ArrayList` outperform `LinkedList` on modern JVMs for most workloads.',
          'Clear `node.next = null` on removed nodes when long-lived iterators might retain them.',
        ],
        internalWorking: 'Heap-allocated nodes reduce spatial locality compared to flat arrays.',
        commonMistakes: ['Using `LinkedList.get(i)` inside a loop, turning O(n) into O(n^2).'],
        optimizationTips: ['Keep traversal single-pass with O(1) extra references.'],
      },
    },
    'C#': {
      Beginner: {
        title: 'ListNode Class & References in C#',
        representation:
          'In C#, a singly linked list node is a class `public class ListNode { public int Val; public ListNode? Next; }`.',
        progressiveSteps: [
          'Instantiate nodes with `new ListNode(10)` and link `n1.Next = n2;`.',
          'Traverse from `head` while `curr != null`.',
        ],
        internalWorking: 'Each `ListNode` is a reference type on the managed heap; `Next` is `null` at the tail.',
        commonMistakes: ['Dereferencing `curr.Next` when `curr` is `null` (`NullReferenceException`).'],
        optimizationTips: ['Use nullable annotations (`ListNode?`) so the compiler warns on missing null checks.'],
      },
      Intermediate: {
        title: 'Sentinel Nodes & In-Place Rewiring in C#',
        representation: 'A `dummy` node (`new ListNode(0, head)`) unifies head and middle mutations.',
        progressiveSteps: [
          'Save `var next = curr.Next;` before reversing `curr.Next = prev;`.',
          'Check `fast != null && fast.Next != null` in two-pointer traversals.',
        ],
        internalWorking: 'Unlinked nodes become eligible for .NET garbage collection automatically.',
        commonMistakes: ['Forgetting to update `head = dummy.Next` when returning the modified list.'],
        optimizationTips: ['Use `System.Collections.Generic.LinkedList<T>` (doubly linked) when a built-in linked container is needed.'],
      },
      Experienced: {
        title: 'Managed Heap Overhead & Cache Locality in C#',
        representation: 'Each C# `ListNode` object carries an object header and method-table pointer alongside `Val` and `Next`.',
        progressiveSteps: ['Avoid per-node heap allocations in tight loops where `List<T>` or `Span<T>` suffices.', 'Use iterative algorithms over recursive ones to avoid `StackOverflowException` on 10^5+ nodes.'],
        internalWorking: 'GC compaction may relocate nodes, but pointer chasing remains slower than contiguous arrays.',
        commonMistakes: ['Deep recursion on long linked lists exhausting the default thread stack.'],
        optimizationTips: ['Convert recursive list traversals to `while` loops for O(1) stack space.'],
      },
    },
    Python: {
      Beginner: {
        title: 'ListNode Class in Python',
        representation:
          'In Python, a singly linked list node is defined with `class ListNode:` holding `self.val` and `self.next = None`.',
        progressiveSteps: [
          'Create nodes with `ListNode(10)` and link `n1.next = n2`.',
          'Traverse with `curr = head; while curr is not None: curr = curr.next`.',
        ],
        internalWorking: '`None` marks the end of the list; `curr = curr.next` rebinds the local name to the next node object.',
        commonMistakes: ['Accessing `curr.next.val` when `curr.next` is `None` (`AttributeError`).'],
        optimizationTips: ['Use `dummy = ListNode(0, head)` to simplify edge cases at `head`.'],
      },
      Intermediate: {
        title: 'Sentinel Nodes & Tuple Unpacking Reversal in Python',
        representation: 'Python allows clean pointer updates and `dummy = ListNode(0, head)` sentinels.',
        progressiveSteps: [
          'Reverse in place with `nxt = curr.next; curr.next = prev; prev = curr; curr = nxt`.',
          'Use `while fast and fast.next:` for fast/slow pointer algorithms.',
        ],
        internalWorking: 'CPython reference counting immediately reclaims unlinked nodes when no cycles exist.',
        commonMistakes: ['Exceeding Python’s default recursion limit (~1000 frames) with recursive list traversal on long lists.'],
        optimizationTips: ['Always prefer iterative `while` loops over recursion for long linked lists in Python.'],
      },
      Experienced: {
        title: '__slots__ & Reference-Cycle GC in Python',
        representation: 'Adding `__slots__ = ("val", "next")` to `ListNode` eliminates per-node `__dict__` overhead.',
        progressiveSteps: [
          'Define `__slots__ = ("val", "next")` for memory-efficient custom nodes.',
          'Break cycles before discarding cyclic test lists so reference counting frees them immediately.',
        ],
        internalWorking: 'Without `__slots__`, every Python `ListNode` allocates a dynamic dictionary.',
        commonMistakes: ['Using recursion on 10,000-node lists and hitting `RecursionError`.'],
        optimizationTips: ['Use `collections.deque` when you only need a standard double-ended queue in Python.'],
      },
    },
  },

  'doubly-linked-lists': {
    C: {
      Beginner: {
        title: 'prev and next Pointers in C Doubly Linked Lists',
        representation: 'A C doubly linked node stores `int val; struct DNode *prev, *next;`.',
        progressiveSteps: ['Initialize both `prev` and `next` to `NULL`.', 'Walk forward via `next` and backward via `prev`.'],
        internalWorking: 'Updating a node requires updating neighbors on both sides (`p->next = n; n->prev = p;`).',
        commonMistakes: ['Updating only `next` and forgetting `prev`, leaving a broken reverse link.'],
        optimizationTips: ['Use dummy `head` and `tail` sentinel nodes to eliminate `NULL` boundary checks.'],
      },
      Intermediate: {
        title: 'O(1) Node Unlinking & Sentinels in C',
        representation: 'With `head` and `tail` sentinels, `unlink(node)` always has valid `node->prev` and `node->next` pointers.',
        progressiveSteps: ['Set `p = node->prev; n = node->next; p->next = n; n->prev = p; free(node);`.'],
        internalWorking: 'Zero `NULL` branches inside insert/unlink.',
        commonMistakes: ['Freeing `node` before reading `node->prev` and `node->next`.'],
        optimizationTips: ['Embed sentinel `struct DNode` fields directly in the list struct.'],
      },
      Experienced: {
        title: 'Intrusive Doubly Linked Lists in C',
        representation: 'Systems C code embeds list hooks inside structs (`container_of`) to avoid extra allocations.',
        progressiveSteps: ['Keep pointer updates ordered so invariants hold.', 'Choose `k < size / 2` to traverse from the closer end.'],
        internalWorking: 'Two pointers per node add `2 * sizeof(void*)` overhead.',
        commonMistakes: ['Corrupting sentinel links by unlinking a sentinel itself.'],
        optimizationTips: ['Guard `node != head && node != tail` in debug assertions.'],
      },
    },
    'C++': {
      Beginner: {
        title: 'Doubly Linked Nodes & std::list in C++',
        representation: 'Each `DListNode` stores `val`, `prev`, and `next` pointers; C++ also provides `std::list<T>` in `<list>`.',
        progressiveSteps: ['Link `a->next = b; b->prev = a;` in both directions.', 'Traverse forward with `next` and backward with `prev`.'],
        internalWorking: 'Both directions stay synchronized whenever a node is inserted or removed.',
        commonMistakes: ['Updating `next` without updating `prev`.'],
        optimizationTips: ['Use dummy `head` and `tail` sentinels.'],
      },
      Intermediate: {
        title: 'O(1) Unlinking & LRU Cache Foundation in C++',
        representation: 'Combining `std::unordered_map<int, DListNode*>` with a sentinel DLL gives O(1) `get` and `put` in an LRU Cache.',
        progressiveSteps: ['Unlink a node in O(1) using `node->prev->next = node->next; node->next->prev = node->prev;`.', 'Insert at front right after `head`.'],
        internalWorking: '`std::list` iterators remain valid across insertions/deletions of other nodes.',
        commonMistakes: ['Forgetting to erase the evicted key from `unordered_map` when removing `tail->prev`.'],
        optimizationTips: ['Prefer `std::list::splice` when moving nodes within a standard `std::list`.'],
      },
      Experienced: {
        title: 'Pointer Overhead & Iterator Stability in C++',
        representation: 'Two pointers per node double link overhead relative to singly linked lists, trading memory for O(1) bidirectional removal.',
        progressiveSteps: ['Store keys inside `DListNode` so LRU eviction can erase from the hash map in O(1).'],
        internalWorking: 'Use `std::list` only when O(1) splice/iterator stability outweighs `std::vector` cache locality.',
        commonMistakes: ['Using `std::list` when sequential iteration dominates performance.'],
        optimizationTips: ['Pre-allocate nodes or use `std::pmr::unsynchronized_pool_resource` if allocation rate is high.'],
      },
    },
    Java: {
      Beginner: {
        title: 'DListNode & LinkedList<T> in Java',
        representation: 'A Java `DListNode` stores `int val`, `DListNode prev`, and `DListNode next`.',
        progressiveSteps: ['Set both `a.next = b` and `b.prev = a`.', 'Traverse forward via `.next` and backward via `.prev`.'],
        internalWorking: 'Every interior link has two symmetric object references.',
        commonMistakes: ['Forgetting to update `.prev` during insertion or deletion.'],
        optimizationTips: ['Use dummy `head` and `tail` nodes to avoid null checks.'],
      },
      Intermediate: {
        title: 'Sentinel DLL & LRU Cache in Java',
        representation: 'A `HashMap<Integer, DListNode>` paired with a sentinel DLL implements O(1) LRU Cache.',
        progressiveSteps: ['Implement `remove(node)` and `insertFirst(node)` with 4 reference assignments each.'],
        internalWorking: '`java.util.LinkedList<T>` is itself a doubly linked list.',
        commonMistakes: ['Not updating both `prev` and `next` when moving a node to the front.'],
        optimizationTips: ['Know `LinkedHashMap` in Java’s standard library uses this exact hash-map + DLL architecture.'],
      },
      Experienced: {
        title: 'Memory Overhead & LinkedHashMap Internals in Java',
        representation: 'Each `DListNode` carries an object header plus `prev` and `next` references.',
        progressiveSteps: ['Traverse from `head` if `index < size / 2`, else backward from `tail`.'],
        internalWorking: 'Bidirectional traversal halves worst-case linear index lookup to `n / 2`.',
        commonMistakes: ['Calling `LinkedList.get(i)` inside a loop (O(n^2)).'],
        optimizationTips: ['Use `ArrayDeque` instead of `LinkedList` when only head/tail queue operations are needed.'],
      },
    },
    'C#': {
      Beginner: {
        title: 'DListNode & LinkedList<T> in C#',
        representation: 'A C# `DListNode` holds `Val`, `Prev`, and `Next` references.',
        progressiveSteps: ['Wire both `a.Next = b` and `b.Prev = a`.', 'Walk forward with `Next` and backward with `Prev`.'],
        internalWorking: 'Both pointers must stay consistent after every mutation.',
        commonMistakes: ['NullReferenceException when inserting at an empty head/tail without sentinels.'],
        optimizationTips: ['Use sentinel `head` and `tail` nodes.'],
      },
      Intermediate: {
        title: 'O(1) Unlinking & Dictionary+DLL LRU Cache in C#',
        representation: '`Dictionary<int, DListNode>` + sentinel DLL gives O(1) `Get` and `Put`.',
        progressiveSteps: ['Write `Unlink(node)` and `AddAfterHead(node)` helpers and reuse them for `MoveToFront`.'],
        internalWorking: '`System.Collections.Generic.LinkedList<T>` is a circular-sentinel doubly linked list under the hood.',
        commonMistakes: ['Forgetting to remove evicted keys from the `Dictionary`.'],
        optimizationTips: ['Store `(key, value)` inside each `DListNode` for O(1) eviction.'],
      },
      Experienced: {
        title: 'Bidirectional Lookup & LinkedListNode<T> in C#',
        representation: 'Using `LinkedListNode<T>` handles allows O(1) `Remove(node)` in `LinkedList<T>`.',
        progressiveSteps: ['Start from `tail.Prev` when `index >= size / 2`.'],
        internalWorking: 'Halves average traversal distance for indexed access.',
        commonMistakes: ['Passing a `LinkedListNode<T>` belonging to a different `LinkedList<T>` instance.'],
        optimizationTips: ['Reuse node objects in high-throughput caches to lower GC allocations.'],
      },
    },
    Python: {
      Beginner: {
        title: 'DListNode with prev and next in Python',
        representation: 'A Python `DListNode` stores `self.val`, `self.prev = None`, and `self.next = None`.',
        progressiveSteps: ['Link `a.next = b` and `b.prev = a`.', 'Walk forward with `.next` and backward with `.prev`.'],
        internalWorking: 'Both `prev` and `next` references must stay symmetric.',
        commonMistakes: ['Forgetting `b.prev = a` when linking two nodes.'],
        optimizationTips: ['Use dummy `head` and `tail` nodes to eliminate `None` edge cases.'],
      },
      Intermediate: {
        title: 'Sentinel DLL & LRU Cache (dict + DLL) in Python',
        representation: 'Pairing `dict` with a sentinel DLL yields O(1) `get` and `put` without `OrderedDict`.',
        progressiveSteps: ['Implement `_remove(node)` and `_add_front(node)` in 4 pointer updates each.'],
        internalWorking: 'Python `collections.OrderedDict` uses this same hash-table + doubly linked list design.',
        commonMistakes: ['Leaving stale keys in the `dict` after evicting `tail.prev`.'],
        optimizationTips: ['Define `__slots__ = ("key", "val", "prev", "next")` on `DListNode`.'],
      },
      Experienced: {
        title: 'Reference Cycles & __slots__ in Python DLLs',
        representation: 'Because every adjacent pair `(a, b)` has `a.next == b` and `b.prev == a`, DLLs form reference cycles.',
        progressiveSteps: ['Clear `prev` and `next` when discarding large lists or rely on Python’s cyclic GC.', 'Use `__slots__` to cut per-node memory.'],
        internalWorking: 'Reference counting alone cannot free `a <-> b` cycles until cyclic GC runs or links are broken.',
        commonMistakes: ['Forgetting `tail.prev` is the least-recently-used node when evicting.'],
        optimizationTips: ['Keep `_remove` and `_add` non-allocating by reusing existing node instances on updates.'],
      },
    },
  },

  'circular-linked-lists': {
    C: {
      Beginner: {
        title: 'Circular Ring Pointers in C',
        representation: 'In a C circular linked list, `tail->next` points back to `head` instead of `NULL`.',
        progressiveSteps: ['Check `if (head == NULL) return;` first.', 'Use a `do { ... curr = curr->next; } while (curr != head);` loop so traversal stops after one full ring.'],
        internalWorking: 'There is no `NULL` terminator; stopping relies on returning to the starting `head` address.',
        commonMistakes: ['Using `while (curr != NULL)` on a circular list, causing an infinite loop.'],
        optimizationTips: ['Maintain a single `tail` pointer so both `head` (`tail->next`) and `tail` are accessible in O(1).'],
      },
      Intermediate: {
        title: 'Tail-Pointer Insert/Delete & Single-Node Ring in C',
        representation: 'A single-node ring satisfies `tail->next == tail`.',
        progressiveSteps: ['When deleting the only node (`tail->next == tail`), `free(tail)` and set `tail = NULL;`.', 'Otherwise relink `prev->next = victim->next; free(victim);`.'],
        internalWorking: 'Keeping `tail` gives O(1) push-front and push-back.',
        commonMistakes: ['Forgetting to update `tail = prev` when deleting the tail node itself.'],
        optimizationTips: ['Handle the `n == 0` and `n == 1` ring cases explicitly.'],
      },
      Experienced: {
        title: 'O(1) Ring Splicing & Josephus Recurrence in C',
        representation: 'Two circular lists splice in O(1) by swapping `tail1->next` and `tail2->next`.',
        progressiveSteps: ['Use `ans = (ans + k) % i` for O(n) time, O(1) space Josephus winner calculation.'],
        internalWorking: 'Ring topology models round-robin schedulers and ring buffers cleanly.',
        commonMistakes: ['Off-by-one 0-based vs 1-based indexing in Josephus formulas.'],
        optimizationTips: ['Combine `do-while` ring checks with explicit `curr != start` invariants.'],
      },
    },
    'C++': {
      Beginner: {
        title: 'Circular Linked Lists & do-while Traversal in C++',
        representation: 'In a C++ circular linked list, the tail node’s `next` points back to `head` instead of `nullptr`.',
        progressiveSteps: ['Guard empty lists with `if (!head) return;`.', 'Use `do { ... curr = curr->next; } while (curr != head);` to visit every node once.'],
        internalWorking: 'Because no node points to `nullptr`, `curr == head` is the termination condition.',
        commonMistakes: ['Writing `while (curr != nullptr)` which loops forever.'],
        optimizationTips: ['Store `Node* tail` so `head` is `tail->next` in O(1).'],
      },
      Intermediate: {
        title: 'Tail-Pointer Ring Operations in C++',
        representation: 'A `tail`-anchored ring supports O(1) insertion at both front (`tail->next`) and back.',
        progressiveSteps: ['Check `tail->next == tail` for the single-node edge case before deleting.', 'Insert into a sorted ring by handling both normal (`prev->val <= x <= curr->val`) and wrap-around (`prev->val > curr->val`) cases.'],
        internalWorking: 'Every ring has a unique wrap-around seam from max to min.',
        commonMistakes: ['Forgetting to update `tail` when inserting at the back or deleting `tail`.'],
        optimizationTips: ['Always `delete victim;` after updating `prev->next`.'],
      },
      Experienced: {
        title: 'Round-Robin Rings & Josephus Optimization in C++',
        representation: 'Circular rings avoid branchy end-of-list resets in round-robin schedulers.',
        progressiveSteps: ['Use iterative `do-while` loops and `ans = (ans + k) % i` for Josephus.'],
        internalWorking: 'O(1) ring concatenation swaps two `next` pointers.',
        commonMistakes: ['Infinite loop when inserting into an all-equal sorted circular list without checking `curr == head` completion.'],
        optimizationTips: ['Terminate sorted-insert loops with `do { ... } while (prev != head);`.'],
      },
    },
    Java: {
      Beginner: {
        title: 'Circular Linked Lists & do-while Traversal in Java',
        representation: 'In Java, a circular linked list connects `tail.next = head` instead of `null`.',
        progressiveSteps: ['Check `if (head == null) return;` first.', 'Use `do { ... curr = curr.next; } while (curr != head);` to traverse once.'],
        internalWorking: 'Equality `curr != head` compares object references so it stops exactly when returning to `head`.',
        commonMistakes: ['Using `while (curr != null)` on a circular list.'],
        optimizationTips: ['Track `tail` so `head` is `tail.next` in O(1).'],
      },
      Intermediate: {
        title: 'Tail-Anchored Insert & Sorted Ring Insert in Java',
        representation: 'Holding `tail` enables O(1) insert-front and insert-tail.',
        progressiveSteps: ['Check `tail.next == tail` when deleting the sole element (return `null`).', 'Handle wrap-around seam (`prev.val > curr.val`) in sorted ring insertion.'],
        internalWorking: 'Using `curr != head` reference comparison works even when node values repeat.',
        commonMistakes: ['Comparing `curr.val != head.val` instead of `curr != head`, which stops early on duplicate values!'],
        optimizationTips: ['Always compare node references (`curr != head`), never `.val`.'],
      },
      Experienced: {
        title: 'O(1) Ring Splicing & Josephus in Java',
        representation: 'Ring structures power round-robin schedulers and cyclic buffers.',
        progressiveSteps: ['Use the O(n) Josephus recurrence when only the survivor index is needed.'],
        internalWorking: 'No `null` checks inside cyclic stepping once `head != null`.',
        commonMistakes: ['Forgetting to clear `victim.next = null` if external references exist.'],
        optimizationTips: ['Prefer iterative loops over recursion to avoid stack growth.'],
      },
    },
    'C#': {
      Beginner: {
        title: 'Circular Linked Lists & do-while Traversal in C#',
        representation: 'In C#, `tail.Next` points back to `head` rather than `null`.',
        progressiveSteps: ['Return early if `head == null`.', 'Use `do { ... curr = curr.Next; } while (curr != head);`.'],
        internalWorking: 'Reference equality `curr != head` stops traversal after one complete loop.',
        commonMistakes: ['Infinite loop from checking `curr != null`.'],
        optimizationTips: ['Maintain `tail` so both ends are O(1).'],
      },
      Intermediate: {
        title: 'Tail-Pointer Ring Operations in C#',
        representation: 'Single-node rings satisfy `tail.Next == tail`.',
        progressiveSteps: ['Return `null` when popping the single node (`tail.Next == tail`).', 'Handle wrap-around seam (`prev.Val > curr.Val`) in sorted circular lists.'],
        internalWorking: 'Reference equality ensures duplicate values do not prematurely end traversal.',
        commonMistakes: ['Comparing `curr.Val != head.Val` instead of `ReferenceEquals` / `curr != head`.'],
        optimizationTips: ['Use `do-while` with `curr != head` for guaranteed full-ring coverage.'],
      },
      Experienced: {
        title: 'Circular Buffers vs Circular Linked Lists in C#',
        representation: 'Choose array-backed ring buffers when capacity is fixed and circular linked lists when O(1) arbitrary splicing is required.',
        progressiveSteps: ['Use `ans = (ans + k) % i` for O(n) Josephus.'],
        internalWorking: 'Circular linked lists trade cache locality for O(1) ring splits/merges.',
        commonMistakes: ['Infinite loop on uniform-value sorted rings without `prev != head` guard.'],
        optimizationTips: ['Keep ring invariants checked at entry/exit of every mutation.'],
      },
    },
    Python: {
      Beginner: {
        title: 'Circular Linked Lists in Python',
        representation: 'In Python, a circular linked list sets `tail.next = head` instead of `None`.',
        progressiveSteps: ['Check `if head is None: return` first.', 'Simulate a `do-while` loop with `curr = head; while True: ... curr = curr.next; if curr is head: break`.'],
        internalWorking: '`curr is head` checks object identity so traversal stops after visiting every node once.',
        commonMistakes: ['Writing `while curr is not None:` which causes an infinite loop.'],
        optimizationTips: ['Keep a `tail` reference so `head` is `tail.next` in O(1).'],
      },
      Intermediate: {
        title: 'Tail-Pointer Ring Operations in Python',
        representation: 'A single-node ring satisfies `tail.next is tail`.',
        progressiveSteps: ['If `tail.next is tail`, deleting returns `None`.', 'Use `is` / `is not` identity checks rather than `==` on node values.'],
        internalWorking: 'Identity checks remain correct even when multiple nodes hold the same `val`.',
        commonMistakes: ['Forgetting `if curr is head: break` in Python since Python has no built-in `do-while` keyword.'],
        optimizationTips: ['Break cycles (`node.next = None`) when discarding test rings if needed.'],
      },
      Experienced: {
        title: 'Ring Splicing, Cyclic GC & Josephus in Python',
        representation: 'Circular linked lists form a reference cycle by definition, so Python’s cyclic GC reclaims discarded rings.',
        progressiveSteps: ['Use `ans = (ans + k) % i` for O(n) time, O(1) space Josephus.', 'Use `collections.deque.rotate()` when you only need cyclic rotation of elements.'],
        internalWorking: 'O(1) ring splicing swaps two `.next` attributes.',
        commonMistakes: ['Using recursion on large rings and hitting `RecursionError`.'],
        optimizationTips: ['Always use iterative `while True ... if curr is head: break` traversal.'],
      },
    },
  },
};
