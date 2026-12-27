export const KNOWLEDGE_LEVELS = ['Beginner', 'Intermediate', 'Experienced'] as const;
export type KnowledgeLevel = (typeof KNOWLEDGE_LEVELS)[number];

export const PROGRAMMING_LANGUAGES = ['C', 'C++', 'Java', 'C#', 'Python'] as const;
export type ProgrammingLanguage = (typeof PROGRAMMING_LANGUAGES)[number];

export const EXPLANATION_STYLES = [
  'adaptive',
  'concept-first',
  'code-first',
  'visual-first',
  'problem-first',
  'example-first',
] as const;
export type ExplanationStyle = (typeof EXPLANATION_STYLES)[number];

export const EXPLANATION_DEPTHS = ['concise', 'balanced', 'deep'] as const;
export type ExplanationDepth = (typeof EXPLANATION_DEPTHS)[number];

export interface AuthUser {
  id: string;
  username: string;
  email: string;
  role: 'student';
  createdAt: string;
}

export interface UserPreferences {
  knowledgeLevel: KnowledgeLevel;
  preferredLanguage: ProgrammingLanguage;
  preferredExplanationStyle: ExplanationStyle;
  explanationDepth: ExplanationDepth;
  leetcodeUsername?: string | null;
}

export interface LeetCodeSubmissionItem {
  title: string;
  titleSlug: string;
  timestamp: string;
  statusDisplay: string;
  lang: string;
}

export interface LeetCodeUserStats {
  username: string;
  name: string | null;
  avatar: string | null;
  ranking: number | null;
  reputation: number | null;
  totalSolved: number;
  easySolved: number;
  mediumSolved: number;
  hardSolved: number;
  recentSubmissions: LeetCodeSubmissionItem[];
  fetchedAt: string;
  sourceUrl: string;
}

export interface LeetCodeMonitorResponse {
  ok: boolean;
  configured: boolean;
  username: string | null;
  stats: LeetCodeUserStats | null;
}

export interface AuthResponse {
  ok: boolean;
  token: string;
  user: AuthUser;
  preferences: UserPreferences | null;
}

export interface MeResponse {
  ok: boolean;
  user: AuthUser;
  preferences: UserPreferences | null;
}

export interface LessonHistoryItem {
  id: string;
  topicSlug: string;
  topicTitle: string;
  lessonTitle: string;
  status: 'started' | 'in_progress' | 'completed';
  languageUsed: ProgrammingLanguage;
  startedAt: string;
  completedAt: string | null;
}

export interface DashboardData {
  ok: boolean;
  student: {
    id: string;
    username: string;
    email: string;
  };
  preferences: UserPreferences;
  onboarding: {
    isNewStudent: boolean;
    message: string | null;
  };
  currentTopic: {
    slug: string | null;
    title: string | null;
  } | null;
  progress: {
    completedTopicsCount: number;
    totalLessonsCompleted: number;
    totalProblemsSolved: number;
    overallCompletionPercent: number;
    topicProgress: Array<{
      topicSlug: string;
      topicTitle: string;
      status: 'not_started' | 'in_progress' | 'completed';
      completionPercent: number;
    }>;
  };
  streak: {
    days: number;
    lastActiveDate: string | null;
  };
  recentLessons: LessonHistoryItem[];
  recommendedNextLesson: {
    topicSlug: string;
    topicTitle: string;
    lessonTitle: string;
    summary: string;
    preferredLanguage: ProgrammingLanguage;
    curriculumReady: boolean;
    note: string;
  };
  practiceSection: {
    available: boolean;
    solvedCount: number;
    message: string;
  };
}
