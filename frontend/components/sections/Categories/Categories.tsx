"use client";

import React, { useEffect, useState, useRef } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { scrollToSection } from "@/lib/utils";
import api from "@/lib/api";
import "./Categories.css";

interface Category {
  id: number;
  name: string;
}

export const Categories: React.FC = () => {
  const { t } = useLanguage();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.getCategories();
        if (response.success && response.data && Array.isArray(response.data)) {
          setCategories(response.data);
        }
      } catch (error) {
        console.error("Error fetching categories:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  useEffect(() => {
    const checkScroll = () => {
      if (scrollContainerRef.current) {
        const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
        setShowLeftArrow(scrollLeft > 0);
        setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 10);
      }
    };

    const container = scrollContainerRef.current;
    if (container) {
      // Check after a short delay to ensure layout is complete
      setTimeout(checkScroll, 100);
      container.addEventListener("scroll", checkScroll);
      window.addEventListener("resize", checkScroll);
    }

    return () => {
      if (container) {
        container.removeEventListener("scroll", checkScroll);
      }
      window.removeEventListener("resize", checkScroll);
    };
  }, [categories]);

  const scroll = (direction: "left" | "right") => {
    if (scrollContainerRef.current) {
      const scrollAmount = 300;
      const newScrollLeft =
        scrollContainerRef.current.scrollLeft +
        (direction === "left" ? -scrollAmount : scrollAmount);
      scrollContainerRef.current.scrollTo({
        left: newScrollLeft,
        behavior: "smooth",
      });
    }
  };

  const handleCategoryClick = (categoryName: string): void => {
    scrollToSection("menu");
    setTimeout(() => {
      const categoryId = categoryName.toLowerCase().replace(/\s+/g, "-");
      const categoryElement = document.getElementById(`category-${categoryId}`);
      if (categoryElement) {
        categoryElement.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 300);
  };

  if (loading) {
    return (
      <section id="categories" className="categories-menu-bar">
        <div className="categories-menu-container">
          <div className="loading-state">Loading categories...</div>
        </div>
      </section>
    );
  }

  return (
    <section id="categories" className="categories-menu-bar">
      <div className="categories-menu-wrapper">
        {showLeftArrow && (
          <button
            className="scroll-arrow scroll-arrow-left"
            onClick={() => scroll("left")}
            aria-label="Scroll left"
          >
            &lt;
          </button>
        )}
        <div
          ref={scrollContainerRef}
          className="categories-menu-container"
        >
          {categories.map((category) => (
            <button
              key={category.id}
              className="category-menu-item"
              onClick={() => handleCategoryClick(category.name)}
              aria-label={`View ${category.name} category`}
            >
              {category.name.toUpperCase()}
            </button>
          ))}
        </div>
        {showRightArrow && (
          <button
            className="scroll-arrow scroll-arrow-right"
            onClick={() => scroll("right")}
            aria-label="Scroll right"
          >
            &gt;
          </button>
        )}
      </div>
    </section>
  );
};
