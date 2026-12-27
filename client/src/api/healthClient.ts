import type {
  BackendHealth,
  DockerProvisionResponse,
  DockerStatus,
  LeetCodeHealth,
  LmStudioHealth,
  MongoHealth,
  OverallHealthResponse,
  SearxngHealth,
} from '../types/health';

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
  });

  const data = (await response.json()) as T & { error?: { message?: string } };
  if (!response.ok) {
    const msg = data?.error?.message || `HTTP ${response.status} ${response.statusText}`;
    throw new Error(msg);
  }
  return data;
}

export const healthClient = {
  getAll(): Promise<OverallHealthResponse> {
    return fetchJson<OverallHealthResponse>('/api/health');
  },
  testBackend(): Promise<BackendHealth> {
    return fetchJson<BackendHealth>('/api/health/backend');
  },
  testMongo(): Promise<MongoHealth> {
    return fetchJson<MongoHealth>('/api/health/mongodb');
  },
  testLmStudio(): Promise<LmStudioHealth> {
    return fetchJson<LmStudioHealth>('/api/health/lm-studio');
  },
  testSearxng(): Promise<SearxngHealth> {
    return fetchJson<SearxngHealth>('/api/health/searxng');
  },
  testLeetCode(): Promise<LeetCodeHealth> {
    return fetchJson<LeetCodeHealth>('/api/health/leetcode');
  },
  inspectDocker(): Promise<DockerStatus> {
    return fetchJson<DockerStatus>('/api/health/docker');
  },
  provisionMongo(approved: boolean): Promise<DockerProvisionResponse> {
    return fetchJson<DockerProvisionResponse>('/api/health/docker/provision', {
      method: 'POST',
      body: JSON.stringify({ approved }),
    });
  },
};
