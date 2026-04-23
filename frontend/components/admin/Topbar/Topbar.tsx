"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useAdminUi } from "@/context/AdminUiContext";
import { useLanguage } from "@/context/LanguageContext";
import "./Topbar.css";

export const Topbar: React.FC = () => {
  const { user, logout } = useAuth();
  const { toggleMobileSidebar, searchQuery, setSearchQuery } = useAdminUi();
  const { t } = useLanguage();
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
          <button
            type="button"
            className="mobile-menu-btn"
            aria-label={t.admin.topbar.toggleMenuAriaLabel}
            onClick={toggleMobileSidebar}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
          <h1 className="topbar-title">{t.admin.topbar.title}</h1>
        </div>
        <div className="topbar-right">
          <div className="topbar-search">
            <svg className="topbar-search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="topbar-search-input"
              type="search"
              placeholder={t.admin.topbar.searchPlaceholder}
              aria-label={t.admin.topbar.searchAriaLabel}
            />
          </div>
          <div className="user-menu">
            <button
              className="user-menu-trigger"
              onClick={() => setShowMenu(!showMenu)}
              aria-label={t.admin.topbar.userMenuAriaLabel}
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
                  {t.admin.topbar.logout}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

