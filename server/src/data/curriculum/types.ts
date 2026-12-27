import type { ProgrammingLanguage } from '../../constants/learning.js';

export interface ComplexityEntry {
  notation: string;
  reasoning: string;
}

export interface LessonComplexity {
  bestTime: ComplexityEntry;
  averageTime: ComplexityEntry;
  worstTime: ComplexityEntry;
  auxiliarySpace: ComplexityEntry;
  totalSpace: ComplexityEntry;
}

export interface PracticeProblemRef {
  title: string;
  slug: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  url: string;
  relatedConcept: string;
  recommendedOrder: number;
}

export interface CurriculumLesson {
  order: number;
  slug: string;
  title: string;
  introduction: string;
  conceptExplanation: string;
  codeExamples: Record<ProgrammingLanguage, string>;
  complexity: LessonComplexity;
  commonMistakes: string[];
  practiceProblems: PracticeProblemRef[];
}

export interface CurriculumTopic {
  slug: string;
  title: string;
  description: string;
  lessons: CurriculumLesson[];
}
