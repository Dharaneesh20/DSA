import net from 'node:net';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

export interface SearxngHealthResult {
  service: 'searxng';
  status: 'connected' | 'degraded' | 'unreachable' | 'error';
  jsonApiEnabled: boolean;
  latencyMs: number | null;
  resultCountSample: number | null;
  message: string;
  checkedAt: string;
}

export interface ResearchSource {
  title: string;
  url: string;
  domain: string;
  faviconUrl: string | null;
  snippet: string;
  sourceType: 'search' | 'webpage';
  fetched: boolean;
  fetchedAt: string | null;
  extractedText: string | null;
}

export interface ResearchProgressCallbacks {
  onSearchStart?: (query: string) => void;
  onSearchComplete?: (count: number, error?: string | null) => void;
  onFetchStart?: (domain: string, url: string) => void;
  onFetchComplete?: (source: ResearchSource) => void;
}

export interface ResearchResult {
  triggered: boolean;
  queryUsed: string | null;
  sources: ResearchSource[];
  error: string | null;
}

interface SearxngRawResult {
  title?: string;
  url?: string;
  content?: string;
}

interface SearxngSearchResponse {
  results?: SearxngRawResult[];
}

const RESEARCH_TRIGGER_PATTERNS = [
  /\b(reference|references|citation|source|sources|paper|article|docs|documentation)\b/i,
  /\b(latest|recent|modern|benchmark|benchmarks|standard library|stl|collections)\b/i,
  /\b(search|look up|find online|external)\b/i,
];

export function shouldTriggerResearch(message: string, forceResearch = false): boolean {
  if (forceResearch) return true;
  return RESEARCH_TRIGGER_PATTERNS.some((pattern) => pattern.test(message));
}

export function buildDsaSearchQuery(userQuery: string, topicTitle?: string | null): string {
  // Strip potentially sensitive tokens and keep query strictly DSA-focused
  const cleaned = userQuery
    .replace(/[^\w\s+#.-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 140);

  const topicPrefix = topicTitle ? `${topicTitle} ` : '';
  return `${topicPrefix}${cleaned} data structures algorithms`.trim();
}

export function isSafeExternalUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return false;
    }

    const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '');
    if (
      host === 'localhost' ||
      host === '0.0.0.0' ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      host === '::1' ||
      host.startsWith('::ffff:127.') ||
      host.startsWith('fc') ||
      host.startsWith('fd') ||
      host.startsWith('fe80:') ||
      host.startsWith('127.') ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.startsWith('169.254.')
    ) {
      return false;
    }

    if (net.isIPv4(host)) {
      const [a, b] = host.split('.').map(Number);
      if (a === 172 && b >= 16 && b <= 31) return false;
      if (a === 0) return false;
    }

    return true;
  } catch {
    return false;
  }
}

function extractDomain(rawUrl: string): string {
  try {
    return new URL(rawUrl).hostname.replace(/^www\./, '');
  } catch {
    return 'source';
  }
}

function extractPageTitle(html: string): string | null {
  const match = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (!match) return null;
  return match[1].replace(/\s+/g, ' ').trim().slice(0, 140) || null;
}

function extractFaviconUrl(html: string, pageUrl: string): string | null {
  const linkMatch = html.match(
    /<link[^>]+rel=["'](?:shortcut\s+)?icon["'][^>]+href=["']([^"']+)["']|<link[^>]+href=["']([^"']+)["'][^>]+rel=["'](?:shortcut\s+)?icon["']/i,
  );
  const rawHref = linkMatch?.[1] ?? linkMatch?.[2];
  if (rawHref) {
    try {
      const resolved = new URL(rawHref, pageUrl).toString();
      if (isSafeExternalUrl(resolved)) return resolved;
    } catch {
      // Fallback below
    }
  }
  try {
    const origin = new URL(pageUrl).origin;
    const fallback = `${origin}/favicon.ico`;
    return isSafeExternalUrl(fallback) ? fallback : null;
  } catch {
    return null;
  }
}

function sanitizeExtractedHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 1500);
}

async function fetchAndExtractWebpage(url: string): Promise<{
  finalUrl: string;
  title: string | null;
  faviconUrl: string | null;
  extractedText: string | null;
}> {
  let currentUrl = url;

  for (let hop = 0; hop <= 2; hop += 1) {
    if (!isSafeExternalUrl(currentUrl)) {
      return { finalUrl: currentUrl, title: null, faviconUrl: null, extractedText: null };
    }

    try {
      const response = await fetch(currentUrl, {
        method: 'GET',
        redirect: 'manual',
        headers: {
          Accept: 'text/html,text/plain;q=0.9',
          'User-Agent': 'DSA-Mentor-Local-Research/0.1',
        },
        signal: AbortSignal.timeout(Math.min(env.SEARXNG_TIMEOUT_MS, 4000)),
      });

      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get('location');
        if (!location) break;
        currentUrl = new URL(location, currentUrl).toString();
        continue;
      }

      if (!response.ok) {
        return { finalUrl: currentUrl, title: null, faviconUrl: null, extractedText: null };
      }

      const contentType = response.headers.get('content-type') ?? '';
      if (!contentType.includes('text/html') && !contentType.includes('text/plain')) {
        return { finalUrl: currentUrl, title: null, faviconUrl: null, extractedText: null };
      }

      const raw = (await response.text()).slice(0, 100_000);
      const cleaned = sanitizeExtractedHtml(raw);
      return {
        finalUrl: currentUrl,
        title: contentType.includes('text/html') ? extractPageTitle(raw) : null,
        faviconUrl: contentType.includes('text/html')
          ? extractFaviconUrl(raw, currentUrl)
          : null,
        extractedText: cleaned.length > 40 ? cleaned : null,
      };
    } catch {
      return { finalUrl: currentUrl, title: null, faviconUrl: null, extractedText: null };
    }
  }

  return { finalUrl: currentUrl, title: null, faviconUrl: null, extractedText: null };
}

export async function researchTopicWithSearxng(
  userQuery: string,
  topicTitle?: string | null,
  callbacks?: ResearchProgressCallbacks,
): Promise<ResearchResult> {
  const queryUsed = buildDsaSearchQuery(userQuery, topicTitle);
  const baseUrl = env.SEARXNG_BASE_URL.replace(/\/+$/, '');
  const searchUrl = `${baseUrl}/search?q=${encodeURIComponent(queryUsed)}&format=json&categories=general,it`;

  callbacks?.onSearchStart?.(queryUsed);

  try {
    const response = await fetch(searchUrl, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(env.SEARXNG_TIMEOUT_MS),
    });

    if (!response.ok) {
      const errMsg = `SearXNG returned HTTP ${response.status}.`;
      callbacks?.onSearchComplete?.(0, errMsg);
      return {
        triggered: true,
        queryUsed,
        sources: [],
        error: errMsg,
      };
    }

    const data = (await response.json()) as SearxngSearchResponse;
    const rawResults = Array.isArray(data.results) ? data.results.slice(0, 5) : [];

    const validResults = rawResults.filter(
      (item): item is Required<Pick<SearxngRawResult, 'title' | 'url'>> & SearxngRawResult =>
        typeof item.title === 'string' &&
        typeof item.url === 'string' &&
        isSafeExternalUrl(item.url),
    );

    callbacks?.onSearchComplete?.(validResults.length, null);

    const sources: ResearchSource[] = [];
    for (const [idx, item] of validResults.slice(0, 3).entries()) {
      const domain = extractDomain(item.url);
      let finalUrl = item.url;
      let pageTitle: string | null = null;
      let faviconUrl: string | null = null;
      let extractedText: string | null = null;
      let fetched = false;
      let fetchedAt: string | null = null;

      if (idx < 2) {
        callbacks?.onFetchStart?.(domain, item.url);
        const page = await fetchAndExtractWebpage(item.url);
        finalUrl = page.finalUrl;
        pageTitle = page.title;
        faviconUrl = page.faviconUrl;
        extractedText = page.extractedText;
        fetched = extractedText !== null;
        fetchedAt = fetched ? new Date().toISOString() : null;
      }

      if (!faviconUrl) {
        try {
          const origin = new URL(finalUrl).origin;
          const fallback = `${origin}/favicon.ico`;
          if (isSafeExternalUrl(fallback)) faviconUrl = fallback;
        } catch {
          faviconUrl = null;
        }
      }

      const source: ResearchSource = {
        title: (pageTitle || item.title).trim().slice(0, 140),
        url: finalUrl,
        domain: extractDomain(finalUrl),
        faviconUrl,
        snippet: (item.content ?? '').replace(/\s+/g, ' ').trim().slice(0, 320),
        sourceType: fetched ? 'webpage' : 'search',
        fetched,
        fetchedAt,
        extractedText,
      };
      sources.push(source);
      if (idx < 2) {
        callbacks?.onFetchComplete?.(source);
      }
    }

    return {
      triggered: true,
      queryUsed,
      sources,
      error: null,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'SearXNG search failed';
    callbacks?.onSearchComplete?.(0, message);
    logger.warn('SearXNG research failed; continuing with local model only', {
      error: message,
    });
    return {
      triggered: true,
      queryUsed,
      sources: [],
      error: message,
    };
  }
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
