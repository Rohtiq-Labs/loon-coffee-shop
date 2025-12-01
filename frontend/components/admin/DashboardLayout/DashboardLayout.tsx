"use client";

import React from "react";
import { Sidebar } from "@/components/admin/Sidebar/Sidebar";
import { Topbar } from "@/components/admin/Topbar/Topbar";
import "./DashboardLayout.css";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  return (
    <div className="admin-dashboard">
      <Sidebar />
      <Topbar />
      <main className="admin-main">
        <div className="admin-content">
          {children}
        </div>
      </main>
    </div>
  );
};

