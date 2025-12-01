"use client";

import React, { useState } from "react";
import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/context/LanguageContext";
import { scrollToSection } from "@/lib/utils";
import "./Header.css";

export const Header: React.FC = () => {
  const { cartItems, openCart } = useCart();
  const { t, language, setLanguage } = useLanguage();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);

  const cartItemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleNavClick = (sectionId: string): void => {
    scrollToSection(sectionId);
    setIsMobileMenuOpen(false);
  };

  const toggleLanguage = (): void => {
    setLanguage(language === "en" ? "ur" : "en");
  };

  return (
    <header className="header">
      <div className="header-container">
        <div className="header-logo">
          <h1>Loon Coffee Shop</h1>
        </div>

        <nav className={`header-nav ${isMobileMenuOpen ? "mobile-open" : ""}`}>
          <button
            onClick={() => handleNavClick("home")}
            className="nav-link"
            aria-label={t.nav.home}
          >
            {t.nav.home}
          </button>
          <button
            onClick={() => handleNavClick("menu")}
            className="nav-link"
            aria-label={t.nav.menu}
          >
            {t.nav.menu}
          </button>
          <button
            onClick={() => handleNavClick("categories")}
            className="nav-link"
            aria-label={t.nav.categories}
          >
            {t.nav.categories}
          </button>
          <button
            onClick={() => handleNavClick("contact")}
            className="nav-link"
            aria-label={t.nav.contact}
          >
            {t.nav.contact}
          </button>
        </nav>

        <div className="header-actions">
          <button
            onClick={toggleLanguage}
            className="language-toggle"
            aria-label="Toggle language"
          >
            {language === "en" ? "UR" : "EN"}
          </button>
          <button
            onClick={openCart}
            className="cart-button"
            aria-label={t.nav.cart}
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M9 20H20l-1-7H8L7 3H3" />
              <circle cx="9" cy="22" r="1" />
              <circle cx="20" cy="22" r="1" />
            </svg>
            {cartItemCount > 0 && (
              <span className="cart-badge">{cartItemCount}</span>
            )}
          </button>
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="mobile-menu-toggle"
            aria-label="Toggle mobile menu"
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </div>
    </header>
  );
};

