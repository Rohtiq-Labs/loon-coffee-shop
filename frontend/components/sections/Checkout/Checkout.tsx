"use client";

import React, { useState } from "react";
import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/context/LanguageContext";
import "./Checkout.css";

interface CheckoutFormData {
  name: string;
  phone: string;
  address: string;
  notes: string;
}

interface FormErrors {
  name?: string;
  phone?: string;
  address?: string;
}

export const Checkout: React.FC = () => {
  const { cartItems, getTotalPrice, clearCart } = useCart();
  const { t } = useLanguage();
  const [formData, setFormData] = useState<CheckoutFormData>({
    name: "",
    phone: "",
    address: "",
    notes: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [orderPlaced, setOrderPlaced] = useState<boolean>(false);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = t.checkout.nameRequired;
    }

    if (!formData.phone.trim()) {
      newErrors.phone = t.checkout.phoneRequired;
    } else if (!/^[0-9+\-\s()]+$/.test(formData.phone)) {
      newErrors.phone = "Please enter a valid phone number";
    }

    if (!formData.address.trim()) {
      newErrors.address = t.checkout.addressRequired;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ): void => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    if (cartItems.length === 0) {
      alert("Your cart is empty. Please add items before checkout.");
      return;
    }

    setIsSubmitting(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));

      console.log("Order placed:", {
        ...formData,
        items: cartItems,
        total: getTotalPrice(),
      });

      setOrderPlaced(true);
      clearCart();
      setFormData({
        name: "",
        phone: "",
        address: "",
        notes: "",
      });

      setTimeout(() => {
        setOrderPlaced(false);
      }, 5000);
    } catch (error) {
      console.error("Error placing order:", error);
      alert("Failed to place order. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (orderPlaced) {
    return (
      <section id="checkout" className="checkout">
        <div className="checkout-container">
          <div className="order-success">
            <div className="success-icon">✓</div>
            <h2>{t.checkout.orderPlaced}</h2>
            <p>We'll contact you soon to confirm your order!</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="checkout" className="checkout">
      <div className="checkout-container">
        <h2 className="section-title">{t.checkout.title}</h2>
        <form onSubmit={handleSubmit} className="checkout-form">
          <div className="form-group">
            <label htmlFor="name">
              {t.checkout.name} <span className="required">*</span>
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              className={errors.name ? "error" : ""}
              aria-required="true"
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? "name-error" : undefined}
            />
            {errors.name && (
              <span id="name-error" className="error-message" role="alert">
                {errors.name}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="phone">
              {t.checkout.phone} <span className="required">*</span>
            </label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
              className={errors.phone ? "error" : ""}
              aria-required="true"
              aria-invalid={!!errors.phone}
              aria-describedby={errors.phone ? "phone-error" : undefined}
            />
            {errors.phone && (
              <span id="phone-error" className="error-message" role="alert">
                {errors.phone}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="address">
              {t.checkout.address} <span className="required">*</span>
            </label>
            <textarea
              id="address"
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              rows={3}
              className={errors.address ? "error" : ""}
              aria-required="true"
              aria-invalid={!!errors.address}
              aria-describedby={errors.address ? "address-error" : undefined}
            />
            {errors.address && (
              <span id="address-error" className="error-message" role="alert">
                {errors.address}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="notes">{t.checkout.notes}</label>
            <textarea
              id="notes"
              name="notes"
              value={formData.notes}
              onChange={handleInputChange}
              rows={3}
              aria-describedby="notes-help"
            />
            <small id="notes-help" className="help-text">
              Optional: Special instructions for your order
            </small>
          </div>

          <div className="form-group">
            <label>{t.checkout.paymentMethod}</label>
            <div className="payment-method">
              <input
                type="radio"
                id="cod"
                name="payment"
                value="cod"
                defaultChecked
                readOnly
              />
              <label htmlFor="cod" className="radio-label">
                {t.checkout.cashOnDelivery}
              </label>
            </div>
          </div>

          <button
            type="submit"
            className="submit-btn"
            disabled={isSubmitting || cartItems.length === 0}
            aria-label={t.checkout.confirmOrder}
          >
            {isSubmitting ? "Processing..." : t.checkout.confirmOrder}
          </button>
        </form>
      </div>
    </section>
  );
};

