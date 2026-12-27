import type { KnowledgeLevel, ProgrammingLanguage } from '../../constants/learning.js';
import type { AlgorithmKey } from '../../services/dryRunEngine.js';

export const UNIVERSAL_SECTIONS = [
  { id: 'overview', title: '1. Overview' },
  { id: 'learning-objectives', title: '2. Learning Objectives' },
  { id: 'prerequisites', title: '3. Prerequisites' },
  { id: 'fundamental-concepts', title: '4. Fundamental Concepts' },
  { id: 'internal-working', title: '5. Internal Working' },
  { id: 'visual-explanation', title: '6. Visual Explanation' },
  { id: 'operations-and-algorithms', title: '7. Operations & Algorithms' },
  { id: 'step-by-step-dry-runs', title: '8. Step-by-Step Dry Runs' },
  { id: 'language-implementation', title: '9. Language Implementation' },
  { id: 'time-complexity', title: '10. Time Complexity' },
  { id: 'space-complexity', title: '11. Space Complexity' },
  { id: 'optimization-techniques', title: '12. Optimization Techniques' },
  { id: 'common-mistakes', title: '13. Common Mistakes' },
  { id: 'problem-solving-patterns', title: '14. Problem-Solving Patterns' },
  { id: 'practice-problems', title: '15. Practice Problems' },
  { id: 'knowledge-assessment', title: '16. Knowledge Assessment' },
  { id: 'topic-summary', title: '17. Topic Summary' },
  { id: 'revision', title: '18. Revision' },
] as const;

export type UniversalSectionId = (typeof UNIVERSAL_SECTIONS)[number]['id'];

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

export interface LevelAdaptation {
  focusTitle: string;
  explanation: string;
  walkthrough: string;
  keyTakeaway: string;
}

export interface AssessmentQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface RawCurriculumLesson {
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

export interface RawCurriculumTopic {
  slug: string;
  title: string;
  description: string;
  lessons: RawCurriculumLesson[];
}

export interface CurriculumLesson extends RawCurriculumLesson {
  learningObjectives: string[];
  prerequisites: string[];
  internalWorking: string;
  mermaidDiagram: string;
  dryRunAlgorithm?: AlgorithmKey;
  levelContent: Record<KnowledgeLevel, LevelAdaptation>;
  optimizationTechniques: string[];
  problemSolvingPatterns: string[];
  assessment: AssessmentQuestion[];
  topicSummary: string;
  revisionChecklist: string[];
}

export interface CurriculumTopic {
  slug: string;
  title: string;
  description: string;
  learningObjectives?: string[];
  prerequisites?: string[];
  estimatedHours?: number;
  lessons: CurriculumLesson[];
}
