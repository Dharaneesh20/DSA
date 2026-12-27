import { env } from '../config/env.js';

export interface SearxngHealthResult {
  service: 'searxng';
  status: 'connected' | 'degraded' | 'unreachable' | 'error';
  jsonApiEnabled: boolean;
  latencyMs: number | null;
  resultCountSample: number | null;
  message: string;
  checkedAt: string;
}

interface SearxngSearchResponse {
  results?: unknown[];
}

export async function checkSearxngHealth(): Promise<SearxngHealthResult> {
  const checkedAt = new Date().toISOString();
  const start = performance.now();
  const baseUrl = env.SEARXNG_BASE_URL.replace(/\/+$/, '');
  const jsonSearchUrl = `${baseUrl}/search?q=binary+search&format=json`;

  try {
    const response = await fetch(jsonSearchUrl, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(env.SEARXNG_TIMEOUT_MS),
    });

    const latencyMs = Math.round(performance.now() - start);

    if (response.ok) {
      const data = (await response.json()) as SearxngSearchResponse;
      const resultCount = Array.isArray(data.results) ? data.results.length : 0;
      return {
        service: 'searxng',
        status: 'connected',
        jsonApiEnabled: true,
        latencyMs,
        resultCountSample: resultCount,
        message: 'SearXNG JSON search API is reachable and responding.',
        checkedAt,
      };
    }

    // Check /healthz to distinguish between JSON API disabled (e.g. 403) vs broken instance
    const healthzRes = await fetch(`${baseUrl}/healthz`, {
      method: 'GET',
      signal: AbortSignal.timeout(env.SEARXNG_TIMEOUT_MS),
    }).catch(() => null);

    if (healthzRes && healthzRes.ok) {
      return {
        service: 'searxng',
        status: 'degraded',
        jsonApiEnabled: false,
        latencyMs,
        resultCountSample: null,
        message: `SearXNG is running (/healthz OK), but JSON search returned HTTP ${response.status}. Enable 'json' under search.formats in SearXNG settings.yml.`,
        checkedAt,
      };
    }

    return {
      service: 'searxng',
      status: 'error',
      jsonApiEnabled: false,
      latencyMs,
      resultCountSample: null,
      message: `SearXNG responded with HTTP ${response.status} ${response.statusText}.`,
      checkedAt,
    };
  } catch (err) {
    const latencyMs = Math.round(performance.now() - start);
    const message =
      err instanceof Error ? err.message : 'Unable to reach SearXNG instance.';

    return {
      service: 'searxng',
      status: 'unreachable',
      jsonApiEnabled: false,
      latencyMs,
      resultCountSample: null,
      message,
      checkedAt,
    };
  }
}
