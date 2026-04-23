"use client";

import React, { useState, useEffect } from "react";
import { useCart } from "@/context/CartContext";
import { formatPrice, normalizeImageUrl } from "@/lib/utils";
import api from "@/lib/api";
import "./ProductModal.css";

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  image: string;
  customizations?: CustomizationType[];
  discount_percentage?: number | null;
  discounted_price?: number | null;
  is_discount_active?: boolean;
}

interface CustomizationType {
  id: number;
  name: string;
  displayName: string;
  type: "single" | "multiple";
  isRequired: boolean;
  options: CustomizationOption[];
}

interface CustomizationOption {
  id: number;
  name: string;
  price: number;
  isDefault: boolean;
}

interface ProductModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  product,
  isOpen,
  onClose,
}) => {
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState<number>(1);
  const [productDetails, setProductDetails] = useState<Product | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [customizationSelections, setCustomizationSelections] = useState<Record<string, string | string[]>>({});

  useEffect(() => {
    if (isOpen && product) {
      setQuantity(1);
      setCustomizationSelections({});
      fetchProductDetails();
    }
  }, [isOpen, product?.id]);

  const fetchProductDetails = async (): Promise<void> => {
    if (!product) return;

    try {
      setLoading(true);
      const response = await api.getProduct(product.id);
      if (response.success && response.data) {
        const productData = response.data as Product;
        // Ensure price is a number
        productData.price = parseFloat(productData.price.toString()) || 0;
        // Ensure all option prices are numbers
        if (productData.customizations) {
          productData.customizations.forEach((customization) => {
            customization.options.forEach((option) => {
              option.price = parseFloat(option.price.toString()) || 0;
            });
          });
        }
        setProductDetails(productData);

        // Initialize selections with defaults
        const initialSelections: Record<string, string | string[]> = {};
        if (productData.customizations) {
          productData.customizations.forEach((customization: CustomizationType) => {
            const defaultOption = customization.options.find((opt: CustomizationOption) => opt.isDefault);
            if (customization.type === "single") {
              initialSelections[customization.name] = defaultOption
                ? defaultOption.id.toString()
                : customization.options[0]?.id.toString() || "";
            } else {
              initialSelections[customization.name] = [];
            }
          });
        }
        setCustomizationSelections(initialSelections);
      }
    } catch (error) {
      console.error("Error fetching product details:", error);
      setProductDetails(product);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!isOpen || !product) return null;

  const displayProduct = productDetails || product;

  const handleCustomizationChange = (customizationName: string, optionId: string, isMultiple: boolean): void => {
    setCustomizationSelections((prev) => {
      if (isMultiple) {
        const current = (prev[customizationName] as string[]) || [];
        const updated = current.includes(optionId)
          ? current.filter((id) => id !== optionId)
          : [...current, optionId];
        return { ...prev, [customizationName]: updated };
      } else {
        return { ...prev, [customizationName]: optionId };
      }
    });
  };

  const calculateTotalPrice = (): number => {
    // Ensure base price is a number
    const basePrice = parseFloat(displayProduct.price.toString()) || 0;
    let customizationPrice = 0;

    if (displayProduct.customizations && displayProduct.customizations.length > 0) {
      displayProduct.customizations.forEach((customization) => {
        const selection = customizationSelections[customization.name];
        
        if (!selection) return;

        if (customization.type === "single") {
          // Single selection - only one option selected
          const optionId = selection as string;
          if (optionId) {
            const option = customization.options.find((opt) => opt.id.toString() === optionId.toString());
            if (option) {
              const optionPrice = parseFloat(option.price.toString()) || 0;
              customizationPrice += optionPrice;
            }
          }
        } else {
          // Multiple selections - array of option IDs
          const selectedIds = Array.isArray(selection) ? selection : [];
          selectedIds.forEach((optionId) => {
            const option = customization.options.find((opt) => opt.id.toString() === optionId.toString());
            if (option) {
              const optionPrice = parseFloat(option.price.toString()) || 0;
              customizationPrice += optionPrice;
            }
          });
        }
      });
    }

    const unitPrice = basePrice + customizationPrice;
    const totalPrice = unitPrice * quantity;
    
    // Round to 2 decimal places to avoid floating point precision issues
    return Math.round(totalPrice * 100) / 100;
  };

  const handleAddToCart = (): void => {
    const customizationStrings: string[] = [];

    if (displayProduct.customizations) {
      displayProduct.customizations.forEach((customization) => {
        const selection = customizationSelections[customization.name];
        if (selection) {
          if (customization.type === "single") {
            const optionId = selection as string;
            const option = customization.options.find((opt) => opt.id.toString() === optionId);
            if (option && (!option.isDefault || option.price > 0)) {
              customizationStrings.push(option.name);
            }
          } else {
            const selectedIds = selection as string[];
            selectedIds.forEach((optionId) => {
              const option = customization.options.find((opt) => opt.id.toString() === optionId);
              if (option) {
                customizationStrings.push(option.name);
              }
            });
          }
        }
      });
    }

    const cartItemName =
      customizationStrings.length > 0
        ? `${displayProduct.name} (${customizationStrings.join(", ")})`
        : displayProduct.name;

    // Calculate unit price (price per item without quantity)
    const basePrice = parseFloat(displayProduct.price.toString()) || 0;
    let customizationPrice = 0;

    if (displayProduct.customizations) {
      displayProduct.customizations.forEach((customization) => {
        const selection = customizationSelections[customization.name];
        if (selection) {
          if (customization.type === "single") {
            const optionId = selection as string;
            const option = customization.options.find((opt) => opt.id.toString() === optionId.toString());
            if (option) {
              customizationPrice += parseFloat(option.price.toString()) || 0;
            }
          } else {
            const selectedIds = Array.isArray(selection) ? selection : [];
            selectedIds.forEach((optionId) => {
              const option = customization.options.find((opt) => opt.id.toString() === optionId.toString());
              if (option) {
                customizationPrice += parseFloat(option.price.toString()) || 0;
              }
            });
          }
        }
      });
    }

    const unitPrice = basePrice + customizationPrice;
    const roundedUnitPrice = Math.round(unitPrice * 100) / 100;

    let uniqueId = displayProduct.id;
    if (customizationStrings.length > 0) {
      const customizationKey = Object.values(customizationSelections)
        .flat()
        .sort()
        .join(",");
      const hash = customizationKey.split("").reduce((acc, char) => acc + char.charCodeAt(0), displayProduct.id);
      uniqueId = parseInt(`${displayProduct.id}${Math.abs(hash).toString().slice(0, 6)}`, 10);
    }

    addToCart(
      {
        id: uniqueId,
        name: cartItemName,
        price: roundedUnitPrice,
        image: displayProduct.image,
      },
      quantity,
      true
    );

    onClose();
  };

  const handleQuantityChange = (delta: number): void => {
    setQuantity((prev) => Math.max(1, prev + delta));
  };

  const hasRequiredCustomizations = (): boolean => {
    if (!displayProduct.customizations) return true;

    return displayProduct.customizations.every((customization) => {
      if (!customization.isRequired) return true;
      const selection = customizationSelections[customization.name];
      if (customization.type === "single") {
        return !!selection;
      } else {
        return Array.isArray(selection) && selection.length > 0;
      }
    });
  };

  const hasRequired = displayProduct.customizations?.some((c) => c.isRequired) || false;

  return (
    <>
      <div className="product-modal-overlay" onClick={onClose} />
      <div className="product-modal">
        {loading ? (
          <div className="product-modal-loading">Loading...</div>
        ) : (
          <div className="product-modal-content">
            <div className="product-modal-left">
              <div
                className="product-modal-image"
                style={{ backgroundImage: `url(${normalizeImageUrl(displayProduct.image)})` }}
              />
              <div className="product-modal-info">
                <h2 className="product-modal-name">{displayProduct.name}</h2>
                <div className="product-modal-price-container">
                  {displayProduct.is_discount_active && displayProduct.discounted_price ? (
                    <>
                      <p className="product-modal-price original-price">
                        {formatPrice(displayProduct.price)}
                      </p>
                      <p className="product-modal-price discounted-price">
                        {formatPrice(displayProduct.discounted_price)}
                      </p>
                      {displayProduct.discount_percentage && (
                        <span className="product-modal-discount-badge">
                          -{displayProduct.discount_percentage}% OFF
                        </span>
                      )}
                    </>
                  ) : (
                    <p className="product-modal-price">
                      {formatPrice(displayProduct.price)}
                    </p>
                  )}
                </div>
                <p className="product-modal-description">
                  {displayProduct.description || "Delicious coffee product"}
                </p>
                <div className="product-modal-quantity">
                  <button
                    className="quantity-btn"
                    onClick={() => handleQuantityChange(-1)}
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <span className="quantity-value">{quantity}</span>
                  <button
                    className="quantity-btn"
                    onClick={() => handleQuantityChange(1)}
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            <div className="product-modal-right">
              <div className="product-modal-header">
                <button
                  className="modal-icon-btn"
                  aria-label="Share"
                  onClick={() => {
                    if (navigator.share) {
                      navigator.share({
                        title: displayProduct.name,
                        text: displayProduct.description,
                        url: window.location.href,
                      });
                    } else {
                      navigator.clipboard.writeText(window.location.href);
                      alert("Link copied to clipboard!");
                    }
                  }}
                >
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
                    <circle cx="5" cy="5" r="2" />
                    <circle cx="15" cy="5" r="2" />
                    <circle cx="15" cy="15" r="2" />
                    <path d="M7 5.5l6 2M13 13.5l-6 2" />
                  </svg>
                </button>
                <button
                  className="modal-icon-btn"
                  onClick={onClose}
                  aria-label="Close modal"
                >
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
                    <line x1="15" y1="5" x2="5" y2="15" />
                    <line x1="5" y1="5" x2="15" y2="15" />
                  </svg>
                </button>
              </div>

              {hasRequired && (
                <div className="modal-required-tag">Required</div>
              )}

              {displayProduct.customizations && displayProduct.customizations.length > 0 ? (
                displayProduct.customizations.map((customization) => (
                  <div key={customization.id} className="modal-section">
                    <h3 className="modal-section-title">{customization.displayName}</h3>
                    {customization.type === "single" && (
                      <p className="modal-section-subtitle">Select 1 item</p>
                    )}
                    <div className="modal-options">
                      {customization.options.map((option) => {
                        const optionIdStr = option.id.toString();
                        const isSelected =
                          customization.type === "single"
                            ? customizationSelections[customization.name] === optionIdStr
                            : (customizationSelections[customization.name] as string[])?.includes(optionIdStr);

                        return (
                          <label
                            key={option.id}
                            className={
                              customization.type === "single"
                                ? "modal-radio-option"
                                : "modal-checkbox-option"
                            }
                          >
            <input
              type={customization.type === "single" ? "radio" : "checkbox"}
              name={customization.name}
              value={option.id.toString()}
              checked={isSelected}
              onChange={() =>
                handleCustomizationChange(
                  customization.name,
                  option.id.toString(),
                  customization.type === "multiple"
                )
              }
            />
                            <span
                              className={
                                customization.type === "single"
                                  ? "radio-label"
                                  : "checkbox-label"
                              }
                            >
                              {option.name}
                              {option.price > 0 && (
                                <span className="option-price">
                                  {formatPrice(option.price)}
                                </span>
                              )}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ))
              ) : (
                <div className="modal-section">
                  <p className="modal-no-customizations">No customizations available</p>
                </div>
              )}

              <button
                className="modal-add-to-cart-btn"
                onClick={handleAddToCart}
                disabled={quantity < 1 || !hasRequiredCustomizations()}
              >
                Add to Cart - {formatPrice(calculateTotalPrice())}
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
};
