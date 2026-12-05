import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { authApi } from '../api/services';
import type { User } from '../types/models';

type AuthState = {
  user: User | null;
  /** true until the initial GET /auth/me restores (or fails to restore) the session */
  initializing: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: { fullName: string; email: string; phone: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [initializing, setInitializing] = useState(true);

  const refresh = useCallback(async () => {
    try {
      setUser(await authApi.me());
    } catch {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    refresh().finally(() => setInitializing(false));
  }, [refresh]);

  const value = useMemo<AuthState>(
    () => ({
      user,
      initializing,
      refresh,
      login: async (email, password) => {
        await authApi.login(email, password);
        // /auth/me returns the canonical profile (login may only return a subset)
        setUser(await authApi.me().catch(() => null));
      },
      register: async (data) => {
        await authApi.register(data);
        setUser(await authApi.me().catch(() => null));
      },
      logout: async () => {
        await authApi.logout().catch(() => undefined);
        setUser(null);
      },
    }),
    [user, initializing, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
