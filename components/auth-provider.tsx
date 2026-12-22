"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { ApiError, authApi, User } from "@/lib/api";

type AuthContextValue = {
  user: User | null;
  status: "loading" | "authenticated" | "unauthenticated";
  refresh: () => Promise<User | null>;
  signIn: (user: User) => void;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthContextValue["status"]>("loading");

  const refresh = useCallback(async () => {
    setStatus("loading");
    try {
      const result = await authApi.me();
      setUser(result.user ?? null);
      setStatus(result.user ? "authenticated" : "unauthenticated");
      return result.user ?? null;
    } catch {
      setUser(null);
      setStatus("unauthenticated");
      return null;
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  const signIn = useCallback((nextUser: User) => {
    setUser(nextUser);
    setStatus("authenticated");
  }, []);

  const signOut = useCallback(async () => {
    try { await authApi.logout(); }
    finally { setUser(null); setStatus("unauthenticated"); }
  }, []);

  const value = useMemo(() => ({ user, status, refresh, signIn, signOut }), [user, status, refresh, signIn, signOut]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}

export function isExpiredSession(error: unknown) {
  return error instanceof ApiError && error.status === 401;
}
