import { getStoredToken } from './authClient';
import type { ExplanationStyle, KnowledgeLevel, ProgrammingLanguage } from '../types/auth';

export interface TopicAccuracyItem {
  lessonSlug: string;
  lessonTitle: string;
  attempts: number;
  solved: number;
  failed: number;
  accuracyPercent: number;
}

export interface RepeatedMistakeItem {
  tag: string;
  lessonSlug: string;
  count: number;
  lastOccurredAt: string;
}

export interface ImprovementPoint {
  index: number;
  date: string;
  lessonSlug: string;
  passed: boolean;
  cumulativeAccuracyPercent: number;
}

export interface AdaptiveRecommendationItem {
  id: string;
  type: 'revision' | 'challenge' | 'methodology';
  title: string;
  reason: string;
  actionLabel: string;
  actionPath: string;
  suggestedStrategy?: 'code-first';
}

export interface LearningAnalyticsResponse {
  ok: boolean;
  summary: {
    lessonsCompleted: number;
    totalMinutesSpent: number;
    problemsAttempted: number;
    problemsSolved: number;
    failedAttempts: number;
    overallAccuracyPercent: number | null;
    streakDays: number;
  };
  preferences: {
    knowledgeLevel: KnowledgeLevel;
    preferredLanguage: ProgrammingLanguage;
    preferredExplanationStyle: ExplanationStyle;
  };
  strengths: string[];
  improvementAreas: string[];
  repeatedMistakes: RepeatedMistakeItem[];
  topicAccuracy: TopicAccuracyItem[];
  improvementOverTime: ImprovementPoint[];
  recommendations: AdaptiveRecommendationItem[];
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

export const analyticsClient = {
  getProfile(): Promise<LearningAnalyticsResponse> {
    return fetchAuthJson('/api/analytics/profile');
  },
  recordAttempt(params: {
    topicSlug: string;
    lessonSlug: string;
    problemSlug: string;
    passed: boolean;
    durationMinutes: number;
    mistakeTag?: string;
  }): Promise<{ ok: boolean; totalProblemsSolved: number }> {
    return fetchAuthJson('/api/analytics/attempt', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  },
  recordStudyTime(params: {
    topicSlug: string;
    lessonSlug: string;
    durationMinutes: number;
  }): Promise<{ ok: boolean; addedMinutes: number }> {
    return fetchAuthJson('/api/analytics/study-time', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  },
};
