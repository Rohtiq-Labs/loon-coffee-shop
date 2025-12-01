"use client";

import React, { useState, useEffect } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { scrollToSection } from "@/lib/utils";
import "./Hero.css";

const heroImages = [
  "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=1920",
  "https://images.unsplash.com/photo-1511920170033-f8396924c348?w=1920",
  "https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=1920",
  "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=1920",
];

export const Hero: React.FC = () => {
  const { t } = useLanguage();
  const [currentSlide, setCurrentSlide] = useState<number>(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroImages.length);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const goToSlide = (index: number): void => {
    setCurrentSlide(index);
  };

  const handleOrderNow = (): void => {
    scrollToSection("menu");
  };

  const handleViewMenu = (): void => {
    scrollToSection("categories");
  };

  return (
    <section id="home" className="hero">
      <div className="hero-carousel">
        {heroImages.map((image, index) => (
          <div
            key={index}
            className={`hero-slide ${index === currentSlide ? "active" : ""}`}
            style={{ backgroundImage: `url(${image})` }}
          />
        ))}
      </div>
      <div className="hero-overlay"></div>
      <div className="hero-content">
        <div className="hero-badge">Fresh Brewed Daily</div>
        <h1 className="hero-title">Loon Coffee Shop</h1>
        <p className="hero-tagline">{t.hero.tagline}</p>
        <button
          onClick={handleOrderNow}
          className="hero-cta-btn"
          aria-label={t.hero.orderNow}
        >
          {t.hero.orderNow}
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M5 10h10M10 5l5 5-5 5" />
          </svg>
        </button>
      </div>
      <div className="hero-indicators">
        {heroImages.map((_, index) => (
          <button
            key={index}
            className={`hero-indicator ${index === currentSlide ? "active" : ""}`}
            onClick={() => goToSlide(index)}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </section>
  );
};

