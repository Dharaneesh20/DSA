import { env } from '../config/env.js';
import { LearningProgress } from '../models/LearningProgress.js';
import { LessonHistory } from '../models/LessonHistory.js';
import { TutorSession, type ITutorSession } from '../models/TutorSession.js';
import { AppError } from '../middleware/errorHandler.js';
import { recordLearningInteraction } from './adaptiveService.js';
import { buildTutorPromptContext, estimateTokens } from './contextManager.js';
import { streamChatCompletion } from './lmStudioService.js';
import {
  researchTopicWithSearxng,
  shouldTriggerResearch,
  type ResearchResult,
} from './searxngService.js';

const EXPLICIT_OR_DISALLOWED_PATTERNS = [
  /\b(porn|nsfw|erotic|nude|sexually\s+explicit)\b/i,
  /\b(hack\s+into|exploit\s+vulnerability|ransomware|malware\s+payload)\b/i,
];

const CLEARLY_OFF_TOPIC_PATTERNS = [
  /\b(recipe|cook|bake|pasta|pizza|horoscope|astrology|celebrity|gossip|movie\s+review)\b/i,
  /\b(election|political\s+party|stock\s+pick|crypto\s+trading|betting\s+odds)\b/i,
  /\b(write\s+a\s+poem|love\s+letter|fanfiction)\b/i,
];

export interface ScopeCheckResult {
  allowed: boolean;
  refusalReason?: string;
}

export function classifyDsaScope(message: string): ScopeCheckResult {
  if (EXPLICIT_OR_DISALLOWED_PATTERNS.some((p) => p.test(message))) {
    return {
      allowed: false,
      refusalReason:
        'I cannot assist with explicit or unsafe requests. DSA Mentor is strictly focused on Data Structures and Algorithms education.',
    };
  }

  if (CLEARLY_OFF_TOPIC_PATTERNS.some((p) => p.test(message))) {
    return {
      allowed: false,
      refusalReason:
        'I am your dedicated DSA Mentor and can only help with Data Structures, Algorithms, complexity analysis, and problem-solving in C, C++, Java, C#, or Python.',
    };
  }

  return { allowed: true };
}

export function toTopicSlug(topicTitle: string): string {
  return (
    topicTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'general-dsa'
  );
}

export interface StreamTutorTurnInput {
  userId: string;
  username: string;
  sessionId?: string;
  topicTitle: string;
  message: string;
  model?: string;
  includeResearch?: boolean;
  signal?: AbortSignal;
  onMeta: (meta: {
    sessionId: string;
    topicSlug: string;
    topicTitle: string;
    strategyUsed: string;
    model: string | null;
    estimatedPromptTokens: number;
    contextWindow: number;
    sources: Array<{ title: string; url: string }>;
    scopeRefused: boolean;
  }) => void;
  onToken: (delta: string) => void;
}

export async function streamTutorTurn(input: StreamTutorTurnInput): Promise<{
  sessionId: string;
  assistantContent: string;
  totalTokensUsed: number;
}> {
  const topicSlug = toTopicSlug(input.topicTitle);
  let session: ITutorSession | null = null;

  if (input.sessionId) {
    session = await TutorSession.findOne({
      _id: input.sessionId,
      userId: input.userId,
    });
    if (!session) {
      throw new AppError('Tutor session not found.', 404, 'SESSION_NOT_FOUND');
    }
  } else {
    session = await TutorSession.create({
      userId: input.userId,
      topicSlug,
      topicTitle: input.topicTitle,
      activeStrategy: 'adaptive',
      summary: '',
      summarizedMessageCount: 0,
      totalTokensUsed: 0,
      messages: [],
    });
  }

  const scope = classifyDsaScope(input.message);
  if (!scope.allowed) {
    const refusal = scope.refusalReason ?? 'This platform teaches Data Structures and Algorithms exclusively.';
    input.onMeta({
      sessionId: session._id.toString(),
      topicSlug: session.topicSlug,
      topicTitle: session.topicTitle,
      strategyUsed: session.activeStrategy,
      model: null,
      estimatedPromptTokens: 0,
      contextWindow: env.LM_STUDIO_CONTEXT_WINDOW,
      sources: [],
      scopeRefused: true,
    });
    input.onToken(refusal);
    return {
      sessionId: session._id.toString(),
      assistantContent: refusal,
      totalTokensUsed: session.totalTokensUsed,
    };
  }

  // Selective SearXNG research only when needed
  let research: ResearchResult = {
    triggered: false,
    queryUsed: null,
    sources: [],
    error: null,
  };
  if (shouldTriggerResearch(input.message, input.includeResearch)) {
    research = await researchTopicWithSearxng(input.message, session.topicTitle);
  }

  const context = await buildTutorPromptContext({
    userId: input.userId,
    username: input.username,
    topicTitle: session.topicTitle,
    session,
    userMessage: input.message,
    research,
  });

  const sourceRefs = research.sources.map((s) => ({ title: s.title, url: s.url }));

  input.onMeta({
    sessionId: session._id.toString(),
    topicSlug: session.topicSlug,
    topicTitle: session.topicTitle,
    strategyUsed: context.strategyUsed,
    model: input.model ?? (env.LM_STUDIO_MODEL || null),
    estimatedPromptTokens: context.estimatedPromptTokens,
    contextWindow: context.contextWindow,
    sources: sourceRefs,
    scopeRefused: false,
  });

  let assistantContent = '';
  let completionTokens = 0;
  let promptTokens = context.estimatedPromptTokens;

  for await (const chunk of streamChatCompletion({
    messages: context.messages,
    model: input.model,
    signal: input.signal,
  })) {
    if (chunk.delta) {
      assistantContent += chunk.delta;
      input.onToken(chunk.delta);
    }
    if (chunk.usage) {
      promptTokens = chunk.usage.promptTokens || promptTokens;
      completionTokens = chunk.usage.completionTokens || estimateTokens(assistantContent);
    }
  }

  if (!completionTokens) {
    completionTokens = estimateTokens(assistantContent);
  }

  const userTokens = estimateTokens(input.message);
  const turnTokens = promptTokens + completionTokens;

  session.activeStrategy = context.strategyUsed;
  session.totalTokensUsed += turnTokens;
  session.messages.push(
    {
      role: 'user',
      content: input.message,
      tokenCount: userTokens,
      createdAt: new Date(),
    },
    {
      role: 'assistant',
      content: assistantContent,
      strategyUsed: context.strategyUsed,
      sources: sourceRefs,
      tokenCount: completionTokens,
      createdAt: new Date(),
    },
  );
  await session.save();

  // Update learning progress & lesson history cleanly
  await Promise.all([
    LearningProgress.findOneAndUpdate(
      { userId: input.userId },
      {
        $set: {
          currentTopicSlug: session.topicSlug,
          currentTopicTitle: session.topicTitle,
        },
      },
    ),
    LessonHistory.findOneAndUpdate(
      { userId: input.userId, topicSlug: session.topicSlug },
      {
        $set: {
          topicTitle: session.topicTitle,
          lessonTitle: `${session.topicTitle} — Interactive Tutoring`,
          status: 'in_progress',
          languageUsed: context.preferences.preferredLanguage,
        },
        $setOnInsert: {
          startedAt: new Date(),
        },
      },
      { upsert: true },
    ),
    recordLearningInteraction({
      userId: input.userId,
      username: input.username,
      preferences: context.preferences,
      profile: context.profile,
      topicTitle: session.topicTitle,
      userMessage: input.message,
      strategyUsed: context.strategyUsed,
    }),
  ]);

  return {
    sessionId: session._id.toString(),
    assistantContent,
    totalTokensUsed: session.totalTokensUsed,
  };
}
