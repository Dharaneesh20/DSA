import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { LearningProgress } from '../models/LearningProgress.js';
import { LessonHistory } from '../models/LessonHistory.js';
import {
  TutorSession,
  type ITutorMessage,
  type ITutorReasoningStage,
  type ITutorSourceRef,
  type ITutorToolEvent,
  type ITutorSession,
  type StageStatus,
} from '../models/TutorSession.js';
import { AppError } from '../middleware/errorHandler.js';
import { recordLearningInteraction } from './adaptiveService.js';
import { buildTutorPromptContext, estimateTokens } from './contextManager.js';
import { streamChatCompletion } from './lmStudioService.js';
import {
  researchTopicWithSearxng,
  shouldTriggerResearch,
  type ResearchResult,
  type ResearchSource,
} from './searxngService.js';
import { ThinkTagSanitizer } from './thinkSanitizer.js';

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

export type TutorEvent =
  | {
      type: 'meta';
      sessionId: string;
      messageId: string;
      topicSlug: string;
      topicTitle: string;
      strategyUsed: string;
      model: string | null;
      estimatedPromptTokens: number;
      contextWindow: number;
      sources: ITutorSourceRef[];
      scopeRefused: boolean;
    }
  | {
      type: 'thinking-summary';
      id: string;
      content: string;
    }
  | {
      type: 'stage-update';
      id: string;
      title: string;
      status: StageStatus;
    }
  | {
      type: 'tool-start';
      toolCallId: string;
      toolName: string;
      input?: unknown;
    }
  | {
      type: 'tool-result';
      toolCallId: string;
      status: 'success' | 'error';
      detail?: string;
      sources?: ResearchSource[];
    }
  | {
      type: 'source';
      source: ResearchSource;
    }
  | {
      type: 'answer-delta';
      text: string;
    }
  | {
      type: 'complete';
      sessionId: string;
      messageId: string;
      totalTokensUsed: number;
      status: 'completed' | 'cancelled';
    }
  | {
      type: 'error';
      code?: string;
      message: string;
    };

export interface StreamTutorTurnInput {
  userId: string;
  username: string;
  sessionId?: string;
  topicTitle: string;
  message: string;
  model?: string;
  includeResearch?: boolean;
  regenerate?: boolean;
  signal?: AbortSignal;
  onEvent: (event: TutorEvent) => void;
}

function toStoredSource(s: ResearchSource): ITutorSourceRef {
  return {
    title: s.title,
    url: s.url,
    domain: s.domain,
    faviconUrl: s.faviconUrl,
    snippet: s.snippet,
    sourceType: s.sourceType,
    fetched: s.fetched,
    fetchedAt: s.fetchedAt ? new Date(s.fetchedAt) : null,
  };
}

export async function streamTutorTurn(input: StreamTutorTurnInput): Promise<{
  sessionId: string;
  messageId: string;
  assistantContent: string;
  totalTokensUsed: number;
  status: 'completed' | 'cancelled';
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

  // If regenerating the last assistant reply, remove the trailing assistant message
  if (input.regenerate && session.messages.length > 0) {
    const lastMsg = session.messages[session.messages.length - 1];
    if (lastMsg.role === 'assistant') {
      session.messages.pop();
    }
  }

  const userMessageId = crypto.randomUUID();
  const assistantMessageId = crypto.randomUUID();
  const needsResearch = shouldTriggerResearch(input.message, input.includeResearch);

  const initialStages: ITutorReasoningStage[] = [
    { id: 'understand', title: 'Understanding the question', status: 'active', startedAt: new Date() },
    { id: 'identify-concept', title: 'Identifying the DSA concept', status: 'pending' },
    ...(needsResearch
      ? [{ id: 'research', title: 'Researching external references', status: 'pending' as const }]
      : []),
    { id: 'plan', title: 'Planning the explanation', status: 'pending' },
    { id: 'generate', title: 'Preparing the final answer', status: 'pending' },
  ];

  // Persist user message (unless regenerating existing user prompt) + assistant placeholder BEFORE generation
  if (!input.regenerate) {
    session.messages.push({
      messageId: userMessageId,
      role: 'user',
      content: input.message,
      tokenCount: estimateTokens(input.message),
      createdAt: new Date(),
    });
  }

  const assistantPlaceholder: ITutorMessage = {
    messageId: assistantMessageId,
    role: 'assistant',
    content: '',
    strategyUsed: session.activeStrategy,
    model: {
      provider: 'lm-studio',
      modelId: input.model ?? (env.LM_STUDIO_MODEL || null),
    },
    reasoning: {
      summary: 'Analyzing your DSA question and loading your learning profile.',
      stages: initialStages,
    },
    toolEvents: [],
    sources: [],
    status: 'streaming',
    tokenCount: 0,
    createdAt: new Date(),
  };

  session.messages.push(assistantPlaceholder);
  await session.save();

  const assistantIdx = session.messages.length - 1;

  const updateStage = (id: string, status: StageStatus) => {
    const msg = session!.messages[assistantIdx];
    const stage = msg.reasoning?.stages.find((s) => s.id === id);
    if (stage) {
      stage.status = status;
      if (status === 'active' && !stage.startedAt) stage.startedAt = new Date();
      if (status === 'completed' || status === 'failed') stage.completedAt = new Date();
      input.onEvent({ type: 'stage-update', id: stage.id, title: stage.title, status });
    }
  };

  const setReasoningSummary = (summary: string) => {
    const msg = session!.messages[assistantIdx];
    if (msg.reasoning) {
      msg.reasoning.summary = summary;
    }
    input.onEvent({ type: 'thinking-summary', id: assistantMessageId, content: summary });
  };

  for (const st of initialStages) {
    input.onEvent({ type: 'stage-update', id: st.id, title: st.title, status: st.status });
  }
  input.onEvent({
    type: 'thinking-summary',
    id: assistantMessageId,
    content: assistantPlaceholder.reasoning!.summary,
  });

  // Scope check
  const scope = classifyDsaScope(input.message);
  if (!scope.allowed) {
    const refusal =
      scope.refusalReason ??
      'This platform teaches Data Structures and Algorithms exclusively.';
    updateStage('understand', 'completed');
    updateStage('identify-concept', 'failed');
    setReasoningSummary('Request falls outside the Data Structures & Algorithms learning scope.');

    const msg = session.messages[assistantIdx];
    msg.content = refusal;
    msg.status = 'completed';
    msg.completedAt = new Date();
    await session.save();

    input.onEvent({
      type: 'meta',
      sessionId: session._id.toString(),
      messageId: assistantMessageId,
      topicSlug: session.topicSlug,
      topicTitle: session.topicTitle,
      strategyUsed: session.activeStrategy,
      model: null,
      estimatedPromptTokens: 0,
      contextWindow: env.LM_STUDIO_CONTEXT_WINDOW,
      sources: [],
      scopeRefused: true,
    });
    input.onEvent({ type: 'answer-delta', text: refusal });

    return {
      sessionId: session._id.toString(),
      messageId: assistantMessageId,
      assistantContent: refusal,
      totalTokensUsed: session.totalTokensUsed,
      status: 'completed',
    };
  }

  updateStage('understand', 'completed');
  updateStage('identify-concept', 'active');

  // Research stage (if triggered)
  let research: ResearchResult = {
    triggered: false,
    queryUsed: null,
    sources: [],
    error: null,
  };

  if (needsResearch) {
    updateStage('identify-concept', 'completed');
    updateStage('research', 'active');
    setReasoningSummary(`Searching SearXNG for external references on ${session.topicTitle}.`);

    const searchToolId = `search-${crypto.randomUUID().slice(0, 8)}`;
    const toolEvents: ITutorToolEvent[] = [];

    research = await researchTopicWithSearxng(input.message, session.topicTitle, {
      onSearchStart: (query) => {
        const ev: ITutorToolEvent = {
          toolCallId: searchToolId,
          toolName: 'searxng_search',
          status: 'running',
          detail: `Searching: ${query}`,
          startedAt: new Date(),
        };
        toolEvents.push(ev);
        input.onEvent({
          type: 'tool-start',
          toolCallId: searchToolId,
          toolName: 'searxng_search',
          input: { query },
        });
      },
      onSearchComplete: (count, err) => {
        const ev = toolEvents.find((t) => t.toolCallId === searchToolId);
        if (ev) {
          ev.status = err ? 'error' : 'success';
          ev.detail = err ? err : `Found ${count} candidate result(s)`;
          ev.completedAt = new Date();
        }
        input.onEvent({
          type: 'tool-result',
          toolCallId: searchToolId,
          status: err ? 'error' : 'success',
          detail: ev?.detail,
        });
      },
      onFetchStart: (domain, url) => {
        const fetchId = `fetch-${crypto.randomUUID().slice(0, 8)}`;
        const ev: ITutorToolEvent = {
          toolCallId: fetchId,
          toolName: 'webpage_fetch',
          status: 'running',
          detail: `Opening ${domain}`,
          startedAt: new Date(),
        };
        toolEvents.push(ev);
        input.onEvent({
          type: 'tool-start',
          toolCallId: fetchId,
          toolName: 'webpage_fetch',
          input: { domain, url },
        });
      },
      onFetchComplete: (source) => {
        const runningFetch = [...toolEvents]
          .reverse()
          .find((t) => t.toolName === 'webpage_fetch' && t.status === 'running');
        if (runningFetch) {
          runningFetch.status = source.fetched ? 'success' : 'error';
          runningFetch.detail = source.fetched
            ? `Extracted content from ${source.domain}`
            : `Used snippet from ${source.domain} (page fetch unavailable)`;
          runningFetch.completedAt = new Date();
          input.onEvent({
            type: 'tool-result',
            toolCallId: runningFetch.toolCallId,
            status: runningFetch.status,
            detail: runningFetch.detail,
            sources: [source],
          });
        }
        input.onEvent({ type: 'source', source });
      },
    });

    // Emit any search-only sources that weren't fetched
    for (const src of research.sources) {
      if (!src.fetched) {
        input.onEvent({ type: 'source', source: src });
      }
    }

    session.messages[assistantIdx].toolEvents = toolEvents;
    session.messages[assistantIdx].sources = research.sources.map(toStoredSource);
    updateStage('research', research.error && research.sources.length === 0 ? 'failed' : 'completed');
  } else {
    updateStage('identify-concept', 'completed');
  }

  updateStage('plan', 'active');

  const context = await buildTutorPromptContext({
    userId: input.userId,
    username: input.username,
    topicTitle: session.topicTitle,
    session,
    userMessage: input.message,
    research,
  });

  const storedSources = research.sources.map(toStoredSource);
  const activeModel = input.model ?? (env.LM_STUDIO_MODEL || null);

  session.activeStrategy = context.strategyUsed;
  session.messages[assistantIdx].strategyUsed = context.strategyUsed;
  session.messages[assistantIdx].model = { provider: 'lm-studio', modelId: activeModel };
  session.messages[assistantIdx].context = {
    topic: session.topicTitle,
    language: context.preferences.preferredLanguage,
    teachingStrategy: context.strategyUsed,
  };

  setReasoningSummary(
    `Preparing a ${context.strategyUsed} explanation in ${context.preferences.preferredLanguage} for ${context.preferences.knowledgeLevel} level.`,
  );
  updateStage('plan', 'completed');
  updateStage('generate', 'active');

  await session.save();

  input.onEvent({
    type: 'meta',
    sessionId: session._id.toString(),
    messageId: assistantMessageId,
    topicSlug: session.topicSlug,
    topicTitle: session.topicTitle,
    strategyUsed: context.strategyUsed,
    model: activeModel,
    estimatedPromptTokens: context.estimatedPromptTokens,
    contextWindow: context.contextWindow,
    sources: storedSources,
    scopeRefused: false,
  });

  const sanitizer = new ThinkTagSanitizer();
  let assistantContent = '';
  let completionTokens = 0;
  let promptTokens = context.estimatedPromptTokens;
  let lastSavedAt = Date.now();
  let lastSavedLength = 0;
  let emittedThinkingNote = false;
  let finalStatus: 'completed' | 'cancelled' = 'completed';

  try {
    for await (const chunk of streamChatCompletion({
      messages: context.messages,
      model: input.model,
      signal: input.signal,
    })) {
      if (chunk.delta) {
        const cleanDelta = sanitizer.push(chunk.delta);
        if (sanitizer.sawThinking && !emittedThinkingNote) {
          emittedThinkingNote = true;
          setReasoningSummary(
            `Structuring the ${context.preferences.preferredLanguage} walkthrough, edge cases, and complexity analysis.`,
          );
        }
        if (cleanDelta) {
          assistantContent += cleanDelta;
          input.onEvent({ type: 'answer-delta', text: cleanDelta });
        }
      }
      if (chunk.usage) {
        promptTokens = chunk.usage.promptTokens || promptTokens;
        completionTokens = chunk.usage.completionTokens || estimateTokens(assistantContent);
      }

      // Batched persistence every 1200ms when content has grown
      if (Date.now() - lastSavedAt > 1200 && assistantContent.length > lastSavedLength) {
        session.messages[assistantIdx].content = assistantContent;
        session.messages[assistantIdx].tokenCount = estimateTokens(assistantContent);
        await session.save();
        lastSavedAt = Date.now();
        lastSavedLength = assistantContent.length;
      }
    }

    const tail = sanitizer.flush();
    if (tail) {
      assistantContent += tail;
      input.onEvent({ type: 'answer-delta', text: tail });
    }
  } catch (err) {
    const isAbort =
      (err instanceof Error && err.name === 'AbortError') || input.signal?.aborted;
    if (isAbort) {
      finalStatus = 'cancelled';
      updateStage('generate', 'completed');
      session.messages[assistantIdx].content = assistantContent;
      session.messages[assistantIdx].status = 'cancelled';
      session.messages[assistantIdx].tokenCount = estimateTokens(assistantContent);
      session.messages[assistantIdx].completedAt = new Date();
      await session.save();

      return {
        sessionId: session._id.toString(),
        messageId: assistantMessageId,
        assistantContent,
        totalTokensUsed: session.totalTokensUsed,
        status: 'cancelled',
      };
    }

    updateStage('generate', 'failed');
    session.messages[assistantIdx].content = assistantContent;
    session.messages[assistantIdx].status = 'failed';
    session.messages[assistantIdx].tokenCount = estimateTokens(assistantContent);
    session.messages[assistantIdx].completedAt = new Date();
    await session.save();
    throw err;
  }

  if (!completionTokens) {
    completionTokens = estimateTokens(assistantContent);
  }

  const turnTokens = promptTokens + completionTokens;
  updateStage('generate', 'completed');

  session.totalTokensUsed += turnTokens;
  session.messages[assistantIdx].content = assistantContent;
  session.messages[assistantIdx].status = finalStatus;
  session.messages[assistantIdx].tokenCount = completionTokens;
  session.messages[assistantIdx].completedAt = new Date();
  await session.save();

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
    messageId: assistantMessageId,
    assistantContent,
    totalTokensUsed: session.totalTokensUsed,
    status: finalStatus,
  };
}
