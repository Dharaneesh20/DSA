import { env } from '../config/env.js';
import { AppError } from '../middleware/errorHandler.js';

export interface LmStudioHealthResult {
  service: 'lm-studio';
  status: 'connected' | 'unreachable' | 'error';
  latencyMs: number | null;
  loadedModels: string[];
  activeModel: string | null;
  configuredModel: string | null;
  contextWindow: number;
  maxTokens: number;
  message: string;
  checkedAt: string;
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface ChatCompletionOptions {
  messages: ChatMessage[];
  model?: string;
  maxTokens?: number;
  temperature?: number;
  signal?: AbortSignal;
}

export interface ChatCompletionResult {
  content: string;
  model: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

export interface StreamChunk {
  delta: string;
  finishReason?: string | null;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

interface OpenAiModelsResponse {
  data?: Array<{ id?: string }>;
}

interface OpenAiChatResponse {
  model?: string;
  choices?: Array<{
    message?: { content?: string };
    delta?: { content?: string };
    finish_reason?: string | null;
  }>;
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
    total_tokens?: number;
  };
}

function getBaseUrl(): string {
  return env.LM_STUDIO_BASE_URL.replace(/\/+$/, '');
}

export async function discoverModels(): Promise<{
  loadedModels: string[];
  activeModel: string | null;
}> {
  const response = await fetch(`${getBaseUrl()}/models`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(env.LM_STUDIO_TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new AppError(
      `LM Studio model discovery failed with HTTP ${response.status}.`,
      502,
      'LM_STUDIO_ERROR',
    );
  }

  const payload = (await response.json()) as OpenAiModelsResponse;
  const loadedModels = Array.isArray(payload.data)
    ? payload.data
        .map((m) => m.id)
        .filter((id): id is string => typeof id === 'string' && id.length > 0)
    : [];

  const activeModel =
    env.LM_STUDIO_MODEL && loadedModels.includes(env.LM_STUDIO_MODEL)
      ? env.LM_STUDIO_MODEL
      : loadedModels[0] ?? null;

  return { loadedModels, activeModel };
}

export async function resolveAvailableModel(requestedModel?: string): Promise<string> {
  let discovery: { loadedModels: string[]; activeModel: string | null };
  try {
    discovery = await discoverModels();
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError(
      'Local LM Studio server is unreachable. Start LM Studio and load a model before chatting.',
      503,
      'LM_STUDIO_UNREACHABLE',
    );
  }

  if (discovery.loadedModels.length === 0) {
    throw new AppError(
      'LM Studio is running, but no local model is loaded. Load a model in LM Studio first.',
      503,
      'LM_STUDIO_NO_MODEL',
    );
  }

  if (requestedModel) {
    if (!discovery.loadedModels.includes(requestedModel)) {
      throw new AppError(
        `Requested model "${requestedModel}" is not loaded in LM Studio.`,
        400,
        'LM_STUDIO_MODEL_UNAVAILABLE',
      );
    }
    return requestedModel;
  }

  if (!discovery.activeModel) {
    throw new AppError('No active local model available in LM Studio.', 503, 'LM_STUDIO_NO_MODEL');
  }

  return discovery.activeModel;
}

export async function createChatCompletion(
  options: ChatCompletionOptions,
): Promise<ChatCompletionResult> {
  const model = await resolveAvailableModel(options.model);
  const timeoutSignal = AbortSignal.timeout(env.LM_STUDIO_CHAT_TIMEOUT_MS);
  const signal = options.signal
    ? AbortSignal.any([options.signal, timeoutSignal])
    : timeoutSignal;

  let response: Response;
  try {
    response = await fetch(`${getBaseUrl()}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        messages: options.messages,
        max_tokens: options.maxTokens ?? env.LM_STUDIO_MAX_TOKENS,
        temperature: options.temperature ?? 0.4,
        stream: false,
      }),
      signal,
    });
  } catch (err) {
    const isTimeout = err instanceof Error && err.name === 'TimeoutError';
    throw new AppError(
      isTimeout
        ? 'Local LM Studio request timed out.'
        : 'Failed to connect to local LM Studio for completion.',
      isTimeout ? 504 : 503,
      isTimeout ? 'LM_STUDIO_TIMEOUT' : 'LM_STUDIO_UNREACHABLE',
    );
  }

  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    throw new AppError(
      `LM Studio returned HTTP ${response.status}: ${errorText || response.statusText}`,
      502,
      'LM_STUDIO_ERROR',
    );
  }

  const data = (await response.json()) as OpenAiChatResponse;
  const content = data.choices?.[0]?.message?.content ?? '';

  return {
    content,
    model: data.model ?? model,
    usage: data.usage
      ? {
          promptTokens: data.usage.prompt_tokens ?? 0,
          completionTokens: data.usage.completion_tokens ?? 0,
          totalTokens: data.usage.total_tokens ?? 0,
        }
      : undefined,
  };
}

export async function* streamChatCompletion(
  options: ChatCompletionOptions,
): AsyncGenerator<StreamChunk, void, unknown> {
  const model = await resolveAvailableModel(options.model);
  const timeoutSignal = AbortSignal.timeout(env.LM_STUDIO_CHAT_TIMEOUT_MS);
  const signal = options.signal
    ? AbortSignal.any([options.signal, timeoutSignal])
    : timeoutSignal;

  let response: Response;
  try {
    response = await fetch(`${getBaseUrl()}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream',
      },
      body: JSON.stringify({
        model,
        messages: options.messages,
        max_tokens: options.maxTokens ?? env.LM_STUDIO_MAX_TOKENS,
        temperature: options.temperature ?? 0.4,
        stream: true,
      }),
      signal,
    });
  } catch (err) {
    const isTimeout = err instanceof Error && err.name === 'TimeoutError';
    throw new AppError(
      isTimeout
        ? 'Local LM Studio stream timed out.'
        : 'Failed to connect to local LM Studio for streaming.',
      isTimeout ? 504 : 503,
      isTimeout ? 'LM_STUDIO_TIMEOUT' : 'LM_STUDIO_UNREACHABLE',
    );
  }

  if (!response.ok || !response.body) {
    const errorText = await response.text().catch(() => '');
    throw new AppError(
      `LM Studio stream error (${response.status}): ${errorText || response.statusText}`,
      502,
      'LM_STUDIO_ERROR',
    );
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() ?? '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || !trimmed.startsWith('data:')) continue;
        const payloadStr = trimmed.slice('data:'.length).trim();
        if (payloadStr === '[DONE]') return;

        let parsed: OpenAiChatResponse;
        try {
          parsed = JSON.parse(payloadStr) as OpenAiChatResponse;
        } catch {
          continue;
        }

        const choice = parsed.choices?.[0];
        const delta = choice?.delta?.content ?? '';
        const finishReason = choice?.finish_reason ?? null;
        const usage = parsed.usage
          ? {
              promptTokens: parsed.usage.prompt_tokens ?? 0,
              completionTokens: parsed.usage.completion_tokens ?? 0,
              totalTokens: parsed.usage.total_tokens ?? 0,
            }
          : undefined;

        if (delta || finishReason || usage) {
          yield { delta, finishReason, usage };
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}

export async function checkLmStudioHealth(): Promise<LmStudioHealthResult> {
  const checkedAt = new Date().toISOString();
  const start = performance.now();

  try {
    const { loadedModels, activeModel } = await discoverModels();
    const latencyMs = Math.round(performance.now() - start);
    const message =
      loadedModels.length > 0
        ? `Connected to LM Studio (${loadedModels.length} model${loadedModels.length === 1 ? '' : 's'} available).`
        : 'Connected to LM Studio, but no models are currently loaded.';

    return {
      service: 'lm-studio',
      status: 'connected',
      latencyMs,
      loadedModels,
      activeModel,
      configuredModel: env.LM_STUDIO_MODEL || null,
      contextWindow: env.LM_STUDIO_CONTEXT_WINDOW,
      maxTokens: env.LM_STUDIO_MAX_TOKENS,
      message,
      checkedAt,
    };
  } catch (err) {
    const latencyMs = Math.round(performance.now() - start);
    const isAppErr = err instanceof AppError;
    const message =
      err instanceof Error ? err.message : 'Unable to reach LM Studio server.';

    return {
      service: 'lm-studio',
      status: isAppErr && err.code === 'LM_STUDIO_ERROR' ? 'error' : 'unreachable',
      latencyMs,
      loadedModels: [],
      activeModel: null,
      configuredModel: env.LM_STUDIO_MODEL || null,
      contextWindow: env.LM_STUDIO_CONTEXT_WINDOW,
      maxTokens: env.LM_STUDIO_MAX_TOKENS,
      message,
      checkedAt,
    };
  }
}
