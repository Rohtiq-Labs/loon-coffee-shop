"use client";

import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import api from "@/lib/api";

interface User {
  id: string;
  name: string;
  email: string;
  role: "admin";
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const checkAuth = async () => {
      if (typeof window !== "undefined") {
        const token = localStorage.getItem("admin_token");
        if (token) {
          try {
            const response = await api.getCurrentAdmin();
            const admin = response.data?.admin || (response as any).admin;
            if (response.success && admin) {
              setUser(admin);
            } else {
              localStorage.removeItem("admin_token");
            }
          } catch (error) {
            localStorage.removeItem("admin_token");
          }
        }
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    try {
      const response = await api.login(email, password);
      const admin = response.data?.admin || (response.data as any)?.admin;
      if (response.success && admin) {
        setUser(admin);
        return true;
      }
      return false;
    } catch (error) {
      console.error("Login error:", error);
      return false;
    }
  }, []);

  const logout = useCallback((): void => {
    setUser(null);
    api.logout();
  }, []);

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    login,
    logout,
    isLoading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
