"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { apiRequest } from "@/lib/api";
import type { AuthUser } from "@/lib/types";

type RegisterInput = { name: string; email: string; password: string };
type LoginInput = { email: string; password: string };

type AuthContextValue = {
  user: AuthUser | null;
  isLoading: boolean;
  register: (input: RegisterInput) => Promise<void>;
  login: (input: LoginInput) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

// Holds the current user in React state. The actual proof of identity is
// the HttpOnly session cookie, which JavaScript can never read.
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Runs once when the app starts: ask the backend who is logged in.
  // This is what keeps the user signed in after a page refresh.
  useEffect(() => {
    let cancelled = false;

    async function loadCurrentUser() {
      try {
        const data = await apiRequest<{ user: AuthUser }>("/api/auth/me");
        if (!cancelled) setUser(data.user);
      } catch {
        // 401 means there is no valid session: simply treat as logged out.
        if (!cancelled) setUser(null);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    loadCurrentUser();
    return () => {
      cancelled = true;
    };
  }, []);

  const register = useCallback(async (input: RegisterInput) => {
    const data = await apiRequest<{ user: AuthUser }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(input),
    });
    setUser(data.user);
  }, []);

  const login = useCallback(async (input: LoginInput) => {
    const data = await apiRequest<{ user: AuthUser }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(input),
    });
    setUser(data.user);
  }, []);

  const logout = useCallback(async () => {
    // The backend deletes the session in MongoDB and clears the cookie.
    await apiRequest<{ message: string }>("/api/auth/logout", {
      method: "POST",
    });
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, isLoading, register, login, logout }),
    [user, isLoading, register, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }

  return context;
}
