"use client";

import React, { useState, useEffect } from "react";
import api from "@/lib/api";
import { useToast } from "@/context/ToastContext";
import "./ProductCustomizationsModal.css";

interface CustomizationType {
  id: number;
  name: string;
  display_name: string;
  type: "single" | "multiple";
  is_required: boolean;
}

interface ProductCustomizationsModalProps {
  productId: number;
  productName: string;
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
}

export const ProductCustomizationsModal: React.FC<ProductCustomizationsModalProps> = ({
  productId,
  productName,
  isOpen,
  onClose,
  onSave,
}) => {
  const { showSuccess, showError } = useToast();
  const [customizationTypes, setCustomizationTypes] = useState<CustomizationType[]>([]);
  const [selectedTypes, setSelectedTypes] = useState<number[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen) {
      fetchData();
    }
  }, [isOpen, productId]);

  const fetchData = async (): Promise<void> => {
    try {
      setLoading(true);
      
      // Fetch all available customization types
      const typesResponse = await api.getCustomizationTypes();
      if (typesResponse.success && typesResponse.data) {
        setCustomizationTypes(typesResponse.data);
      }

      // Fetch current product customizations
      const productCustomizationsResponse = await api.getProductCustomizations(productId);
      if (productCustomizationsResponse.success && productCustomizationsResponse.data) {
        const currentTypes = productCustomizationsResponse.data.map((c: any) => c.type_id);
        setSelectedTypes(currentTypes);
      }
    } catch (error) {
      console.error("Error fetching customizations:", error);
      showError("Failed to load customization options");
    } finally {
      setLoading(false);
    }
  };

  const handleTypeToggle = (typeId: number): void => {
    setSelectedTypes((prev) =>
      prev.includes(typeId)
        ? prev.filter((id) => id !== typeId)
        : [...prev, typeId]
    );
  };

  const handleSave = async (): Promise<void> => {
    try {
      setSaving(true);
      const response = await api.updateProductCustomizations(productId, selectedTypes);
      
      if (response.success) {
        showSuccess("Product customizations updated successfully!");
        onSave();
        onClose();
      } else {
        showError(response.message || "Failed to update customizations");
      }
    } catch (error) {
      console.error("Error saving customizations:", error);
      showError("Failed to update customizations");
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="customizations-modal-overlay" onClick={onClose} />
      <div className="customizations-modal">
        <div className="customizations-modal-content">
          <div className="customizations-modal-header">
            <h2>Manage Customizations: {productName}</h2>
            <button
              className="customizations-modal-close"
              onClick={onClose}
              aria-label="Close modal"
            >
              ×
            </button>
          </div>

          <div className="customizations-modal-body">
            {loading ? (
              <div className="customizations-loading">Loading...</div>
            ) : (
              <>
                <p className="customizations-description">
                  Select which customization types should be available for this product.
                  Customers will be able to choose from these options when ordering.
                </p>

                {customizationTypes.length === 0 ? (
                  <div className="customizations-empty">
                    No customization types available. Please create customization types first.
                  </div>
                ) : (
                  <div className="customizations-list">
                    {customizationTypes.map((type) => {
                      const isSelected = selectedTypes.includes(type.id);
                      return (
                        <label
                          key={type.id}
                          className={`customization-type-item ${isSelected ? "selected" : ""}`}
                        >
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => handleTypeToggle(type.id)}
                          />
                          <div className="customization-type-info">
                            <div className="customization-type-header">
                              <span className="customization-type-name">{type.display_name}</span>
                              <span className="customization-type-badge">
                                {type.type === "single" ? "Single Select" : "Multiple Select"}
                                {type.is_required && (
                                  <span className="required-badge">Required</span>
                                )}
                              </span>
                            </div>
                            <span className="customization-type-id">Type: {type.name}</span>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>

          <div className="customizations-modal-footer">
            <button
              className="btn btn-secondary"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>
            <button
              className="btn btn-primary"
              onClick={handleSave}
              disabled={saving || loading}
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

