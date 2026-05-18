"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { getToken, setToken, removeToken, decodeToken, isTokenExpired } from "@/lib/auth";
import { ROUTES } from "@/lib/constants";
import type { DecodedToken } from "@/lib/types";

interface AuthUser {
  email: string;
  role: string;
  tenant_id: string;
}

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, fullName: string, tenantName: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const token = getToken();
    if (token && !isTokenExpired(token)) {
      const decoded = decodeToken(token);
      if (decoded) {
        setUser({
          email: decoded.sub,
          role: decoded.role,
          tenant_id: decoded.tenant_id,
        });
      }
    } else if (token) {
      removeToken();
    }
    setIsLoading(false);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const tokenResponse = await api.auth.login(email, password);
    setToken(tokenResponse.access_token);
    const decoded = decodeToken(tokenResponse.access_token);
    if (decoded) {
      setUser({
        email: decoded.sub,
        role: decoded.role,
        tenant_id: decoded.tenant_id,
      });
    }
    router.push(ROUTES.DASHBOARD);
  }, [router]);

  const register = useCallback(async (
    email: string,
    password: string,
    fullName: string,
    tenantName: string
  ) => {
    await api.auth.register(email, password, fullName, tenantName);
    await login(email, password);
  }, [login]);

  const logout = useCallback(() => {
    removeToken();
    setUser(null);
    router.push(ROUTES.HOME);
  }, [router]);

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
