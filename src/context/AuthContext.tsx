import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { fetchRequest } from '../api/fetchRequest';
import type { User, ApiErrorDetail } from '../api/types';

// ─── Helpers ────────────────────────────────────────────────────────────────

/** Flatten an `ApiErrorDetail` map into a single readable string. */
export const flattenApiErrors = (detail: ApiErrorDetail): string => {
  return Object.entries(detail)
    .flatMap(([field, msgs]) =>
      field === 'non_field_errors' ? msgs : msgs.map((m) => `${field}: ${m}`)
    )
    .join(' • ');
};

const TOKEN_KEY   = 'access_token';
const REFRESH_KEY = 'refresh_token';
const USER_KEY    = 'user';

// ─── Context shape ───────────────────────────────────────────────────────────

interface RegisterPayload {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  phone?: string;
  dob: string; // YYYY-MM-DD
}

interface LoginPayload {
  email: string;
  password: string;
}

interface AuthContextType {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginPayload) => Promise<any>;
  register: (payload: RegisterPayload) => Promise<any>;
  forgotPassword: (email: string) => Promise<any>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ─── Provider ────────────────────────────────────────────────────────────────

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Rehydrate from localStorage on mount
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    const rawUser = localStorage.getItem(USER_KEY);
    if (token) {
      setAccessToken(token);
      if (rawUser) {
        try { setUser(JSON.parse(rawUser)); } catch { /* ignore */ }
      }
    }
    setIsLoading(false);
  }, []);

  // ── Persist helpers ──────────────────────────────────────────────────────

  const persistSession = (accessTok: string, refreshTok: string | undefined, userData: User) => {
    localStorage.setItem(TOKEN_KEY, accessTok);
    if (refreshTok) localStorage.setItem(REFRESH_KEY, refreshTok);
    localStorage.setItem(USER_KEY, JSON.stringify(userData));
    setAccessToken(accessTok);
    setUser(userData);
  };

  const clearSession = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_KEY);
    localStorage.removeItem(USER_KEY);
    setAccessToken(null);
    setUser(null);
  };

  // ── Login ────────────────────────────────────────────────────────────────

  const login = useCallback(async (credentials: LoginPayload) => {
    setIsLoading(true);
    try {
      const data = await fetchRequest({
        method: 'POST',
        path: '/api/auth/login',
        payload: credentials,
        requireAuth: false,
      });

      persistSession(data.access_token, data.refresh_token, data.user ?? {});
      return data;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // ── Register ─────────────────────────────────────────────────────────────

  const register = useCallback(async (payload: RegisterPayload) => {
    setIsLoading(true);
    try {
      const data = await fetchRequest({
        method: 'POST',
        path: '/api/auth/register',
        payload,
        requireAuth: false,
      });

      persistSession(data.access_token, data.refresh_token, data.user ?? {});
      return data;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // ── Forgot password ──────────────────────────────────────────────────────

  const forgotPassword = useCallback(async (email: string) => {
    return fetchRequest({
      method: 'POST',
      path: '/api/auth/forgot-password',
      payload: { email },
      requireAuth: false,
    });
  }, []);

  // ── Logout ───────────────────────────────────────────────────────────────

  const logout = useCallback(() => {
    // Best-effort server-side logout; ignore errors
    fetchRequest({ method: 'POST', path: '/api/auth/logout', requireAuth: true }).catch(() => {});
    clearSession();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        isAuthenticated: Boolean(accessToken),
        isLoading,
        login,
        register,
        forgotPassword,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
