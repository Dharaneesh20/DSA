import { getStoredToken } from './authClient';
import type { ExplanationStyle } from '../types/auth';

export interface TutorModelsResponse {
  ok: boolean;
  status: 'connected' | 'unreachable' | 'error';
  loadedModels: string[];
  activeModel: string | null;
  contextWindow: number;
  maxTokens: number;
  message: string;
}

export interface TutorSessionSummary {
  id: string;
  topicSlug: string;
  topicTitle: string;
  activeStrategy: ExplanationStyle;
  totalTokensUsed: number;
  updatedAt: string;
}

export interface TutorSourceRef {
  title: string;
  url: string;
  domain?: string;
  faviconUrl?: string | null;
  snippet?: string;
  sourceType?: 'search' | 'webpage';
  fetched?: boolean;
  fetchedAt?: string | null;
}

export interface TutorReasoningStage {
  id: string;
  title: string;
  status: 'pending' | 'active' | 'completed' | 'failed';
  startedAt?: string;
  completedAt?: string;
}

export interface TutorReasoning {
  summary: string;
  stages: TutorReasoningStage[];
}

export interface TutorToolEvent {
  toolCallId: string;
  toolName: string;
  status: 'running' | 'success' | 'error';
  detail?: string;
  startedAt?: string;
  completedAt?: string;
}

export interface TutorMessageItem {
  messageId?: string;
  role: 'user' | 'assistant';
  content: string;
  strategyUsed?: ExplanationStyle;
  reasoning?: TutorReasoning;
  toolEvents?: TutorToolEvent[];
  sources?: TutorSourceRef[];
  status?: 'streaming' | 'completed' | 'failed' | 'cancelled';
  tokenCount: number;
  createdAt: string;
  completedAt?: string;
}

export interface TutorSessionDetail extends TutorSessionSummary {
  summary: string;
  messages: TutorMessageItem[];
}

export interface TutorStreamMeta {
  sessionId: string;
  messageId: string;
  topicSlug: string;
  topicTitle: string;
  strategyUsed: ExplanationStyle;
  model: string | null;
  estimatedPromptTokens: number;
  contextWindow: number;
  sources: TutorSourceRef[];
  scopeRefused: boolean;
}

export type TutorStreamEvent =
  | ({ type: 'meta' } & TutorStreamMeta)
  | { type: 'thinking-summary'; id: string; content: string }
  | {
      type: 'stage-update';
      id: string;
      title: string;
      status: 'pending' | 'active' | 'completed' | 'failed';
    }
  | { type: 'tool-start'; toolCallId: string; toolName: string; input?: unknown }
  | {
      type: 'tool-result';
      toolCallId: string;
      status: 'success' | 'error';
      detail?: string;
      sources?: TutorSourceRef[];
    }
  | { type: 'source'; source: TutorSourceRef }
  | { type: 'answer-delta'; text: string }
  | {
      type: 'complete';
      sessionId: string;
      messageId: string;
      totalTokensUsed: number;
      status: 'completed' | 'cancelled';
    }
  | { type: 'error'; code?: string; message: string };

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

export const tutorClient = {
  getModels(): Promise<TutorModelsResponse> {
    return fetchAuthJson<TutorModelsResponse>('/api/tutor/models');
  },
  getPersona(): Promise<{ ok: boolean; markdown: string }> {
    return fetchAuthJson<{ ok: boolean; markdown: string }>('/api/tutor/persona');
  },
  getSessions(): Promise<{ ok: boolean; sessions: TutorSessionSummary[] }> {
    return fetchAuthJson<{ ok: boolean; sessions: TutorSessionSummary[] }>('/api/tutor/sessions');
  },
  getSession(sessionId: string): Promise<{ ok: boolean; session: TutorSessionDetail }> {
    return fetchAuthJson<{ ok: boolean; session: TutorSessionDetail }>(
      `/api/tutor/sessions/${sessionId}`,
    );
  },
  deleteSession(sessionId: string): Promise<{ ok: boolean; deletedSessionId: string }> {
    return fetchAuthJson<{ ok: boolean; deletedSessionId: string }>(
      `/api/tutor/sessions/${sessionId}`,
      { method: 'DELETE' },
    );
  },
  sendFeedback(
    strategy: Exclude<ExplanationStyle, 'adaptive'>,
    helpful: boolean,
  ): Promise<{ ok: boolean }> {
    return fetchAuthJson<{ ok: boolean }>('/api/tutor/feedback', {
      method: 'POST',
      body: JSON.stringify({ strategy, helpful }),
    });
  },
  async streamChat(params: {
    sessionId?: string;
    topicTitle: string;
    message: string;
    model?: string;
    includeResearch?: boolean;
    regenerate?: boolean;
    signal?: AbortSignal;
    onEvent: (event: TutorStreamEvent) => void;
  }): Promise<void> {
    const token = getStoredToken();
    const res = await fetch('/api/tutor/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        sessionId: params.sessionId,
        topicTitle: params.topicTitle,
        message: params.message,
        model: params.model,
        includeResearch: params.includeResearch ?? false,
        regenerate: params.regenerate ?? false,
      }),
      signal: params.signal,
    });

    if (!res.ok || !res.body) {
      const errBody = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
      throw new Error(errBody?.error?.message || `HTTP ${res.status} ${res.statusText}`);
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';
    let currentEvent = 'message';

    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          if (line.startsWith('event:')) {
            currentEvent = line.slice('event:'.length).trim();
          } else if (line.startsWith('data:')) {
            const raw = line.slice('data:'.length).trim();
            if (!raw) continue;
            const payload = JSON.parse(raw) as TutorStreamEvent & { delta?: string };

            if (currentEvent === 'error') {
              throw new Error(String((payload as { message?: string }).message ?? 'Streaming error'));
            }
            if (currentEvent === 'token') {
              params.onEvent({ type: 'answer-delta', text: String(payload.delta ?? '') });
            } else {
              params.onEvent({ ...payload, type: currentEvent } as TutorStreamEvent);
            }
          }
        }
      }
    } finally {
      reader.releaseLock();
    }
  },
};
