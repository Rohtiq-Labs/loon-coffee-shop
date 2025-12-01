"use client";

import React, { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/admin/DashboardLayout/DashboardLayout";
import api from "@/lib/api";
import { useToast } from "@/context/ToastContext";
import "./categories.css";

interface Category {
  id: number;
  name: string;
}

export default function CategoriesPage(): React.ReactElement {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [categoryName, setCategoryName] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const { showSuccess, showError, showConfirm } = useToast();

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await api.getCategories();
      if (response.success && response.data && Array.isArray(response.data)) {
        setCategories(response.data);
      }
    } catch (err) {
      console.error("Error fetching categories:", err);
      setError("Failed to load categories");
    } finally {
      setLoading(false);
    }
  };

  const handleAddCategory = (): void => {
    setEditingCategory(null);
    setCategoryName("");
    setError(null);
    setIsModalOpen(true);
  };

  const handleEditCategory = (category: Category): void => {
    setEditingCategory(category);
    setCategoryName(category.name);
    setError(null);
    setIsModalOpen(true);
  };

  const handleDeleteCategory = async (id: number): Promise<void> => {
    const category = categories.find((c) => c.id === id);
    showConfirm(
      `Are you sure you want to delete "${category?.name}"? This action cannot be undone.`,
      async () => {
        try {
          const response = await api.deleteCategory(id);
          if (response.success) {
            showSuccess("Category deleted successfully");
            await fetchCategories();
          } else {
            showError(response.message || "Failed to delete category");
          }
        } catch (err: any) {
          showError(err.message || "Failed to delete category");
        }
      }
    );
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    if (!categoryName.trim()) return;

    setError(null);

    try {
      if (editingCategory) {
        const response = await api.updateCategory(editingCategory.id, categoryName.trim());
        if (response.success) {
          showSuccess("Category updated successfully");
          await fetchCategories();
          setIsModalOpen(false);
          setError(null);
        } else {
          const errorMsg = response.message || "Failed to update category";
          setError(errorMsg);
          showError(errorMsg);
        }
      } else {
        const response = await api.createCategory(categoryName.trim());
        if (response.success) {
          showSuccess("Category created successfully");
          await fetchCategories();
          setIsModalOpen(false);
          setError(null);
        } else {
          const errorMsg = response.message || "Failed to create category";
          setError(errorMsg);
          showError(errorMsg);
        }
      }
    } catch (err: any) {
      console.error("Error saving category:", err);
      const errorMsg = err.message || "Failed to save category";
      setError(errorMsg);
      showError(errorMsg);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="categories-page">
          <div className="loading-state">Loading categories...</div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="categories-page">
        <div className="page-header">
          <h1 className="page-title">Categories Management</h1>
          <button onClick={handleAddCategory} className="btn btn-primary">
            + Add Category
          </button>
        </div>

        {error && !isModalOpen && (
          <div className="error-message">{error}</div>
        )}

        <div className="categories-grid">
          {categories.map((category) => (
            <div key={category.id} className="category-card">
              <h3 className="category-name">{category.name}</h3>
              <div className="category-actions">
                <button
                  onClick={() => handleEditCategory(category)}
                  className="btn-action btn-edit"
                  aria-label={`Edit ${category.name}`}
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDeleteCategory(category.id)}
                  className="btn-action btn-delete"
                  aria-label={`Delete ${category.name}`}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
        {categories.length === 0 && (
          <div className="empty-state">No categories found</div>
        )}

        {isModalOpen && (
          <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>{editingCategory ? "Edit Category" : "Add New Category"}</h2>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="modal-close"
                  aria-label="Close modal"
                >
                  ×
                </button>
              </div>
              {error && (
                <div className="error-message general-error">{error}</div>
              )}
              <form onSubmit={handleSubmit} className="category-form">
                <div className="form-group">
                  <label htmlFor="categoryName">
                    Category Name <span className="required">*</span>
                  </label>
                  <input
                    type="text"
                    id="categoryName"
                    value={categoryName}
                    onChange={(e) => setCategoryName(e.target.value)}
                    placeholder="e.g., Smoothies"
                    required
                    autoFocus
                  />
                </div>
                <div className="form-actions">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="btn btn-secondary"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {editingCategory ? "Update" : "Add"} Category
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
