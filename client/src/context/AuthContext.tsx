import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  authClient,
  clearStoredToken,
  getStoredToken,
  setStoredToken,
  type LoginPayload,
  type RegisterPayload,
} from '../api/authClient';
import type { AuthUser, UserPreferences } from '../types/auth';

interface AuthContextValue {
  user: AuthUser | null;
  preferences: UserPreferences | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;
  updatePreferences: (updates: Partial<UserPreferences>) => Promise<UserPreferences>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    authClient
      .me()
      .then((res) => {
        if (!cancelled) {
          setUser(res.user);
          setPreferences(res.preferences);
        }
      })
      .catch(() => {
        if (!cancelled) {
          clearStoredToken();
          setUser(null);
          setPreferences(null);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (payload: LoginPayload) => {
    const res = await authClient.login(payload);
    setStoredToken(res.token);
    setUser(res.user);
    setPreferences(res.preferences);
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    const res = await authClient.register(payload);
    setStoredToken(res.token);
    setUser(res.user);
    setPreferences(res.preferences);
  }, []);

  const logout = useCallback(async () => {
    try {
      await authClient.logout();
    } catch {
      // Clear local session regardless of network outcome
    } finally {
      clearStoredToken();
      setUser(null);
      setPreferences(null);
    }
  }, []);

  const updatePreferences = useCallback(async (updates: Partial<UserPreferences>) => {
    const res = await authClient.updatePreferences(updates);
    setPreferences(res.preferences);
    return res.preferences;
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      preferences,
      loading,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
      updatePreferences,
    }),
    [user, preferences, loading, login, register, logout, updatePreferences],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
