"use client";

import React, { createContext, useCallback, useContext, useMemo, useState } from "react";

interface AdminUiContextValue {
  isSidebarCollapsed: boolean;
  isMobileSidebarOpen: boolean;
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  toggleSidebarCollapsed: () => void;
  openMobileSidebar: () => void;
  closeMobileSidebar: () => void;
  toggleMobileSidebar: () => void;
}

const AdminUiContext = createContext<AdminUiContextValue | undefined>(undefined);

export const useAdminUi = (): AdminUiContextValue => {
  const context = useContext(AdminUiContext);
  if (!context) {
    throw new Error("useAdminUi must be used within AdminUiProvider");
  }
  return context;
};

interface AdminUiProviderProps {
  children: React.ReactNode;
}

export const AdminUiProvider: React.FC<AdminUiProviderProps> = ({ children }) => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");

  const toggleSidebarCollapsed = useCallback(() => {
    setIsSidebarCollapsed((prev) => !prev);
  }, []);

  const openMobileSidebar = useCallback(() => {
    setIsMobileSidebarOpen(true);
  }, []);

  const closeMobileSidebar = useCallback(() => {
    setIsMobileSidebarOpen(false);
  }, []);

  const toggleMobileSidebar = useCallback(() => {
    setIsMobileSidebarOpen((prev) => !prev);
  }, []);

  const value = useMemo<AdminUiContextValue>(
    () => ({
      isSidebarCollapsed,
      isMobileSidebarOpen,
      searchQuery,
      setSearchQuery,
      toggleSidebarCollapsed,
      openMobileSidebar,
      closeMobileSidebar,
      toggleMobileSidebar,
    }),
    [
      isSidebarCollapsed,
      isMobileSidebarOpen,
      searchQuery,
      setSearchQuery,
      toggleSidebarCollapsed,
      openMobileSidebar,
      closeMobileSidebar,
      toggleMobileSidebar,
    ]
  );

  return <AdminUiContext.Provider value={value}>{children}</AdminUiContext.Provider>;
};

