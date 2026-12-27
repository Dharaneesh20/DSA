import { env } from '../config/env.js';
import { AppError } from '../middleware/errorHandler.js';

export interface LeetCodeHealthResult {
  service: 'leetcode-api';
  status: 'connected' | 'unreachable' | 'error';
  baseUrl: string;
  latencyMs: number | null;
  message: string;
  checkedAt: string;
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

function getBaseUrl(): string {
  return env.LEETCODE_API_BASE_URL.replace(/\/+$/, '');
}

async function fetchLeetCodeJson<T>(endpoint: string): Promise<T> {
  const url = `${getBaseUrl()}${endpoint}`;
  let response: Response;
  try {
    response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(env.LEETCODE_API_TIMEOUT_MS),
    });
  } catch (err) {
    const isTimeout = err instanceof Error && err.name === 'TimeoutError';
    throw new AppError(
      isTimeout
        ? 'Local alfa-leetcode-api Docker service timed out.'
        : 'Local alfa-leetcode-api Docker service is unreachable. Start it with docker compose.',
      isTimeout ? 504 : 503,
      'LEETCODE_API_UNREACHABLE',
    );
  }

  if (!response.ok) {
    throw new AppError(
      `alfa-leetcode-api returned HTTP ${response.status}.`,
      response.status === 404 ? 404 : 502,
      'LEETCODE_API_ERROR',
    );
  }

  return (await response.json()) as T;
}

export async function checkLeetCodeApiHealth(): Promise<LeetCodeHealthResult> {
  const checkedAt = new Date().toISOString();
  const baseUrl = getBaseUrl();
  const start = performance.now();

  try {
    const response = await fetch(`${baseUrl}/`, {
      method: 'GET',
      headers: { Accept: 'application/json,text/html' },
      signal: AbortSignal.timeout(env.LEETCODE_API_TIMEOUT_MS),
    });
    const latencyMs = Math.round(performance.now() - start);

    if (response.ok) {
      return {
        service: 'leetcode-api',
        status: 'connected',
        baseUrl,
        latencyMs,
        message: 'Self-hosted alfa-leetcode-api Docker service is reachable.',
        checkedAt,
      };
    }

    return {
      service: 'leetcode-api',
      status: 'error',
      baseUrl,
      latencyMs,
      message: `alfa-leetcode-api responded with HTTP ${response.status} ${response.statusText}.`,
      checkedAt,
    };
  } catch (err) {
    const latencyMs = Math.round(performance.now() - start);
    return {
      service: 'leetcode-api',
      status: 'unreachable',
      baseUrl,
      latencyMs,
      message:
        err instanceof Error
          ? err.message
          : 'Unable to reach local alfa-leetcode-api Docker container.',
      checkedAt,
    };
  }
}

interface AlfaProfileResponse {
  username?: string;
  name?: string;
  avatar?: string;
  ranking?: number;
  reputation?: number;
  errors?: unknown;
}

interface AlfaSolvedResponse {
  solvedProblem?: number;
  easySolved?: number;
  mediumSolved?: number;
  hardSolved?: number;
}

interface AlfaAcSubmissionsResponse {
  submission?: Array<{
    title?: string;
    titleSlug?: string;
    timestamp?: string;
    statusDisplay?: string;
    lang?: string;
  }>;
}

export async function getLeetCodeUserStats(username: string): Promise<LeetCodeUserStats> {
  const safeUser = username.trim();
  if (!/^[a-zA-Z0-9_-]{1,40}$/.test(safeUser)) {
    throw new AppError('Invalid LeetCode username format.', 400, 'INVALID_LEETCODE_USERNAME');
  }

  const encoded = encodeURIComponent(safeUser);
  const [profile, solved, recent] = await Promise.all([
    fetchLeetCodeJson<AlfaProfileResponse>(`/${encoded}`),
    fetchLeetCodeJson<AlfaSolvedResponse>(`/${encoded}/solved`),
    fetchLeetCodeJson<AlfaAcSubmissionsResponse>(`/${encoded}/acSubmission?limit=5`).catch(() => ({
      submission: [],
    })),
  ]);

  if (profile.errors && !profile.username) {
    throw new AppError(
      `LeetCode user "${safeUser}" was not found.`,
      404,
      'LEETCODE_USER_NOT_FOUND',
    );
  }

  const submissions: LeetCodeSubmissionItem[] = Array.isArray(recent.submission)
    ? recent.submission.slice(0, 5).map((item) => ({
        title: item.title ?? 'Problem',
        titleSlug: item.titleSlug ?? '',
        timestamp: item.timestamp ?? '',
        statusDisplay: item.statusDisplay ?? 'Accepted',
        lang: item.lang ?? '',
      }))
    : [];

  return {
    username: profile.username ?? safeUser,
    name: profile.name ?? null,
    avatar: profile.avatar ?? null,
    ranking: typeof profile.ranking === 'number' ? profile.ranking : null,
    reputation: typeof profile.reputation === 'number' ? profile.reputation : null,
    totalSolved: Number(solved.solvedProblem ?? 0),
    easySolved: Number(solved.easySolved ?? 0),
    mediumSolved: Number(solved.mediumSolved ?? 0),
    hardSolved: Number(solved.hardSolved ?? 0),
    recentSubmissions: submissions,
    fetchedAt: new Date().toISOString(),
    sourceUrl: `https://leetcode.com/u/${encoded}/`,
  };
}
