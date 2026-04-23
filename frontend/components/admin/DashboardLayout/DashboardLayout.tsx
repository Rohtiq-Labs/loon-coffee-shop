"use client";

import React from "react";
import { Sidebar } from "@/components/admin/Sidebar/Sidebar";
import { Topbar } from "@/components/admin/Topbar/Topbar";
import { useAdminUi } from "@/context/AdminUiContext";
import "./DashboardLayout.css";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const { isSidebarCollapsed } = useAdminUi();

  return (
    <div className={`admin-dashboard ${isSidebarCollapsed ? "sidebar-collapsed" : ""}`}>
      <Sidebar />
      <Topbar />
      <main className="admin-main" role="main">
        <div className="admin-content admin-page-transition">
          {children}
        </div>
      </main>
    </div>
  );
};

