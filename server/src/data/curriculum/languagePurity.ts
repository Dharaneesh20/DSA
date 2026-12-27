import type { ProgrammingLanguage } from '../../constants/learning.js';

/**
 * Forbidden language-specific markers when teaching a DIFFERENT selected language.
 * Used to validate both deterministic lesson content and LM Studio generated notes.
 */
const FORBIDDEN_MARKERS_BY_LANGUAGE: Record<ProgrammingLanguage, RegExp[]> = {
  C: [
    /\bstd::(?:string|vector|array|list)\b/i,
    /\bStringBuilder\b/,
    /\bArrayList\b/,
    /\bpublic\s+class\b/,
    /\bSystem\.out\.println\b/,
    /\bConsole\.WriteLine\b/,
    /\b__slots__\b/,
    /\bPython\b/,
    /\bJava\b/,
    /\bC#/i,
    /\bC\+\+/i,
  ],
  'C++': [
    /\bstrlen\s*\(/,
    /\bprintf\s*\(/,
    /\bmalloc\s*\(/,
    /\bfree\s*\(/,
    /\bStringBuilder\b/,
    /\bArrayList\b/,
    /\bSystem\.out\.println\b/,
    /\bConsole\.WriteLine\b/,
    /\b__slots__\b/,
    /\bdef\s+[a-z_]+\s*\(/,
    /\bJava\b/,
    /\bPython\b/,
    /\bC#/i,
    /\bC\/C\+\+/i,
    /\bin C,\b/i,
    /\bC char\*/i,
  ],
  Java: [
    /\bstrlen\s*\(/,
    /\bstd::(?:string|vector|array|list)\b/i,
    /\bConsole\.WriteLine\b/,
    /\b__slots__\b/,
    /\bdef\s+[a-z_]+\s*\(/,
    /\bPython\b/,
    /\bC#/i,
    /\bC\+\+/i,
    /\bC\/C\+\+/i,
    /\bin C,\b/i,
    /\bmalloc\s*\(/,
    /\bfree\s*\(/,
  ],
  'C#': [
    /\bstrlen\s*\(/,
    /\bstd::(?:string|vector|array|list)\b/i,
    /\bSystem\.out\.println\b/,
    /\bArrayList\b/,
    /\b__slots__\b/,
    /\bdef\s+[a-z_]+\s*\(/,
    /\bPython\b/,
    /\bJava\b/,
    /\bC\+\+/i,
    /\bC\/C\+\+/i,
    /\bin C,\b/i,
    /\bmalloc\s*\(/,
    /\bfree\s*\(/,
  ],
  Python: [
    /\bstrlen\s*\(/,
    /\bstd::(?:string|vector|array|list)\b/i,
    /\bStringBuilder\b/,
    /\bSystem\.out\.println\b/,
    /\bConsole\.WriteLine\b/,
    /\bpublic\s+class\b/,
    /\bJava\b/,
    /\bC#/i,
    /\bC\+\+/i,
    /\bC\/C\+\+/i,
    /\bin C,\b/i,
    /\bmalloc\s*\(/,
    /\bfree\s*\(/,
  ],
};

export function validateLanguagePurity(
  text: string,
  selectedLanguage: ProgrammingLanguage,
): { valid: boolean; violations: string[] } {
  const patterns = FORBIDDEN_MARKERS_BY_LANGUAGE[selectedLanguage];
  const violations: string[] = [];

  for (const regex of patterns) {
    const match = text.match(regex);
    if (match) {
      violations.push(`Disallowed reference for ${selectedLanguage}: "${match[0]}"`);
    }
  }

  return {
    valid: violations.length === 0,
    violations,
  };
}

/**
 * Strips cross-language sentences from legacy universal text so no unrelated
 * language details leak into the student's selected-language lesson.
 */
export function stripCrossLanguageSentences(
  text: string,
  selectedLanguage: ProgrammingLanguage,
): string {
  const paragraphs = text.split(/\n{2,}/);
  const cleanedParagraphs: string[] = [];

  for (const para of paragraphs) {
    // Split by sentence boundaries while keeping bullet lines intact
    const lines = para.split('\n');
    const keptLines: string[] = [];

    for (const line of lines) {
      const check = validateLanguagePurity(line, selectedLanguage);
      if (check.valid) {
        keptLines.push(line);
      } else {
        // Try sentence-level filtering inside the line
        const sentences = line.split(/(?<=[.!?])\s+/);
        const keptSentences = sentences.filter(
          (s) => validateLanguagePurity(s, selectedLanguage).valid,
        );
        if (keptSentences.length > 0) {
          keptLines.push(keptSentences.join(' '));
        }
      }
    }

    if (keptLines.length > 0) {
      cleanedParagraphs.push(keptLines.join('\n'));
    }
  }

  return cleanedParagraphs.join('\n\n').trim();
}
