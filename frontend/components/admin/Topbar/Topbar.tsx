"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import "./Topbar.css";

export const Topbar: React.FC = () => {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [showMenu, setShowMenu] = useState<boolean>(false);

  const handleLogout = (): void => {
    logout();
    router.push("/admin/login");
  };

  return (
    <header className="admin-topbar">
      <div className="topbar-content">
        <div className="topbar-left">
          <button className="mobile-menu-btn" aria-label="Toggle menu">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
          <h1 className="topbar-title">Admin Dashboard</h1>
        </div>
        <div className="topbar-right">
          <div className="user-menu">
            <button
              className="user-menu-trigger"
              onClick={() => setShowMenu(!showMenu)}
              aria-label="User menu"
            >
              <div className="user-avatar">
                {user?.name.charAt(0).toUpperCase()}
              </div>
              <span className="user-name">{user?.name}</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>
            {showMenu && (
              <div className="user-menu-dropdown">
                <div className="user-menu-info">
                  <p className="user-menu-name">{user?.name}</p>
                  <p className="user-menu-email">{user?.email}</p>
                </div>
                <div className="user-menu-divider"></div>
                <button onClick={handleLogout} className="user-menu-item logout-btn">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                    <polyline points="16 17 21 12 16 7" />
                    <line x1="21" y1="12" x2="9" y2="12" />
                  </svg>
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

