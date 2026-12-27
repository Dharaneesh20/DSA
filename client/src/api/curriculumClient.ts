import { getStoredToken } from './authClient';
import type { KnowledgeLevel, ProgrammingLanguage } from '../types/auth';

export interface LessonSummary {
  order: number;
  slug: string;
  title: string;
  introduction: string;
  problemCount: number;
  status: 'not_started' | 'started' | 'in_progress' | 'completed';
}

export interface TopicOverview {
  slug: string;
  title: string;
  description: string;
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
}

export interface PersonalizedNotes {
  markdown: string;
  knowledgeLevel: KnowledgeLevel;
  preferredLanguage: ProgrammingLanguage;
  modelUsed: string;
  generatedAt: string;
}

export interface LessonDetailResponse {
  ok: boolean;
  topic: {
    slug: string;
    title: string;
    totalLessons: number;
  };
  lesson: {
    order: number;
    slug: string;
    title: string;
    introduction: string;
    conceptExplanation: string;
    codeExamples: Record<ProgrammingLanguage, string>;
    complexity: {
      bestTime: ComplexityEntry;
      averageTime: ComplexityEntry;
      worstTime: ComplexityEntry;
      auxiliarySpace: ComplexityEntry;
      totalSpace: ComplexityEntry;
    };
    commonMistakes: string[];
    practiceProblems: PracticeProblemItem[];
    status: 'not_started' | 'started' | 'in_progress' | 'completed';
    completedAt: string | null;
  };
  defaultLanguage: ProgrammingLanguage;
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

export interface TopicCatalogItem {
  slug: string;
  title: string;
  description: string;
  totalLessons: number;
  completedLessons: number;
  completionPercent: number;
  solvedProblems: number;
}

export const curriculumClient = {
  getAllTopics(): Promise<{ ok: boolean; topics: TopicCatalogItem[] }> {
    return fetchAuthJson('/api/curriculum');
  },
  getTopic(topicSlug = 'arrays'): Promise<{ ok: boolean; topic: TopicOverview }> {
    return fetchAuthJson(`/api/curriculum/${topicSlug}`);
  },
  getLesson(topicSlug: string, lessonSlug: string): Promise<LessonDetailResponse> {
    return fetchAuthJson(`/api/curriculum/${topicSlug}/lessons/${lessonSlug}`);
  },
  generateNotes(
    topicSlug: string,
    lessonSlug: string,
    regenerate = false,
  ): Promise<{ ok: boolean; cached: boolean } & PersonalizedNotes> {
    return fetchAuthJson(`/api/curriculum/${topicSlug}/lessons/${lessonSlug}/notes`, {
      method: 'POST',
      body: JSON.stringify({ regenerate }),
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
    completed: boolean,
  ): Promise<{
    ok: boolean;
    problemSlug: string;
    status: 'not_started' | 'completed';
    totalProblemsSolved: number;
  }> {
    return fetchAuthJson(
      `/api/curriculum/${topicSlug}/lessons/${lessonSlug}/problems/${problemSlug}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ completed }),
      },
    );
  },
};
