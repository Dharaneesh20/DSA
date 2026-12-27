import { getStoredToken } from './authClient';
import type { ExecutionTrace } from './playgroundClient';
import type { KnowledgeLevel, ProgrammingLanguage } from '../types/auth';

export type AiLessonMode =
  | 'default'
  | 'explain-differently'
  | 'another-example'
  | 'dry-run'
  | 'explain-complexity'
  | 'simplify'
  | 'advanced'
  | 'practice-questions';

export interface CurriculumCategoryMeta {
  id: 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';
  title: string;
  description: string;
}

export interface TopicCatalogItem {
  slug: string;
  title: string;
  categoryId: 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';
  difficulty: 'Beginner' | 'Intermediate' | 'Experienced';
  prerequisites: string[];
  estimatedHours: number;
  implemented: boolean;
  unlocked: boolean;
  description: string;
  totalLessons: number;
  completedLessons: number;
  completionPercent: number;
  solvedProblems: number;
}

export interface LessonSummary {
  order: number;
  slug: string;
  title: string;
  introduction: string;
  problemCount: number;
  status: 'not_started' | 'started' | 'in_progress' | 'completed';
  completedSectionsCount: number;
  totalSectionsCount: number;
  lastSectionId: string | null;
  assessmentPassed: boolean | null;
}

export interface TopicOverview {
  slug: string;
  title: string;
  description: string;
  learningObjectives: string[];
  prerequisites: string[];
  estimatedHours: number;
  estimatedEffortNote: string;
  totalLessons: number;
  completedLessons: number;
  completionPercent: number;
  solvedProblems: number;
  lessons: LessonSummary[];
}

export interface ComplexityEntry {
  notation: string;
  reasoning: string;
}

export interface PracticeProblemItem {
  title: string;
  slug: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  url: string;
  relatedConcept: string;
  recommendedOrder: number;
  status: 'not_started' | 'completed';
  notes: string;
}

export interface PracticeCatalogProblem extends PracticeProblemItem {
  topicSlug: string;
  topicTitle: string;
  lessonSlug: string;
  lessonTitle: string;
  attemptsCount: number;
  failedAttemptsCount: number;
}

export interface PersonalizedNotes {
  markdown: string;
  knowledgeLevel: KnowledgeLevel;
  preferredLanguage: ProgrammingLanguage;
  modelUsed: string;
  generatedAt: string;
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

export interface UniversalSectionMeta {
  id: string;
  title: string;
}

export interface LessonDetailResponse {
  ok: boolean;
  topic: {
    slug: string;
    title: string;
    totalLessons: number;
  };
  universalSections: UniversalSectionMeta[];
  knowledgeLevel: KnowledgeLevel;
  defaultLanguage: ProgrammingLanguage;
  lesson: {
    order: number;
    slug: string;
    title: string;
    introduction: string;
    learningObjectives: string[];
    prerequisites: string[];
    conceptExplanation: string;
    internalWorking: string;
    mermaidDiagram: string;
    levelContent: Record<KnowledgeLevel, LevelAdaptation>;
    codeExamples: Record<ProgrammingLanguage, string>;
    complexity: {
      bestTime: ComplexityEntry;
      averageTime: ComplexityEntry;
      worstTime: ComplexityEntry;
      auxiliarySpace: ComplexityEntry;
      totalSpace: ComplexityEntry;
    };
    optimizationTechniques: string[];
    commonMistakes: string[];
    problemSolvingPatterns: string[];
    practiceProblems: PracticeProblemItem[];
    assessment: AssessmentQuestion[];
    topicSummary: string;
    revisionChecklist: string[];
    status: 'not_started' | 'started' | 'in_progress' | 'completed';
    completedAt: string | null;
    completedSections: string[];
    lastSectionId: string | null;
    assessmentScore: number | null;
    assessmentPassed: boolean | null;
    revisionStatus: 'none' | 'needed' | 'reviewed';
  };
  dryRunTrace: ExecutionTrace | null;
  personalizedNotes: PersonalizedNotes | null;
  navigation: {
    previous: { slug: string; title: string } | null;
    next: { slug: string; title: string } | null;
  };
}

async function fetchAuthJson<T>(url: string, init?: RequestInit): Promise<T> {
  const token = getStoredToken();
  const res = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init?.headers,
    },
  });
  const data = (await res.json()) as T & { error?: { message?: string } };
  if (!res.ok) {
    throw new Error(data?.error?.message || `HTTP ${res.status} ${res.statusText}`);
  }
  return data;
}

export const curriculumClient = {
  getAllTopics(): Promise<{
    ok: boolean;
    categories: CurriculumCategoryMeta[];
    topics: TopicCatalogItem[];
  }> {
    return fetchAuthJson('/api/curriculum');
  },
  getPracticeProblems(): Promise<{ ok: boolean; problems: PracticeCatalogProblem[] }> {
    return fetchAuthJson('/api/curriculum/practice/all');
  },
  getTopic(topicSlug = 'arrays'): Promise<{ ok: boolean; topic: TopicOverview }> {
    return fetchAuthJson(`/api/curriculum/${topicSlug}`);
  },
  getLesson(topicSlug: string, lessonSlug: string): Promise<LessonDetailResponse> {
    return fetchAuthJson(`/api/curriculum/${topicSlug}/lessons/${lessonSlug}`);
  },
  updateSection(
    topicSlug: string,
    lessonSlug: string,
    sectionId: string,
    completed: boolean,
  ): Promise<{ ok: boolean; completedSections: string[]; lastSectionId: string | null }> {
    return fetchAuthJson(`/api/curriculum/${topicSlug}/lessons/${lessonSlug}/sections`, {
      method: 'PATCH',
      body: JSON.stringify({ sectionId, completed }),
    });
  },
  submitAssessment(
    topicSlug: string,
    lessonSlug: string,
    answers: Record<string, number>,
  ): Promise<{
    ok: boolean;
    scorePercent: number;
    passed: boolean;
    correctCount: number;
    totalQuestions: number;
    results: Array<{
      questionId: string;
      selectedIndex: number | null;
      correctIndex: number;
      isCorrect: boolean;
      explanation: string;
    }>;
  }> {
    return fetchAuthJson(`/api/curriculum/${topicSlug}/lessons/${lessonSlug}/assessment`, {
      method: 'POST',
      body: JSON.stringify({ answers }),
    });
  },
  generateNotes(
    topicSlug: string,
    lessonSlug: string,
    regenerate = false,
    mode: AiLessonMode = 'default',
  ): Promise<{ ok: boolean; cached: boolean } & PersonalizedNotes> {
    return fetchAuthJson(`/api/curriculum/${topicSlug}/lessons/${lessonSlug}/notes`, {
      method: 'POST',
      body: JSON.stringify({ regenerate, mode }),
    });
  },
  markCompleted(
    topicSlug: string,
    lessonSlug: string,
  ): Promise<{
    ok: boolean;
    lessonSlug: string;
    status: 'completed';
    completedLessonsInTopic: number;
    topicCompletionPercent: number;
  }> {
    return fetchAuthJson(`/api/curriculum/${topicSlug}/lessons/${lessonSlug}/complete`, {
      method: 'POST',
    });
  },
  toggleProblem(
    topicSlug: string,
    lessonSlug: string,
    problemSlug: string,
    completed?: boolean,
    notes?: string,
  ): Promise<{
    ok: boolean;
    problemSlug: string;
    status: 'not_started' | 'completed';
    notes: string;
    totalProblemsSolved: number;
  }> {
    return fetchAuthJson(
      `/api/curriculum/${topicSlug}/lessons/${lessonSlug}/problems/${problemSlug}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ completed, notes }),
      },
    );
  },
};
