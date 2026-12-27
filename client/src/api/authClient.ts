import type {
  AuthResponse,
  DashboardData,
  KnowledgeLevel,
  LeetCodeMonitorResponse,
  MeResponse,
  ProgrammingLanguage,
  UserPreferences,
} from '../types/auth';

const TOKEN_STORAGE_KEY = 'dsa_mentor_token';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token: string): void {
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
}

export function clearStoredToken(): void {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(init?.headers as Record<string, string> | undefined),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(url, { ...init, headers });
  const data = (await response.json()) as T & {
    error?: { message?: string; code?: string };
  };

  if (!response.ok) {
    throw new Error(data?.error?.message || `HTTP ${response.status} ${response.statusText}`);
  }

  return data;
}

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
  knowledgeLevel: KnowledgeLevel;
  preferredLanguage: ProgrammingLanguage;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export const authClient = {
  register(payload: RegisterPayload): Promise<AuthResponse> {
    return requestJson<AuthResponse>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  login(payload: LoginPayload): Promise<AuthResponse> {
    return requestJson<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  logout(): Promise<{ ok: boolean; message: string }> {
    return requestJson('/api/auth/logout', { method: 'POST' });
  },
  me(): Promise<MeResponse> {
    return requestJson<MeResponse>('/api/auth/me');
  },
  getDashboard(): Promise<DashboardData> {
    return requestJson<DashboardData>('/api/dashboard');
  },
  getLeetCodeStats(): Promise<LeetCodeMonitorResponse> {
    return requestJson<LeetCodeMonitorResponse>('/api/dashboard/leetcode');
  },
  updatePreferences(
    updates: Partial<UserPreferences>,
  ): Promise<{ ok: boolean; preferences: UserPreferences }> {
    return requestJson<{ ok: boolean; preferences: UserPreferences }>(
      '/api/dashboard/preferences',
      {
        method: 'PATCH',
        body: JSON.stringify(updates),
      },
    );
  },
};
