"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/context/LanguageContext";
import { formatPrice, normalizeImageUrl } from "@/lib/utils";
import api from "@/lib/api";
import { useToast } from "@/context/ToastContext";
import "./Checkout.css";

interface CheckoutFormData {
  name: string;
  email: string;
  phone: string;
  address: string;
  notes: string;
}

interface FormErrors {
  name?: string;
  phone?: string;
  address?: string;
}

export const CheckoutForm: React.FC = () => {
  const { cartItems, getTotalPrice, clearCart } = useCart();
  const { t } = useLanguage();
  const router = useRouter();
  const [formData, setFormData] = useState<CheckoutFormData>({
    name: "",
    email: "",
    phone: "",
    address: "",
    notes: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [orderPlaced, setOrderPlaced] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const { showError, showSuccess } = useToast();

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
      showError("Your cart is empty. Please add items before checkout.");
      setTimeout(() => router.push("/"), 2000);
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      // Format order data for API
      const orderData = {
        customer_name: formData.name,
        customer_email: formData.email || null,
        customer_phone: formData.phone,
        customer_address: formData.address,
        notes: formData.notes || null,
        payment_method: "Cash on Delivery",
        items: cartItems.map((item) => ({
          product_id: item.id,
          quantity: item.quantity,
        })),
      };

      const response = await api.createOrder(orderData);

      if (response.success) {
        showSuccess("Order placed successfully! We'll contact you soon.");
        setOrderPlaced(true);
        clearCart();
        setFormData({
          name: "",
          email: "",
          phone: "",
          address: "",
          notes: "",
        });

        setTimeout(() => {
          router.push("/");
        }, 3000);
      } else {
        const errorMsg = response.message || "Failed to place order. Please try again.";
        setSubmitError(errorMsg);
        showError(errorMsg);
      }
    } catch (error: any) {
      console.error("Error placing order:", error);
      const errorMsg = error.message || "Failed to place order. Please try again.";
      setSubmitError(errorMsg);
      showError(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (orderPlaced) {
    return (
      <section className="checkout">
        <div className="checkout-container">
          <div className="order-success">
            <div className="success-icon">✓</div>
            <h2>{t.checkout.orderPlaced}</h2>
            <p>We'll contact you soon to confirm your order!</p>
            <p>Redirecting to home page...</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="checkout">
      <div className="checkout-header">
        <button
          onClick={() => router.push("/")}
          className="back-button"
          aria-label="Back to home"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          Back
        </button>
        <h1 className="checkout-logo">Loon Coffee Shop</h1>
      </div>
      <div className="checkout-container-full">
        <div className="checkout-layout">
          <div className="checkout-form-section">
            <h2 className="section-title">{t.checkout.title}</h2>
            {submitError && (
              <div className="error-message general-error" role="alert">
                {submitError}
              </div>
            )}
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
                <label htmlFor="email">
                  Email (Optional)
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                />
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

          <div className="order-summary-section">
            <h3 className="order-summary-title">Order Summary</h3>
            <div className="order-items">
              {cartItems.map((item) => (
                <div key={item.id} className="order-item">
                  <div
                    className="order-item-image"
                    style={{
                      backgroundImage: `url(${normalizeImageUrl(item.image) || "/images/placeholder.jpg"})`,
                    }}
                  ></div>
                  <div className="order-item-details">
                    <h4 className="order-item-name">{item.name}</h4>
                    <p className="order-item-quantity">
                      Quantity: {item.quantity} × {formatPrice(item.price)}
                    </p>
                  </div>
                  <div className="order-item-total">
                    {formatPrice(item.price * item.quantity)}
                  </div>
                </div>
              ))}
            </div>
            <div className="order-summary-footer">
              <div className="order-total-row">
                <span className="total-label">{t.cart.total}:</span>
                <span className="total-value">{formatPrice(getTotalPrice())}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

