export type ConnectionState = 'connected' | 'degraded' | 'disconnected' | 'unreachable' | 'error';

export interface BackendHealth {
  service: 'backend';
  status: 'connected';
  uptimeSeconds: number;
  nodeVersion: string;
  environment: string;
  checkedAt: string;
}

export interface MongoHealth {
  service: 'mongodb';
  status: ConnectionState;
  readyState: number;
  readyStateLabel: string;
  database: string | null;
  latencyMs: number | null;
  message: string;
  checkedAt: string;
}

export interface LmStudioHealth {
  service: 'lm-studio';
  status: ConnectionState;
  latencyMs: number | null;
  loadedModels: string[];
  activeModel: string | null;
  configuredModel: string | null;
  contextWindow: number;
  maxTokens: number;
  message: string;
  checkedAt: string;
}

export interface SearxngHealth {
  service: 'searxng';
  status: ConnectionState;
  jsonApiEnabled: boolean;
  latencyMs: number | null;
  resultCountSample: number | null;
  message: string;
  checkedAt: string;
}

export interface LeetCodeHealth {
  service: 'leetcode-api';
  status: ConnectionState;
  baseUrl: string;
  latencyMs: number | null;
  message: string;
  checkedAt: string;
}

export interface DockerStatus {
  dockerInstalled: boolean;
  dockerVersion: string | null;
  daemonRunning: boolean;
  daemonError: string | null;
  imageName: string;
  imagePresent: boolean;
  containerName: string;
  containerExists: boolean;
  containerRunning: boolean;
  containerStatus: string | null;
  volumeName: string;
  volumeExists: boolean;
  instructions: string[];
  checkedAt: string;
}

export interface OverallHealthResponse {
  ok: boolean;
  overallStatus: 'ready' | 'degraded';
  services: {
    backend: BackendHealth;
    mongodb: MongoHealth;
    lmStudio: LmStudioHealth;
    searxng: SearxngHealth;
    leetcode: LeetCodeHealth;
  };
  docker: DockerStatus;
}

export interface DockerProvisionResponse {
  ok: boolean;
  action: 'already_running' | 'started' | 'rejected' | 'failed';
  message: string;
  status: DockerStatus;
}
