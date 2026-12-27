import { env } from '../config/env.js';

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

interface OpenAiModelsResponse {
  data?: Array<{ id?: string }>;
}

export async function checkLmStudioHealth(): Promise<LmStudioHealthResult> {
  const checkedAt = new Date().toISOString();
  const start = performance.now();
  const baseUrl = env.LM_STUDIO_BASE_URL.replace(/\/+$/, '');
  const modelsUrl = `${baseUrl}/models`;

  try {
    const response = await fetch(modelsUrl, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(env.LM_STUDIO_TIMEOUT_MS),
    });

    const latencyMs = Math.round(performance.now() - start);

    if (!response.ok) {
      return {
        service: 'lm-studio',
        status: 'error',
        latencyMs,
        loadedModels: [],
        activeModel: null,
        configuredModel: env.LM_STUDIO_MODEL || null,
        contextWindow: env.LM_STUDIO_CONTEXT_WINDOW,
        maxTokens: env.LM_STUDIO_MAX_TOKENS,
        message: `LM Studio responded with HTTP ${response.status} ${response.statusText}.`,
        checkedAt,
      };
    }

    const payload = (await response.json()) as OpenAiModelsResponse;
    const loadedModels = Array.isArray(payload.data)
      ? payload.data.map((m) => m.id).filter((id): id is string => typeof id === 'string' && id.length > 0)
      : [];

    const activeModel =
      env.LM_STUDIO_MODEL && loadedModels.includes(env.LM_STUDIO_MODEL)
        ? env.LM_STUDIO_MODEL
        : loadedModels[0] ?? null;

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
    const message =
      err instanceof Error ? err.message : 'Unable to reach LM Studio server.';

    return {
      service: 'lm-studio',
      status: 'unreachable',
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
