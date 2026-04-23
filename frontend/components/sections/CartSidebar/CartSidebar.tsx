"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/context/LanguageContext";
import { formatPrice, normalizeImageUrl } from "@/lib/utils";
import "./CartSidebar.css";

export const CartSidebar: React.FC = () => {
  const {
    cartItems,
    isCartOpen,
    closeCart,
    removeFromCart,
    updateQuantity,
    getTotalPrice,
  } = useCart();
  const { t } = useLanguage();
  const router = useRouter();

  if (!isCartOpen) return null;

  return (
    <>
      <div className="cart-overlay" onClick={closeCart} aria-hidden="true"></div>
      <aside className="cart-sidebar" role="dialog" aria-labelledby="cart-title">
        <div className="cart-header">
          <h2 id="cart-title">{t.cart.title}</h2>
          <button
            onClick={closeCart}
            className="cart-close"
            aria-label={t.cart.close}
          >
            ×
          </button>
        </div>

        <div className="cart-content">
          {cartItems.length === 0 ? (
            <p className="cart-empty">{t.cart.empty}</p>
          ) : (
            <>
              <div className="cart-items">
                {cartItems.map((item) => (
                  <div key={item.id} className="cart-item">
                    <div
                      className="cart-item-image"
                      style={{
                        backgroundImage: `url(${normalizeImageUrl(item.image) || "/images/placeholder.jpg"})`,
                      }}
                    ></div>
                    <div className="cart-item-details">
                      <h4 className="cart-item-name">{item.name}</h4>
                      <p className="cart-item-price">{formatPrice(item.price)}</p>
                      <div className="cart-item-actions">
                        <div className="quantity-controls">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="quantity-btn"
                            aria-label="Decrease quantity"
                          >
                            −
                          </button>
                          <span className="quantity-value">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="quantity-btn"
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="remove-btn"
                          aria-label={t.cart.remove}
                        >
                          {t.cart.remove}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="cart-footer">
                <div className="cart-total">
                  <span className="total-label">{t.cart.total}:</span>
                  <span className="total-value">{formatPrice(getTotalPrice())}</span>
                </div>
                <button
                  onClick={() => {
                    closeCart();
                    router.push("/checkout");
                  }}
                  className="checkout-btn"
                  aria-label={t.cart.checkout}
                >
                  {t.cart.checkout}
                </button>
              </div>
            </>
          )}
        </div>
      </aside>
    </>
  );
};

