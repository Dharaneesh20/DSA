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
}

export interface TutorMessageItem {
  role: 'user' | 'assistant';
  content: string;
  strategyUsed?: ExplanationStyle;
  sources?: TutorSourceRef[];
  tokenCount: number;
  createdAt: string;
}

export interface TutorSessionDetail extends TutorSessionSummary {
  summary: string;
  messages: TutorMessageItem[];
}

export interface TutorStreamMeta {
  sessionId: string;
  topicSlug: string;
  topicTitle: string;
  strategyUsed: ExplanationStyle;
  model: string | null;
  estimatedPromptTokens: number;
  contextWindow: number;
  sources: TutorSourceRef[];
  scopeRefused: boolean;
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
  sendFeedback(strategy: Exclude<ExplanationStyle, 'adaptive'>, helpful: boolean): Promise<{ ok: boolean }> {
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
    signal?: AbortSignal;
    onMeta: (meta: TutorStreamMeta) => void;
    onToken: (delta: string) => void;
    onDone: (payload: { sessionId: string; totalTokensUsed: number }) => void;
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
            const payload = JSON.parse(raw) as Record<string, unknown>;

            if (currentEvent === 'meta') {
              params.onMeta(payload as unknown as TutorStreamMeta);
            } else if (currentEvent === 'token') {
              params.onToken(String(payload.delta ?? ''));
            } else if (currentEvent === 'done') {
              params.onDone(payload as { sessionId: string; totalTokensUsed: number });
            } else if (currentEvent === 'error') {
              throw new Error(String(payload.message ?? 'Streaming error'));
            }
          }
        }
      }
    } finally {
      reader.releaseLock();
    }
  },
};
