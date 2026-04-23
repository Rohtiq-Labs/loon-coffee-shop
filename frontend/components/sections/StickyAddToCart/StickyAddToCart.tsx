"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { formatPrice, normalizeImageUrl } from "@/lib/utils";
import "./StickyAddToCart.css";

export const StickyAddToCart: React.FC = () => {
  const {
    cartItems,
    updateQuantity,
    removeFromCart,
    getTotalPrice,
    openCart,
  } = useCart();
  const router = useRouter();
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [showItems, setShowItems] = useState<boolean>(false);

  useEffect(() => {
    const handleScroll = (): void => {
      const scrollY = window.scrollY;
      const scrollThreshold = 200;

      if (scrollY > scrollThreshold && cartItems.length > 0) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [cartItems.length]);

  const handleCheckout = (): void => {
    router.push("/checkout");
  };

  const handleViewCart = (): void => {
    openCart();
  };

  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  if (!isVisible || cartItems.length === 0) return null;

  return (
    <div className={`sticky-cart-bar ${isVisible ? "visible" : ""}`}>
      <div className="sticky-cart-container">
        <button
          type="button"
          className="sticky-cart-toggle"
          onClick={() => setShowItems(!showItems)}
          aria-label="Toggle cart items"
        >
          <div className="sticky-cart-icon">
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
              <path d="M3 3h2l.4 2M7 13h10l-4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            {totalItems > 0 && (
              <span className="sticky-cart-badge">{totalItems}</span>
            )}
          </div>
          <div className="sticky-cart-summary">
            <span className="sticky-cart-total-items">
              {totalItems} {totalItems === 1 ? "item" : "items"}
            </span>
            <span className="sticky-cart-total-price">
              {formatPrice(getTotalPrice())}
            </span>
          </div>
        </button>

        {showItems && (
          <div className="sticky-cart-items">
            <div className="sticky-cart-items-header">
              <h3>Cart ({totalItems})</h3>
              <button
                type="button"
                className="sticky-cart-close-items"
                onClick={() => setShowItems(false)}
                aria-label="Close items"
              >
                <svg
                  width="16"
                  height="16"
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
            <div className="sticky-cart-items-list">
              {cartItems.map((item) => (
                <div key={item.id} className="sticky-cart-item">
                  <div
                    className="sticky-cart-item-image"
                    style={{
                      backgroundImage: `url(${normalizeImageUrl(item.image)})`,
                    }}
                  />
                  <div className="sticky-cart-item-info">
                    <h4 className="sticky-cart-item-name">{item.name}</h4>
                    <p className="sticky-cart-item-price">
                      {formatPrice(item.price)} × {item.quantity}
                    </p>
                  </div>
                  <div className="sticky-cart-item-actions">
                    <div className="sticky-cart-item-quantity">
                      <button
                        type="button"
                        className="quantity-btn-small"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        aria-label="Decrease quantity"
                      >
                        −
                      </button>
                      <span className="quantity-value-small">{item.quantity}</span>
                      <button
                        type="button"
                        className="quantity-btn-small"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      className="sticky-cart-item-remove"
                      onClick={() => removeFromCart(item.id)}
                      aria-label="Remove item"
                    >
                      <svg
                        width="16"
                        height="16"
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
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="sticky-cart-actions">
          <button
            type="button"
            className="sticky-cart-view-btn"
            onClick={handleViewCart}
          >
            View Cart
          </button>
          <button
            type="button"
            className="sticky-cart-checkout-btn"
            onClick={handleCheckout}
          >
            Checkout
          </button>
        </div>
      </div>
    </div>
  );
};

