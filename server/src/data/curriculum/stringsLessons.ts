import type { CurriculumLesson, CurriculumTopic } from './types.js';

const STRINGS_LESSONS: CurriculumLesson[] = [
  {
    order: 1,
    slug: 'what-is-a-string',
    title: 'String Fundamentals & Character Encodings',
    introduction:
      'A string is an ordered sequence of characters representing text, encoded using standards like ASCII or Unicode (UTF-8 / UTF-16).',
    learningObjectives: [
      'Understand how characters map to integer code points (ASCII 0–127, Unicode U+0000–U+10FFFF).',
      'Compare null-terminated C strings with length-tracked strings in C++, Java, C#, and Python.',
      'Identify real-world applications: parsers, search engines, DNA sequences, and network protocols.',
    ],
    prerequisites: ['Arrays & Contiguous Memory'],
    conceptExplanation:
      'At the hardware level, computers only store numbers. ASCII maps English letters and digits to 7-bit integers (`\'A\' = 65`, `\'a\' = 97`, `\'0\' = 48`). Unicode extends this to every world script; **UTF-8** uses 1–4 bytes per character and is ASCII-compatible, while **UTF-16** (used by Java and C# `char`) uses 2 or 4 bytes.\n\nBecause lowercase `\'a\'` through `\'z\'` are contiguous (`97..122`), `ch - \'a\'` maps any lowercase letter to `0..25` in $O(1)$ time.',
    internalWorking:
      'In C, a string is a `char*` terminated by `\'\\0\'`, so `strlen` must scan until `\'\\0\'` in $O(n)$ time. In C++ `std::string`, Java `String`, C# `string`, and Python `str`, the length is stored alongside the buffer, making `.length()` / `len()` an $O(1)$ operation.',
    mermaidDiagram: `flowchart LR
  C["C char*: ['h','i','\\\\0'] (O(n) strlen)"] --> J["Java/C#/Python: len=2 + ['h','i'] (O(1) length)"]`,
    dryRunAlgorithm: 'string_reverse',
    levelContent: {
      Beginner: {
        focusTitle: 'Strings as Character Arrays',
        explanation:
          'Think of a string as an array where every slot holds one character instead of an integer. Each character has a numeric code (like `\'a\' = 97`).',
        walkthrough:
          'Trace `"hi"`: index 0 holds `\'h\'` (ASCII 104), index 1 holds `\'i\'` (ASCII 105). In C, index 2 holds `\'\\0\'` to mark the end.',
        keyTakeaway: 'Characters are small integers under the hood, enabling fast `ch - \'a\'` indexing.',
      },
      Intermediate: {
        focusTitle: 'Encodings & Length Representation',
        explanation:
          'Distinguish O(n) `strlen` in C from O(1) `.length()` in managed languages, and know when fixed 26-letter frequency arrays replace hash maps.',
        walkthrough:
          'Map lowercase ASCII characters to indices `0..25` using `c - \'a\'` to count frequencies in O(1) space.',
        keyTakeaway: 'Avoid calling `strlen(s)` inside a C loop condition—cache `n = strlen(s)` once.',
      },
      Experienced: {
        focusTitle: 'UTF-8 Variable-Width & Surrogate Pairs',
        explanation:
          'In UTF-8, byte length != character (code-point) count. In Java/C# UTF-16, emoji outside the BMP require surrogate pairs (`char` count != Unicode code points).',
        walkthrough:
          'Understand SSO (Small String Optimization) in `std::string` (stack-allocated up to ~15–22 bytes) vs heap-allocated strings.',
        keyTakeaway: 'Always clarify whether interview constraints guarantee ASCII or full Unicode.',
      },
    },
    codeExamples: {
      C: `#include <stdio.h>
#include <string.h>

int countLowercase(const char *s) {
    int count = 0;
    // Cache strlen once; calling strlen in loop condition would be O(n^2)
    size_t n = strlen(s);
    for (size_t i = 0; i < n; i++) {
        if (s[i] >= 'a' && s[i] <= 'z') count++;
    }
    return count;
}`,
      'C++': `#include <string>

int countLowercase(const std::string& s) {
    int count = 0;
    // std::string::size() is O(1)
    for (char c : s) {
        if (c >= 'a' && c <= 'z') count++;
    }
    return count;
}`,
      Java: `public class StringBasics {
    public static int countLowercase(String s) {
        int count = 0;
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c >= 'a' && c <= 'z') count++;
        }
        return count;
    }
}`,
      'C#': `public static class StringBasics {
    public static int CountLowercase(string s) {
        int count = 0;
        foreach (char c in s) {
            if (c >= 'a' && c <= 'z') count++;
        }
        return count;
    }
}`,
      Python: `def count_lowercase(s: str) -> int:
    count = 0
    # ord(c) returns the Unicode code point of character c
    for c in s:
        if 'a' <= c <= 'z':
            count += 1
    return count`,
    },
    complexity: {
      bestTime: { notation: 'O(n)', reasoning: 'Every character must be inspected to count lowercase letters.' },
      averageTime: { notation: 'O(n)', reasoning: 'Single linear pass over n characters.' },
      worstTime: { notation: 'O(n)', reasoning: 'Always performs n range comparisons.' },
      auxiliarySpace: { notation: 'O(1)', reasoning: 'Uses only a scalar counter variable.' },
      totalSpace: { notation: 'O(n)', reasoning: 'Stores the input string of n characters.' },
    },
    optimizationTechniques: [
      'Cache `strlen(s)` before loops in C to avoid accidental $O(n^2)$ runtime.',
      'Use a fixed `int[26]` array instead of a HashMap for lowercase ASCII character counting.',
    ],
    commonMistakes: [
      'Calling `strlen(s)` inside `for (int i = 0; i < strlen(s); i++)` in C ($O(n^2)$!).',
      'Forgetting the extra `+ 1` byte for the null terminator `\'\\0\'` when allocating C strings.',
    ],
    problemSolvingPatterns: ['ASCII offset indexing (`c - \'a\'`)', 'Single-pass character scan'],
    practiceProblems: [
      {
        title: 'Defanging an IP Address',
        slug: 'defanging-an-ip-address',
        difficulty: 'Easy',
        url: 'https://leetcode.com/problems/defanging-an-ip-address/',
        relatedConcept: 'Character traversal and string building',
        recommendedOrder: 1,
      },
      {
        title: 'To Lower Case',
        slug: 'to-lower-case',
        difficulty: 'Easy',
        url: 'https://leetcode.com/problems/to-lower-case/',
        relatedConcept: 'ASCII arithmetic (`c - \'A\' + \'a\'`)',
        recommendedOrder: 2,
      },
    ],
    assessment: [
      {
        id: 'str1-q1',
        question: 'Why is `for (int i = 0; i < strlen(s); i++)` slow in C?',
        options: [
          'strlen scans until \\0 on every iteration, making the loop O(n^2)',
          'C strings are immutable',
          'strlen allocates heap memory',
          'char comparisons take O(n) time',
        ],
        correctIndex: 0,
        explanation: 'C strings do not store length, so strlen(s) is O(n) per call.',
      },
      {
        id: 'str1-q2',
        question: 'What is the time complexity of `s.length()` in Java or `len(s)` in Python?',
        options: ['O(n)', 'O(log n)', 'O(1)', 'O(n^2)'],
        correctIndex: 2,
        explanation: 'Managed string types store their length explicitly.',
      },
    ],
    topicSummary: 'Strings store encoded character sequences; cache C strlen and leverage ASCII offsets for O(1) mapping.',
    revisionChecklist: [
      'Know ASCII bounds for digits, uppercase, and lowercase.',
      'Explain O(n) C strlen vs O(1) managed string length.',
    ],
  },
  {
    order: 2,
    slug: 'string-memory-and-immutability',
    title: 'Memory Representation & Immutability',
    introduction:
      'In Java, C#, and Python, strings are immutable—meaning every modification creates a new string object in memory.',
    learningObjectives: [
      'Explain why `s += ch` in a loop takes O(n^2) time in immutable-string languages.',
      'Use `StringBuilder` (Java/C#), `list` + `"".join()` (Python), or mutable `std::string` (C++).',
    ],
    prerequisites: ['String Fundamentals & Character Encodings'],
    conceptExplanation:
      'If a string is immutable, appending 1 character to a length-$k$ string must allocate a new $(k+1)$-length buffer and copy all $k$ existing characters. Repeating this $n$ times costs:\n\n$$1 + 2 + \\dots + n = \\frac{n(n+1)}{2} = O(n^2)$$\n\nUsing a mutable buffer (`StringBuilder`, `list` + `join`, or `std::string::push_back`) reduces total time to $O(n)$.',
    internalWorking:
      'Mutable builders maintain an internal resizable character array (geometric 2x growth), giving $O(1)$ amortized append and a single final $O(n)$ string construction.',
    mermaidDiagram: `flowchart TD
  A["Naive s += ch in loop"] --> B["Allocates & copies 1+2+...+n = O(n^2)"]
  C["StringBuilder / list.append + join"] --> D["Amortized O(1) append -> O(n) total"]`,
    dryRunAlgorithm: 'string_reverse',
    levelContent: {
      Beginner: {
        focusTitle: 'Why `+=` in a Loop Is Slow',
        explanation:
          'In Python, Java, and C#, strings are locked in glass cases. Adding one letter means copying the whole old string into a brand-new glass case.',
        walkthrough:
          'Collect characters in a Python list `chars.append(c)` and call `"".join(chars)` once at the end.',
        keyTakeaway: 'Build strings in a mutable buffer first, then convert to a final string once.',
      },
      Intermediate: {
        focusTitle: 'Mutable Buffers Across Languages',
        explanation:
          'Use `StringBuilder` in Java/C#, `std::string` with `push_back`/`reserve` in C++, and `"".join(list)` in Python.',
        walkthrough:
          'Compare O(n^2) repeated concatenation against O(n) builder construction on `n = 10^5` characters.',
        keyTakeaway: 'Pre-sizing a StringBuilder (`new StringBuilder(n)`) avoids even internal array resizes.',
      },
      Experienced: {
        focusTitle: 'String Interning, Compact Strings & Rope/Slice Semantics',
        explanation:
          'Java 9+ uses Compact Strings (1 byte/char for Latin-1 vs 2 bytes for UTF-16). Python 3.3+ PEP 393 chooses 1, 2, or 4 bytes per code point.',
        walkthrough:
          'Note that `s[l:r]` slicing in Python/Java copies O(r - l) bytes, whereas C++ `std::string_view` creates an O(1) non-owning slice.',
        keyTakeaway: 'Pass indices `(left, right)` or `string_view` instead of slicing substrings inside recursion.',
      },
    },
    codeExamples: {
      C: `#include <stdlib.h>

char* repeatChar(char c, int n) {
    char *buf = (char *)malloc((size_t)(n + 1));
    for (int i = 0; i < n; i++) buf[i] = c;
    buf[n] = '\\0';
    return buf;
}`,
      'C++': `#include <string>

std::string repeatChar(char c, int n) {
    std::string res;
    res.reserve(n); // Avoids reallocations
    for (int i = 0; i < n; i++) res.push_back(c);
    return res;
}`,
      Java: `public class StringBuilderDemo {
    public static String repeatChar(char c, int n) {
        StringBuilder sb = new StringBuilder(n);
        for (int i = 0; i < n; i++) sb.append(c);
        return sb.toString();
    }
}`,
      'C#': `using System.Text;

public static class StringBuilderDemo {
    public static string RepeatChar(char c, int n) {
        var sb = new StringBuilder(n);
        for (int i = 0; i < n; i++) sb.Append(c);
        return sb.ToString();
    }
}`,
      Python: `def repeat_char(c: str, n: int) -> str:
    # Collect in a list and join once in O(n) time
    parts: list[str] = []
    for _ in range(n):
        parts.append(c)
    return "".join(parts)`,
    },
    complexity: {
      bestTime: { notation: 'O(n)', reasoning: 'Builder appends n characters in O(1) amortized each.' },
      averageTime: { notation: 'O(n)', reasoning: 'Single pass plus final O(n) materialization.' },
      worstTime: { notation: 'O(n)', reasoning: 'Geometric capacity growth keeps total copies linear.' },
      auxiliarySpace: { notation: 'O(n)', reasoning: 'Mutable buffer holds n characters.' },
      totalSpace: { notation: 'O(n)', reasoning: 'Output string of length n.' },
    },
    optimizationTechniques: [
      'Pass `(left, right)` index bounds instead of `s.substring(left, right)` inside recursive calls.',
      'Pre-allocate `StringBuilder(capacity)` or `std::string::reserve(n)` when output length is known.',
    ],
    commonMistakes: [
      'Using `res = res + ch` inside a loop in Java/C#/Python on large inputs ($O(n^2)$ TLE).',
      'Comparing string values with `==` instead of `.equals()` in Java (which compares object references).',
    ],
    problemSolvingPatterns: ['Mutable buffer accumulation', 'Index-range passing (zero-copy)'],
    practiceProblems: [
      {
        title: 'Reverse Words in a String',
        slug: 'reverse-words-in-a-string',
        difficulty: 'Medium',
        url: 'https://leetcode.com/problems/reverse-words-in-a-string/',
        relatedConcept: 'Efficient string building & whitespace trimming',
        recommendedOrder: 1,
      },
    ],
    assessment: [
      {
        id: 'str2-q1',
        question: 'What is the worst-case time complexity of concatenating 1 char at a time in a loop using Java String `+`?',
        options: ['O(n)', 'O(n log n)', 'O(n^2)', 'O(1)'],
        correctIndex: 2,
        explanation: 'Each immutable concatenation copies the growing prefix: 1 + 2 + ... + n = O(n^2).',
      },
    ],
    topicSummary: 'Immutability makes naive concatenation O(n^2); always use mutable builders or list+join for O(n).',
    revisionChecklist: ['Use StringBuilder / list+join instead of loop `+=`.'],
  },
  {
    order: 3,
    slug: 'string-traversal-and-operations',
    title: 'Core Operations: Traversal, Comparison & Substrings',
    introduction:
      'Understanding the exact cost of slicing, comparing, and transforming strings prevents hidden O(n^2) bottlenecks.',
    learningObjectives: [
      'Analyze time/space cost of substring slicing (`O(k)`), lexicographical comparison (`O(min(n,m))`), and search.',
      'Implement case-insensitive comparison and character filtering without extra copies.',
    ],
    prerequisites: ['Memory Representation & Immutability'],
    conceptExplanation:
      'Lexicographical comparison compares characters left-to-right at the first differing index in $O(\\min(n, m))$ time. Slicing a substring of length $k$ allocates and copies $k$ characters in $O(k)$ time and space (except C++ `string_view`).',
    internalWorking:
      'In-place filtering (such as removing spaces or normalizing case in C/C++) uses a `write` pointer, overwriting valid characters in $O(n)$ time and $O(1)$ space.',
    mermaidDiagram: `flowchart TD
  A["Scan i = 0..min(n,m)-1"] --> B{"s1[i] == s2[i]?"}
  B -- Yes --> A
  B -- No --> C["Return s1[i] - s2[i]"]`,
    dryRunAlgorithm: 'string_palindrome',
    levelContent: {
      Beginner: {
        focusTitle: 'Comparing & Slicing Strings',
        explanation:
          'Comparing `"apple"` and `"apricot"` stops at index 2 (`\'p\' < \'r\'`). Slicing `s[1:4]` creates a new 3-character string.',
        walkthrough: 'Trace character-by-character comparison and count how many indices are inspected.',
        keyTakeaway: 'Slicing is NOT O(1)—it copies `k` characters.',
      },
      Intermediate: {
        focusTitle: 'Zero-Copy Index Scanning',
        explanation:
          'Skip unwanted characters inline using `while` loops inside two-pointer scans instead of creating cleaned copies.',
        walkthrough: 'Filter non-alphanumeric characters on the fly during palindrome verification.',
        keyTakeaway: 'On-the-fly skipping achieves O(1) auxiliary space.',
      },
      Experienced: {
        focusTitle: 'Lexicographical Bounds & Prefix Sharing',
        explanation:
          'Compare longest common prefix strategies (horizontal vs vertical scanning vs sorting first and comparing only first and last strings).',
        walkthrough: 'Analyze sorting N strings of max length L: O(N L log N) due to string comparisons.',
        keyTakeaway: 'Remember that comparing two strings is O(L), not O(1), when analyzing sorting complexity.',
      },
    },
    codeExamples: {
      C: `int compareStrings(const char *a, const char *b) {
    int i = 0;
    while (a[i] && b[i] && a[i] == b[i]) i++;
    return (unsigned char)a[i] - (unsigned char)b[i];
}`,
      'C++': `#include <string>

int compareStrings(const std::string& a, const std::string& b) {
    return a.compare(b);
}`,
      Java: `public class StringOps {
    public static int compareStrings(String a, String b) {
        return a.compareTo(b);
    }
}`,
      'C#': `using System;

public static class StringOps {
    public static int CompareStrings(string a, string b) => string.CompareOrdinal(a, b);
}`,
      Python: `def compare_strings(a: str, b: str) -> int:
    if a < b:
        return -1
    if a > b:
        return 1
    return 0`,
    },
    complexity: {
      bestTime: { notation: 'O(1)', reasoning: 'First characters differ.' },
      averageTime: { notation: 'O(min(n, m))', reasoning: 'Stops at first mismatch or end of shorter string.' },
      worstTime: { notation: 'O(min(n, m))', reasoning: 'Identical strings compare all characters.' },
      auxiliarySpace: { notation: 'O(1)', reasoning: 'Compares characters in place without copying.' },
      totalSpace: { notation: 'O(n + m)', reasoning: 'Input strings of lengths n and m.' },
    },
    optimizationTechniques: ['Compare lengths first in $O(1)$ when testing exact equality or anagrams.'],
    commonMistakes: [
      'Assuming `s[l:r]` is $O(1)$ in Python/Java when analyzing algorithm complexity.',
      'Forgetting that sorting $N$ strings of length $L$ costs $O(N L \\log N)$, not $O(N \\log N)$.',
    ],
    problemSolvingPatterns: ['Lexicographical comparison', 'Longest common prefix'],
    practiceProblems: [
      {
        title: 'Longest Common Prefix',
        slug: 'longest-common-prefix',
        difficulty: 'Easy',
        url: 'https://leetcode.com/problems/longest-common-prefix/',
        relatedConcept: 'Vertical character-by-character comparison',
        recommendedOrder: 1,
      },
    ],
    assessment: [
      {
        id: 'str3-q1',
        question: 'What is the time complexity of sorting N strings, each of length L?',
        options: ['O(N log N)', 'O(N * L log N)', 'O(L log L)', 'O(N + L)'],
        correctIndex: 1,
        explanation: 'Each of the O(N log N) comparisons takes up to O(L) time.',
      },
    ],
    topicSummary: 'String comparison takes O(min(n, m)) and slicing takes O(k); account for L when sorting strings.',
    revisionChecklist: ['Account for string length L in comparison/sorting complexity.'],
  },
  {
    order: 4,
    slug: 'string-reversal-and-palindromes',
    title: 'Reversal & Palindrome Techniques',
    introduction:
      'Palindromes and reversals are classic two-pointer problems—both from the outside in and from the center out.',
    learningObjectives: [
      'Check palindromes in O(n) time and O(1) space while skipping non-alphanumeric characters.',
      'Apply Expand-Around-Center to find the Longest Palindromic Substring in O(n^2) time and O(1) space.',
    ],
    prerequisites: ['Core Operations: Traversal, Comparison & Substrings'],
    conceptExplanation:
      '1. **Converging Two Pointers**: Check if a string is a palindrome by advancing `left` and `right` inward.\n2. **Expand Around Center**: Every palindrome has a center (either a single character for odd length or between two characters for even length). Expanding from all $2n - 1$ centers finds the longest palindromic substring in $O(n^2)$ time and $O(1)$ space.',
    internalWorking:
      'Skipping non-alphanumeric characters inline with `while (left < right && !isalnum(s[left])) left++` avoids allocating a cleaned copy of the string.',
    mermaidDiagram: `flowchart TD
  A["left = 0, right = n - 1"] --> B{"left < right?"}
  B -- Yes --> C["Skip non-alnum; compare lower(s[left]) == lower(s[right])"]
  C -- Match --> D["left++, right--"]
  C -- Mismatch --> E["Return false"]
  D --> B`,
    dryRunAlgorithm: 'string_palindrome',
    levelContent: {
      Beginner: {
        focusTitle: 'Outside-In Palindrome Check',
        explanation:
          'Compare the first and last letters, then step inward. If any pair differs, it is not a palindrome.',
        walkthrough: 'Trace `"racecar"`: r==r, a==a, c==c, pointers meet at e -> True.',
        keyTakeaway: 'Use converging pointers for O(1) extra space.',
      },
      Intermediate: {
        focusTitle: 'Expand Around Center (Longest Palindrome)',
        explanation:
          'Check both odd-length centers `(i, i)` and even-length centers `(i, i + 1)` to cover all palindromic substrings.',
        walkthrough: 'For `"babad"`, expanding around `i=1` (`\'a\'`) yields `"bab"`.',
        keyTakeaway: 'There are $2n - 1$ centers, giving $O(n^2)$ time and $O(1)$ space.',
      },
      Experienced: {
        focusTitle: 'Palindromic Substrings & Manacher Preview',
        explanation:
          'Compare Expand-Around-Center ($O(n^2)$ time, $O(1)$ space) vs 2D DP ($O(n^2)$ time, $O(n^2)$ space) vs Manacher’s algorithm ($O(n)$ time).',
        walkthrough: 'In interviews, Expand-Around-Center is preferred over DP because it uses O(1) auxiliary space.',
        keyTakeaway: 'Always handle both odd and even palindrome centers.',
      },
    },
    codeExamples: {
      C: `#include <ctype.h>
#include <stdbool.h>
#include <string.h>

bool isValidPalindrome(const char *s) {
    int left = 0, right = (int)strlen(s) - 1;
    while (left < right) {
        while (left < right && !isalnum((unsigned char)s[left])) left++;
        while (left < right && !isalnum((unsigned char)s[right])) right--;
        if (tolower((unsigned char)s[left]) != tolower((unsigned char)s[right])) return false;
        left++; right--;
    }
    return true;
}`,
      'C++': `#include <cctype>
#include <string>

bool isValidPalindrome(const std::string& s) {
    int left = 0, right = static_cast<int>(s.size()) - 1;
    while (left < right) {
        while (left < right && !std::isalnum(static_cast<unsigned char>(s[left]))) left++;
        while (left < right && !std::isalnum(static_cast<unsigned char>(s[right]))) right--;
        if (std::tolower(static_cast<unsigned char>(s[left])) !=
            std::tolower(static_cast<unsigned char>(s[right]))) return false;
        left++; right--;
    }
    return true;
}`,
      Java: `public class PalindromeLesson {
    public static boolean isValidPalindrome(String s) {
        int left = 0, right = s.length() - 1;
        while (left < right) {
            while (left < right && !Character.isLetterOrDigit(s.charAt(left))) left++;
            while (left < right && !Character.isLetterOrDigit(s.charAt(right))) right--;
            if (Character.toLowerCase(s.charAt(left)) != Character.toLowerCase(s.charAt(right)))
                return false;
            left++; right--;
        }
        return true;
    }
}`,
      'C#': `public static class PalindromeLesson {
    public static bool IsValidPalindrome(string s) {
        int left = 0, right = s.Length - 1;
        while (left < right) {
            while (left < right && !char.IsLetterOrDigit(s[left])) left++;
            while (left < right && !char.IsLetterOrDigit(s[right])) right--;
            if (char.ToLowerInvariant(s[left]) != char.ToLowerInvariant(s[right])) return false;
            left++; right--;
        }
        return true;
    }
}`,
      Python: `def is_valid_palindrome(s: str) -> bool:
    left, right = 0, len(s) - 1
    while left < right:
        while left < right and not s[left].isalnum():
            left += 1
        while left < right and not s[right].isalnum():
            right -= 1
        if s[left].lower() != s[right].lower():
            return False
        left += 1
        right -= 1
    return True`,
    },
    complexity: {
      bestTime: { notation: 'O(1)', reasoning: 'Mismatched outer alphanumeric characters return immediately.' },
      averageTime: { notation: 'O(n)', reasoning: 'Each pointer visits each character at most once.' },
      worstTime: { notation: 'O(n)', reasoning: 'Valid palindrome scans all n characters.' },
      auxiliarySpace: { notation: 'O(1)', reasoning: 'Skips non-alphanumeric characters in place without creating a filtered string.' },
      totalSpace: { notation: 'O(n)', reasoning: 'Input string of length n.' },
    },
    optimizationTechniques: ['Keep `left < right` inside the inner skipping loops to avoid out-of-bounds reads.'],
    commonMistakes: [
      'Forgetting `left < right` in the inner `while (!isalnum(...))` loop on strings with only punctuation like `".,"`.',
    ],
    problemSolvingPatterns: ['Outside-in two pointers', 'Expand around center'],
    practiceProblems: [
      {
        title: 'Valid Palindrome',
        slug: 'valid-palindrome',
        difficulty: 'Easy',
        url: 'https://leetcode.com/problems/valid-palindrome/',
        relatedConcept: 'In-place filtered two pointers',
        recommendedOrder: 1,
      },
      {
        title: 'Reverse String',
        slug: 'reverse-string',
        difficulty: 'Easy',
        url: 'https://leetcode.com/problems/reverse-string/',
        relatedConcept: 'In-place character swap',
        recommendedOrder: 2,
      },
      {
        title: 'Longest Palindromic Substring',
        slug: 'longest-palindromic-substring',
        difficulty: 'Medium',
        url: 'https://leetcode.com/problems/longest-palindromic-substring/',
        relatedConcept: 'Expand around 2n - 1 centers',
        recommendedOrder: 3,
      },
    ],
    assessment: [
      {
        id: 'str4-q1',
        question: 'Why does Expand-Around-Center check 2n - 1 centers instead of n?',
        options: [
          'To handle both odd-length (single char) and even-length (between two chars) palindromes',
          'Because strings are 1-indexed',
          'To double the space complexity',
          'To check uppercase and lowercase separately',
        ],
        correctIndex: 0,
        explanation: 'n single-char centers + (n - 1) between-char centers = 2n - 1.',
      },
    ],
    topicSummary: 'Use two pointers for O(n)/O(1) palindrome checks and Expand-Around-Center for longest palindromic substrings.',
    revisionChecklist: ['Guard inner while-loops with `left < right`.'],
  },
  {
    order: 5,
    slug: 'anagrams-and-frequency-counting',
    title: 'Anagrams & Character Frequency Counting',
    introduction:
      'Two strings are anagrams if they contain the exact same characters with the exact same frequencies.',
    learningObjectives: [
      'Use a 26-element frequency array to check anagrams in O(n) time and O(1) space.',
      'Group anagrams using canonical frequency-tuple keys instead of O(k log k) sorting.',
    ],
    prerequisites: ['String Fundamentals & Character Encodings'],
    conceptExplanation:
      'Increment `counts[s[i] - \'a\']` for string `s` and decrement for string `t`. If all 26 counts return to `0`, `s` and `t` are anagrams.\n\nWhen grouping $N$ anagrams of length $K$, sorting each string takes $O(N K \\log K)$, whereas building a 26-count tuple key takes $O(N K)$ time!',
    internalWorking:
      'A fixed `int[26]` array occupies 104 bytes on the stack, avoiding heap-allocated HashMap entries.',
    mermaidDiagram: `flowchart LR
  A["Check len(s) == len(t)"] --> B["+1 for s[i], -1 for t[i] in counts[26]"]
  B --> C{"All 26 == 0?"}
  C -- Yes --> D["Valid Anagram"]
  C -- No --> E["Not Anagram"]`,
    dryRunAlgorithm: 'string_sliding_window',
    levelContent: {
      Beginner: {
        focusTitle: 'Counting Letters with a 26-Slot Array',
        explanation:
          'Think of 26 jars labeled `a` through `z`. Add 1 marble for each letter in `s`, remove 1 for each letter in `t`. Empty jars mean an anagram!',
        walkthrough: 'First check `len(s) == len(t)`—if lengths differ, return False immediately.',
        keyTakeaway: 'A 26-slot array gives O(1) auxiliary space for lowercase English strings.',
      },
      Intermediate: {
        focusTitle: 'Grouping Anagrams',
        explanation:
          'Use a HashMap mapping a canonical key (either sorted word or `#`-delimited 26-count tuple) to a list of original words.',
        walkthrough: 'Compare `O(N K log K)` sorted-key vs `O(N K)` count-key.',
        keyTakeaway: 'Count-tuple keys beat sorting when K is large.',
      },
      Experienced: {
        focusTitle: 'Unicode Follow-up & Rolling Frequency Windows',
        explanation:
          'When inputs contain arbitrary Unicode, replace `int[26]` with a HashMap (`O(U)` space where `U` is unique characters).',
        walkthrough: 'Combine frequency arrays with sliding window (`Find All Anagrams in a String`) using a `matches` counter.',
        keyTakeaway: 'Maintain a single `matches` integer to avoid scanning all 26 buckets per window slide.',
      },
    },
    codeExamples: {
      C: `#include <stdbool.h>
#include <string.h>

bool isAnagram(const char *s, const char *t) {
    size_t n = strlen(s);
    if (n != strlen(t)) return false;
    int counts[26] = {0};
    for (size_t i = 0; i < n; i++) {
        counts[s[i] - 'a']++;
        counts[t[i] - 'a']--;
    }
    for (int i = 0; i < 26; i++) if (counts[i] != 0) return false;
    return true;
}`,
      'C++': `#include <array>
#include <string>

bool isAnagram(const std::string& s, const std::string& t) {
    if (s.size() != t.size()) return false;
    std::array<int, 26> counts{};
    for (size_t i = 0; i < s.size(); i++) {
        counts[s[i] - 'a']++;
        counts[t[i] - 'a']--;
    }
    for (int c : counts) if (c != 0) return false;
    return true;
}`,
      Java: `public class AnagramLesson {
    public static boolean isAnagram(String s, String t) {
        if (s.length() != t.length()) return false;
        int[] counts = new int[26];
        for (int i = 0; i < s.length(); i++) {
            counts[s.charAt(i) - 'a']++;
            counts[t.charAt(i) - 'a']--;
        }
        for (int c : counts) if (c != 0) return false;
        return true;
    }
}`,
      'C#': `public static class AnagramLesson {
    public static bool IsAnagram(string s, string t) {
        if (s.Length != t.Length) return false;
        int[] counts = new int[26];
        for (int i = 0; i < s.Length; i++) {
            counts[s[i] - 'a']++;
            counts[t[i] - 'a']--;
        }
        foreach (int c in counts) if (c != 0) return false;
        return true;
    }
}`,
      Python: `def is_anagram(s: str, t: str) -> bool:
    if len(s) != len(t):
        return False
    counts = [0] * 26
    for cs, ct in zip(s, t):
        counts[ord(cs) - ord('a')] += 1
        counts[ord(ct) - ord('a')] -= 1
    return all(c == 0 for c in counts)`,
    },
    complexity: {
      bestTime: { notation: 'O(1)', reasoning: 'Different string lengths return false immediately.' },
      averageTime: { notation: 'O(n)', reasoning: 'Single pass of n steps plus constant 26-bucket check.' },
      worstTime: { notation: 'O(n)', reasoning: 'Always bounded by n + 26.' },
      auxiliarySpace: { notation: 'O(1)', reasoning: 'Fixed 26-element integer array independent of n.' },
      totalSpace: { notation: 'O(n)', reasoning: 'Two input strings of length n.' },
    },
    optimizationTechniques: ['Return `false` immediately if `s.length() != t.length()`.'],
    commonMistakes: ['Using `int[26]` when the problem allows uppercase, spaces, or Unicode characters.'],
    problemSolvingPatterns: ['Frequency array counting', 'Canonical hash key'],
    practiceProblems: [
      {
        title: 'Valid Anagram',
        slug: 'valid-anagram',
        difficulty: 'Easy',
        url: 'https://leetcode.com/problems/valid-anagram/',
        relatedConcept: '26-bucket frequency array',
        recommendedOrder: 1,
      },
      {
        title: 'Group Anagrams',
        slug: 'group-anagrams',
        difficulty: 'Medium',
        url: 'https://leetcode.com/problems/group-anagrams/',
        relatedConcept: 'Frequency-key HashMap grouping',
        recommendedOrder: 2,
      },
    ],
    assessment: [
      {
        id: 'str5-q1',
        question: 'Why is the auxiliary space of `int[26]` for lowercase English anagrams considered O(1)?',
        options: [
          'The alphabet size 26 is constant and does not grow with input length n',
          'Arrays do not use memory',
          'The compiler deletes the array',
          'It only works for n <= 26',
        ],
        correctIndex: 0,
        explanation: 'Fixed-size alphabet storage is independent of input length n.',
      },
    ],
    topicSummary: 'Frequency arrays solve lowercase anagram checks in O(n) time and O(1) auxiliary space.',
    revisionChecklist: ['Always check `len(s) == len(t)` first; adapt to HashMap for Unicode.'],
  },
  {
    order: 6,
    slug: 'sliding-window-on-strings',
    title: 'Sliding Window on Strings',
    introduction:
      'Variable-size sliding windows solve substring optimization problems (longest unique substring, minimum window substring) in O(n) time.',
    learningObjectives: [
      'Maintain a valid substring window `[left, right]` with a last-seen index map.',
      'Implement the Minimum Window Substring `have == need` invariant.',
    ],
    prerequisites: ['Anagrams & Character Frequency Counting'],
    conceptExplanation:
      'In **Longest Substring Without Repeating Characters**, expand `right`. If `s[right]` was already seen at index `prev >= left`, jump `left = prev + 1` directly—ensuring `left` never moves backward.',
    internalWorking:
      'Because `left` and `right` only move forward from `0` to `n - 1`, each character is processed in $O(1)$ amortized time.',
    mermaidDiagram: `flowchart TD
  A["left = 0, lastSeen = {}"] --> B{"right < n?"}
  B -- Yes --> C{"s[right] seen >= left?"}
  C -- Yes --> D["left = lastSeen[s[right]] + 1"]
  C -- No --> E["lastSeen[s[right]] = right; update best"]
  D --> E
  E --> B`,
    dryRunAlgorithm: 'string_sliding_window',
    levelContent: {
      Beginner: {
        focusTitle: 'Jumping the Left Pointer',
        explanation:
          'Keep a bookmark of the last place you saw each letter. When you see a repeat inside your window, jump `left` just past the old bookmark!',
        walkthrough: 'Trace `"abcabcbb"`: window grows to `"abc"` (len 3), then jumps `left` when the second `\'a\'` arrives.',
        keyTakeaway: 'Never let `left` move backward—check `lastSeen[ch] >= left`.',
      },
      Intermediate: {
        focusTitle: 'Minimum Window Substring Pattern',
        explanation:
          'Track `need` (unique required chars) and `have` (chars meeting required frequency). Expand `right` until `have == need`, then shrink `left` to minimize length.',
        walkthrough: 'Count `have == need` in O(1) per step instead of comparing two maps.',
        keyTakeaway: 'The `expand -> satisfy -> shrink` template solves most hard substring window problems.',
      },
      Experienced: {
        focusTitle: 'ASCII Array Optimization & Exact-K Windows',
        explanation:
          'Replace `HashMap<Character, Integer>` with `int[128]` initialized to `-1` for faster cache performance on ASCII strings.',
        walkthrough: 'For "exactly K distinct characters", compute `atMost(K) - atMost(K - 1)`.',
        keyTakeaway: '`atMost(K) - atMost(K - 1)` converts non-monotonic "exact K" windows into monotonic ones.',
      },
    },
    codeExamples: {
      C: `#include <string.h>

int lengthOfLongestSubstring(const char *s) {
    int lastSeen[256];
    for (int i = 0; i < 256; i++) lastSeen[i] = -1;
    int left = 0, best = 0, n = (int)strlen(s);
    for (int right = 0; right < n; right++) {
        unsigned char c = (unsigned char)s[right];
        if (lastSeen[c] >= left) left = lastSeen[c] + 1;
        lastSeen[c] = right;
        if (right - left + 1 > best) best = right - left + 1;
    }
    return best;
}`,
      'C++': `#include <algorithm>
#include <array>
#include <string>

int lengthOfLongestSubstring(const std::string& s) {
    std::array<int, 256> lastSeen;
    lastSeen.fill(-1);
    int left = 0, best = 0;
    for (int right = 0; right < static_cast<int>(s.size()); right++) {
        unsigned char c = static_cast<unsigned char>(s[right]);
        if (lastSeen[c] >= left) left = lastSeen[c] + 1;
        lastSeen[c] = right;
        best = std::max(best, right - left + 1);
    }
    return best;
}`,
      Java: `import java.util.Arrays;

public class StringSlidingWindow {
    public static int lengthOfLongestSubstring(String s) {
        int[] lastSeen = new int[256];
        Arrays.fill(lastSeen, -1);
        int left = 0, best = 0;
        for (int right = 0; right < s.length(); right++) {
            char c = s.charAt(right);
            if (lastSeen[c] >= left) left = lastSeen[c] + 1;
            lastSeen[c] = right;
            best = Math.max(best, right - left + 1);
        }
        return best;
    }
}`,
      'C#': `using System;

public static class StringSlidingWindow {
    public static int LengthOfLongestSubstring(string s) {
        int[] lastSeen = new int[256];
        Array.Fill(lastSeen, -1);
        int left = 0, best = 0;
        for (int right = 0; right < s.Length; right++) {
            char c = s[right];
            if (lastSeen[c] >= left) left = lastSeen[c] + 1;
            lastSeen[c] = right;
            best = Math.Max(best, right - left + 1);
        }
        return best;
    }
}`,
      Python: `def length_of_longest_substring(s: str) -> int:
    last_seen: dict[str, int] = {}
    left = best = 0
    for right, ch in enumerate(s):
        if ch in last_seen and last_seen[ch] >= left:
            left = last_seen[ch] + 1
        last_seen[ch] = right
        best = max(best, right - left + 1)
    return best`,
    },
    complexity: {
      bestTime: { notation: 'O(n)', reasoning: 'Single pass over all n characters.' },
      averageTime: { notation: 'O(n)', reasoning: 'Each character is visited once by right with O(1) lookup.' },
      worstTime: { notation: 'O(n)', reasoning: 'Left pointer jumps in O(1) without backtracking.' },
      auxiliarySpace: { notation: 'O(min(n, m))', reasoning: 'Stores at most m distinct characters from the alphabet.' },
      totalSpace: { notation: 'O(n)', reasoning: 'Input string plus character index table.' },
    },
    optimizationTechniques: ['Use `lastSeen[ch] >= left` so you do not have to delete stale entries left of `left`.'],
    commonMistakes: [
      'Setting `left = lastSeen[ch] + 1` without checking `lastSeen[ch] >= left`, which can move `left` backward!',
    ],
    problemSolvingPatterns: ['Last-seen jump window', 'Minimum window `have == need`'],
    practiceProblems: [
      {
        title: 'Longest Substring Without Repeating Characters',
        slug: 'longest-substring-without-repeating-characters',
        difficulty: 'Medium',
        url: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/',
        relatedConcept: 'Variable sliding window with last-seen map',
        recommendedOrder: 1,
      },
      {
        title: 'Minimum Window Substring',
        slug: 'minimum-window-substring',
        difficulty: 'Hard',
        url: 'https://leetcode.com/problems/minimum-window-substring/',
        relatedConcept: 'Expand-satisfy-shrink frequency window',
        recommendedOrder: 2,
      },
    ],
    assessment: [
      {
        id: 'str6-q1',
        question: 'Why must we check `lastSeen[ch] >= left` before updating `left = lastSeen[ch] + 1`?',
        options: [
          'To prevent left from jumping backward to an occurrence outside the current window',
          'To avoid dividing by zero',
          'To keep the string sorted',
          'To reduce space complexity to O(1)',
        ],
        correctIndex: 0,
        explanation: 'Characters seen before `left` are no longer in the active window.',
      },
    ],
    topicSummary: 'Sliding windows solve substring uniqueness and containment problems in O(n) time.',
    revisionChecklist: ['Always verify `lastSeen[ch] >= left` so `left` is monotonic.'],
  },
  {
    order: 7,
    slug: 'pattern-matching-and-kmp',
    title: 'Pattern Matching & KMP Algorithm',
    introduction:
      'Finding a pattern of length m inside text of length n takes O(n * m) naively, but KMP achieves guaranteed O(n + m) time.',
    learningObjectives: [
      'Explain why naive pattern matching degrades to O(n * m) on repetitive strings.',
      'Build the KMP Longest Prefix Suffix (LPS) table in O(m) time and match in O(n) time.',
    ],
    prerequisites: ['Core Operations: Traversal, Comparison & Substrings'],
    conceptExplanation:
      'When a mismatch happens at `pattern[j]`, naive search resets `i` backward and restarts `j = 0`. **KMP** never moves text pointer `i` backward! Instead, it consults `lps[j - 1]`—the length of the longest proper prefix of `pattern[0..j-1]` that is also a suffix—to skip redundant comparisons.',
    internalWorking:
      'Building `lps` takes amortized $O(m)$ time because `length` increases by at most 1 per iteration and never becomes negative. Matching then takes $O(n)$ time.',
    mermaidDiagram: `flowchart TD
  A["Build LPS table in O(m)"] --> B["Scan text[i] vs pattern[j]"]
  B -- Match --> C["i++, j++"]
  B -- Mismatch --> D{"j > 0?"}
  D -- Yes --> E["j = lps[j - 1] (no i backtrack)"]
  D -- No --> F["i++"]`,
    dryRunAlgorithm: 'string_kmp_prefix',
    levelContent: {
      Beginner: {
        focusTitle: 'Why Naive Search Wastes Work',
        explanation:
          'Imagine searching for `"aaab"` in `"aaaaaab"`. Naive search re-checks the same `a`s over and over. KMP remembers how many `a`s already matched.',
        walkthrough: 'Trace building the LPS array on `"ababaca"` to see prefix-suffix reuse.',
        keyTakeaway: 'KMP avoids re-reading characters in the text.',
      },
      Intermediate: {
        focusTitle: 'Constructing & Using the LPS Array',
        explanation:
          '`lps[i]` stores the longest proper prefix of `pattern[0..i]` that equals a suffix of `pattern[0..i]`.',
        walkthrough: 'When `j == m`, return `i - m` as the first match index.',
        keyTakeaway: 'Total time is guaranteed O(n + m) with O(m) auxiliary space.',
      },
      Experienced: {
        focusTitle: 'KMP vs Rabin-Karp vs Z-Algorithm',
        explanation:
          'Compare deterministic $O(n + m)$ KMP/Z-algorithm against expected $O(n + m)$ Rabin-Karp rolling hash (which shines for multi-pattern or 2D matching).',
        walkthrough: 'Note that `Repeated Substring Pattern` can be solved via `lps[n - 1]` (`n % (n - lps[n - 1]) == 0`).',
        keyTakeaway: 'KMP has zero hash collisions and strict worst-case O(n + m) guarantees.',
      },
    },
    codeExamples: {
      C: `#include <stdlib.h>
#include <string.h>

int strStrKMP(const char *text, const char *pat) {
    int n = (int)strlen(text), m = (int)strlen(pat);
    if (m == 0) return 0;
    int *lps = (int *)calloc((size_t)m, sizeof(int));
    for (int i = 1, len = 0; i < m; ) {
        if (pat[i] == pat[len]) lps[i++] = ++len;
        else if (len) len = lps[len - 1];
        else lps[i++] = 0;
    }
    int i = 0, j = 0;
    while (i < n) {
        if (text[i] == pat[j]) { i++; j++; if (j == m) { free(lps); return i - m; } }
        else if (j) j = lps[j - 1];
        else i++;
    }
    free(lps);
    return -1;
}`,
      'C++': `#include <string>
#include <vector>

int strStrKMP(const std::string& text, const std::string& pat) {
    if (pat.empty()) return 0;
    int n = static_cast<int>(text.size()), m = static_cast<int>(pat.size());
    std::vector<int> lps(m, 0);
    for (int i = 1, len = 0; i < m; ) {
        if (pat[i] == pat[len]) lps[i++] = ++len;
        else if (len) len = lps[len - 1];
        else lps[i++] = 0;
    }
    for (int i = 0, j = 0; i < n; ) {
        if (text[i] == pat[j]) { i++; j++; if (j == m) return i - m; }
        else if (j) j = lps[j - 1];
        else i++;
    }
    return -1;
}`,
      Java: `public class KmpLesson {
    public static int strStr(String text, String pat) {
        if (pat.isEmpty()) return 0;
        int n = text.length(), m = pat.length();
        int[] lps = new int[m];
        for (int i = 1, len = 0; i < m; ) {
            if (pat.charAt(i) == pat.charAt(len)) lps[i++] = ++len;
            else if (len != 0) len = lps[len - 1];
            else lps[i++] = 0;
        }
        for (int i = 0, j = 0; i < n; ) {
            if (text.charAt(i) == pat.charAt(j)) {
                i++; j++;
                if (j == m) return i - m;
            } else if (j != 0) j = lps[j - 1];
            else i++;
        }
        return -1;
    }
}`,
      'C#': `public static class KmpLesson {
    public static int StrStr(string text, string pat) {
        if (pat.Length == 0) return 0;
        int n = text.Length, m = pat.Length;
        int[] lps = new int[m];
        for (int i = 1, len = 0; i < m; ) {
            if (pat[i] == pat[len]) lps[i++] = ++len;
            else if (len != 0) len = lps[len - 1];
            else lps[i++] = 0;
        }
        for (int i = 0, j = 0; i < n; ) {
            if (text[i] == pat[j]) {
                i++; j++;
                if (j == m) return i - m;
            } else if (j != 0) j = lps[j - 1];
            else i++;
        }
        return -1;
    }
}`,
      Python: `def str_str_kmp(text: str, pat: str) -> int:
    if not pat:
        return 0
    lps = [0] * len(pat)
    length, i = 0, 1
    while i < len(pat):
        if pat[i] == pat[length]:
            length += 1
            lps[i] = length
            i += 1
        elif length != 0:
            length = lps[length - 1]
        else:
            lps[i] = 0
            i += 1
    i = j = 0
    while i < len(text):
        if text[i] == pat[j]:
            i += 1; j += 1
            if j == len(pat):
                return i - j
        elif j != 0:
            j = lps[j - 1]
        else:
            i += 1
    return -1`,
    },
    complexity: {
      bestTime: { notation: 'O(m)', reasoning: 'Pattern matches at index 0 after building LPS of length m.' },
      averageTime: { notation: 'O(n + m)', reasoning: 'LPS construction takes O(m) and text scan takes O(n).' },
      worstTime: { notation: 'O(n + m)', reasoning: 'Text pointer i never backtracks; pattern pointer j decreases at most n times total.' },
      auxiliarySpace: { notation: 'O(m)', reasoning: 'Stores the LPS integer array of size m.' },
      totalSpace: { notation: 'O(n + m)', reasoning: 'Text, pattern, and LPS array.' },
    },
    optimizationTechniques: ['Use KMP when worst-case O(n + m) is required without hash collision risk.'],
    commonMistakes: [
      'Incrementing `i` when falling back `length = lps[length - 1]` (you must re-compare at the same `i`!).',
    ],
    problemSolvingPatterns: ['Prefix-suffix failure function (KMP)'],
    practiceProblems: [
      {
        title: 'Find the Index of the First Occurrence in a String',
        slug: 'find-the-index-of-the-first-occurrence-in-a-string',
        difficulty: 'Easy',
        url: 'https://leetcode.com/problems/find-the-index-of-the-first-occurrence-in-a-string/',
        relatedConcept: 'KMP / substring search',
        recommendedOrder: 1,
      },
      {
        title: 'Repeated Substring Pattern',
        slug: 'repeated-substring-pattern',
        difficulty: 'Easy',
        url: 'https://leetcode.com/problems/repeated-substring-pattern/',
        relatedConcept: 'KMP LPS period property',
        recommendedOrder: 2,
      },
    ],
    assessment: [
      {
        id: 'str7-q1',
        question: 'In KMP, what happens to the text pointer `i` on a mismatch when `j > 0`?',
        options: [
          'It stays at the same position while j falls back to lps[j - 1]',
          'It resets back to i - j + 1',
          'It skips ahead by m',
          'It terminates immediately',
        ],
        correctIndex: 0,
        explanation: 'Never backtracking `i` is what guarantees O(n + m) worst-case time.',
      },
    ],
    topicSummary: 'KMP preprocesses the pattern into an LPS table in O(m) to guarantee O(n + m) matching.',
    revisionChecklist: ['Do not increment `i` during `length = lps[length - 1]` fallback.'],
  },
  {
    order: 8,
    slug: 'string-interview-patterns-and-edge-cases',
    title: 'Edge Cases, Parsing & Interview Patterns',
    introduction:
      'Production and interview string problems often hinge on edge cases: empty strings, whitespace, signs, and integer overflow.',
    learningObjectives: [
      'Handle empty/whitespace-only inputs, leading zeros, and 32-bit signed integer overflow in parsing (`atoi`).',
      'Recognize when to combine strings with Tries, Stacks, or 2D DP (Edit Distance).',
    ],
    prerequisites: ['Sliding Window on Strings', 'Pattern Matching & KMP Algorithm'],
    conceptExplanation:
      'When parsing integers (`myAtoi`), check overflow **before** multiplying by 10: `if (res > (INT_MAX - digit) / 10)` clamp to `INT_MAX` or `INT_MIN`. For string transformation problems (`Edit Distance`), 2D DP compares insert, delete, and replace transitions in $O(n \\cdot m)$ time.',
    internalWorking:
      'Pre-checking `res > INT_MAX / 10 || (res == INT_MAX / 10 && digit > 7)` prevents undefined signed overflow in C/C++.',
    mermaidDiagram: `flowchart TD
  A["Trim leading spaces"] --> B["Read optional +/- sign"]
  B --> C{"Next char is digit?"}
  C -- Yes --> D["Check 32-bit overflow before res*10+digit"]
  D --> C
  C -- No --> E["Return sign * res"]`,
    dryRunAlgorithm: 'string_palindrome',
    levelContent: {
      Beginner: {
        focusTitle: 'Common String Edge Cases',
        explanation:
          'Always test your code mentally on: `""` (empty), `"a"` (1 char), `"   "` (all spaces), and all-identical characters `"aaaa"`.',
        walkthrough: 'Trace `myAtoi("   -42")` step by step: skip spaces, capture `-`, parse `4`, then `2` -> `-42`.',
        keyTakeaway: 'Check empty string and whitespace boundaries before indexing `s[0]`.',
      },
      Intermediate: {
        focusTitle: 'Safe Overflow Checking in Parsing',
        explanation:
          'Never compute `res * 10 + digit` in 32-bit `int` and check afterward—it may already have overflowed!',
        walkthrough: 'Use `res > (Integer.MAX_VALUE - digit) / 10` before updating `res`.',
        keyTakeaway: 'Guard overflow before the arithmetic operation.',
      },
      Experienced: {
        focusTitle: 'Multi-Structure String Patterns',
        explanation:
          'Know when to reach for Trie (prefix dictionary), Monotonic Stack (Remove Duplicate Letters), or DP (Edit Distance / Regular Expression Matching).',
        walkthrough: 'Compress Edit Distance DP from $O(n \\cdot m)$ space to $O(\\min(n, m))$ space with a 1D rolling row.',
        keyTakeaway: 'Pair the problem constraint (prefix, nesting, window, edit cost) with the right auxiliary structure.',
      },
    },
    codeExamples: {
      C: `#include <ctype.h>
#include <limits.h>

int myAtoi(const char *s) {
    int i = 0, sign = 1, res = 0;
    while (s[i] == ' ') i++;
    if (s[i] == '+' || s[i] == '-') sign = (s[i++] == '-') ? -1 : 1;
    while (isdigit((unsigned char)s[i])) {
        int d = s[i++] - '0';
        if (res > (INT_MAX - d) / 10) return (sign == 1) ? INT_MAX : INT_MIN;
        res = res * 10 + d;
    }
    return sign * res;
}`,
      'C++': `#include <cctype>
#include <climits>
#include <string>

int myAtoi(const std::string& s) {
    size_t i = 0;
    int sign = 1, res = 0;
    while (i < s.size() && s[i] == ' ') i++;
    if (i < s.size() && (s[i] == '+' || s[i] == '-')) sign = (s[i++] == '-') ? -1 : 1;
    while (i < s.size() && std::isdigit(static_cast<unsigned char>(s[i]))) {
        int d = s[i++] - '0';
        if (res > (INT_MAX - d) / 10) return (sign == 1) ? INT_MAX : INT_MIN;
        res = res * 10 + d;
    }
    return sign * res;
}`,
      Java: `public class StringParsing {
    public static int myAtoi(String s) {
        int i = 0, n = s.length(), sign = 1, res = 0;
        while (i < n && s.charAt(i) == ' ') i++;
        if (i < n && (s.charAt(i) == '+' || s.charAt(i) == '-'))
            sign = (s.charAt(i++) == '-') ? -1 : 1;
        while (i < n && Character.isDigit(s.charAt(i))) {
            int d = s.charAt(i++) - '0';
            if (res > (Integer.MAX_VALUE - d) / 10)
                return (sign == 1) ? Integer.MAX_VALUE : Integer.MIN_VALUE;
            res = res * 10 + d;
        }
        return sign * res;
    }
}`,
      'C#': `public static class StringParsing {
    public static int MyAtoi(string s) {
        int i = 0, n = s.Length, sign = 1, res = 0;
        while (i < n && s[i] == ' ') i++;
        if (i < n && (s[i] == '+' || s[i] == '-'))
            sign = (s[i++] == '-') ? -1 : 1;
        while (i < n && char.IsDigit(s[i])) {
            int d = s[i++] - '0';
            if (res > (int.MaxValue - d) / 10)
                return (sign == 1) ? int.MaxValue : int.MinValue;
            res = res * 10 + d;
        }
        return sign * res;
    }
}`,
      Python: `def my_atoi(s: str) -> int:
    INT_MAX, INT_MIN = 2**31 - 1, -(2**31)
    i, n = 0, len(s)
    while i < n and s[i] == ' ':
        i += 1
    sign = 1
    if i < n and s[i] in ('+', '-'):
        sign = -1 if s[i] == '-' else 1
        i += 1
    res = 0
    while i < n and s[i].isdigit():
        d = ord(s[i]) - ord('0')
        if res > (INT_MAX - d) // 10:
            return INT_MAX if sign == 1 else INT_MIN
        res = res * 10 + d
        i += 1
    return sign * res`,
    },
    complexity: {
      bestTime: { notation: 'O(1)', reasoning: 'Non-digit leading character stops parsing immediately.' },
      averageTime: { notation: 'O(n)', reasoning: 'Single pass through leading whitespace, sign, and digits.' },
      worstTime: { notation: 'O(n)', reasoning: 'Scans at most n characters.' },
      auxiliarySpace: { notation: 'O(1)', reasoning: 'Uses only scalar index, sign, and accumulator.' },
      totalSpace: { notation: 'O(n)', reasoning: 'Input string of length n.' },
    },
    optimizationTechniques: ['Check `res > (INT_MAX - d) / 10` before multiplying to prevent 32-bit overflow.'],
    commonMistakes: [
      'Calling `trim()` or slicing and creating unnecessary string copies.',
      'Checking overflow after `res = res * 10 + d` instead of before.',
    ],
    problemSolvingPatterns: ['State-machine string parsing', '2D string DP'],
    practiceProblems: [
      {
        title: 'String to Integer (atoi)',
        slug: 'string-to-integer-atoi',
        difficulty: 'Medium',
        url: 'https://leetcode.com/problems/string-to-integer-atoi/',
        relatedConcept: 'Overflow-safe string parsing',
        recommendedOrder: 1,
      },
      {
        title: 'Edit Distance',
        slug: 'edit-distance',
        difficulty: 'Hard',
        url: 'https://leetcode.com/problems/edit-distance/',
        relatedConcept: '2D string transformation DP',
        recommendedOrder: 2,
      },
    ],
    assessment: [
      {
        id: 'str8-q1',
        question: 'Why must overflow be checked *before* `res = res * 10 + d` in 32-bit integer parsing?',
        options: [
          'Once res * 10 overflows 32-bit signed int, the value wraps or triggers undefined behavior in C/C++',
          'Multiplication is slower after checking',
          'Strings cannot represent negative numbers',
          'It reduces space complexity',
        ],
        correctIndex: 0,
        explanation: 'Pre-checking `res > (INT_MAX - d) / 10` keeps all arithmetic within 32-bit bounds.',
      },
    ],
    topicSummary: 'Guard empty/whitespace edge cases and pre-check integer overflow in string parsing.',
    revisionChecklist: ['Test empty, whitespace, negative, and overflow cases on every string problem.'],
  },
];

export const STRINGS_TOPIC: CurriculumTopic = {
  slug: 'strings',
  title: 'Strings & Text Algorithms',
  description:
    'Master character encodings, immutability tradeoffs, palindromes, frequency counting, sliding windows, KMP pattern matching, and interview edge cases.',
  learningObjectives: [
    'Understand ASCII/Unicode encodings and O(n^2) vs O(n) string building.',
    'Solve palindrome, anagram, and sliding-window substring problems in 5 languages.',
    'Implement O(n + m) KMP pattern matching and overflow-safe string parsing.',
  ],
  prerequisites: ['Arrays & Contiguous Memory'],
  estimatedHours: 6,
  lessons: STRINGS_LESSONS,
};
