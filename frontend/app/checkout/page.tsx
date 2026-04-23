"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Footer } from "@/components/sections/Footer/Footer";
import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/context/LanguageContext";
import { useToast } from "@/context/ToastContext";
import api from "@/lib/api";
import { formatPrice, normalizeImageUrl } from "@/lib/utils";
import "./checkout.css";

type PaymentMethod = "cod" | "card";

interface CheckoutFormData {
  fullName: string;
  emailAddress: string;
  phoneNumber: string;
  deliveryAddress: string;
  note: string;
}

interface FormErrors {
  fullName?: string;
  emailAddress?: string;
  phoneNumber?: string;
  deliveryAddress?: string;
}

const IconArrowLeft = (): React.ReactElement => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M10 19l-7-7 7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M3 12h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const IconShield = (): React.ReactElement => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M12 3l7 4v6c0 5-3 9-7 10-4-1-7-5-7-10V7l7-4Z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path d="M9.5 12l1.8 1.8L15.5 9.6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const IconClock = (): React.ReactElement => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z" stroke="currentColor" strokeWidth="2" />
    <path d="M12 6v6l4 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const IconCheck = (): React.ReactElement => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M20 6 9 17l-5-5" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const isValidPhone = (value: string): boolean => /^[0-9+\-\s()]+$/.test(value);
const isValidEmail = (value: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

export default function CheckoutPage(): React.ReactElement | null {
  const { cartItems, getTotalPrice, clearCart } = useCart();
  const router = useRouter();
  const { t } = useLanguage();
  const { showError, showSuccess } = useToast();

  const [formData, setFormData] = useState<CheckoutFormData>({
    fullName: "",
    phoneNumber: "",
    emailAddress: "",
    deliveryAddress: "",
    note: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  const [promoCode, setPromoCode] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [orderPlaced, setOrderPlaced] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const nameRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (cartItems.length === 0) {
      router.push("/");
    }
  }, [cartItems.length, router]);

  useEffect(() => {
    if (cartItems.length > 0) {
      nameRef.current?.focus();
    }
  }, [cartItems.length]);

  const deliveryFee = useMemo(() => {
    if (cartItems.length === 0) {
      return 0;
    }
    return 250;
  }, [cartItems.length]);

  const subtotal = useMemo(() => getTotalPrice(), [getTotalPrice]);
  const total = useMemo(() => subtotal + deliveryFee, [deliveryFee, subtotal]);

  const estimatedDeliveryText = useMemo(() => {
    const minMinutes = 35;
    const maxMinutes = 55;
    return `${minMinutes}-${maxMinutes} ${t.checkout.minutes}`;
  }, [t.checkout.minutes]);

  const validate = (next: CheckoutFormData): FormErrors => {
    const nextErrors: FormErrors = {};

    if (!next.fullName.trim()) {
      nextErrors.fullName = t.checkout.nameRequired;
    }

    if (!next.phoneNumber.trim()) {
      nextErrors.phoneNumber = t.checkout.phoneRequired;
    } else if (!isValidPhone(next.phoneNumber)) {
      nextErrors.phoneNumber = t.checkout.phoneInvalid;
    }

    if (next.emailAddress.trim() && !isValidEmail(next.emailAddress.trim())) {
      nextErrors.emailAddress = t.checkout.emailInvalid;
    }

    if (!next.deliveryAddress.trim()) {
      nextErrors.deliveryAddress = t.checkout.addressRequired;
    }

    return nextErrors;
  };

  const setField = <K extends keyof CheckoutFormData>(key: K, value: CheckoutFormData[K]): void => {
    setFormData((prev) => {
      const next = { ...prev, [key]: value };
      const nextErrors = validate(next);
      setErrors(nextErrors);
      return next;
    });
  };

  const handleSubmit = async (): Promise<void> => {
    const nextErrors = validate(formData);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    if (cartItems.length === 0) {
      showError(t.checkout.emptyCart);
      setTimeout(() => router.push("/"), 1200);
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const orderData = {
        customer_name: formData.fullName,
        customer_email: formData.emailAddress.trim() ? formData.emailAddress.trim() : null,
        customer_phone: formData.phoneNumber,
        customer_address: formData.deliveryAddress,
        notes: formData.note.trim() ? formData.note.trim() : null,
        payment_method: paymentMethod === "cod" ? t.checkout.cashOnDelivery : t.checkout.card,
        items: cartItems.map((item) => ({
          product_id: item.id,
          quantity: item.quantity,
        })),
      };

      const response = await api.createOrder(orderData);

      if (response?.success) {
        showSuccess(t.checkout.orderPlaced);
        setOrderPlaced(true);
        clearCart();
        setFormData({
          fullName: "",
          phoneNumber: "",
          emailAddress: "",
          deliveryAddress: "",
          note: "",
        });

        setTimeout(() => {
          router.push("/");
        }, 2500);
      } else {
        const errorMsg = response?.message || t.checkout.failedToPlaceOrder;
        setSubmitError(errorMsg);
        showError(errorMsg);
      }
    } catch (error: unknown) {
      const errorMsg = error instanceof Error ? error.message : t.checkout.failedToPlaceOrder;
      setSubmitError(errorMsg);
      showError(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (cartItems.length === 0) {
    return null;
  }

  if (orderPlaced) {
    return (
      <>
        <main className="checkoutPage">
          <div className="checkoutWrap">
            <section className="panel successState" aria-live="polite">
              <div className="successIcon">
                <IconCheck />
              </div>
              <h1 className="successTitle">{t.checkout.orderPlaced}</h1>
              <p className="muted">{t.checkout.orderPlacedDetail}</p>
              <p className="finePrint">{t.checkout.redirectingHome}</p>
            </section>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <main className="checkoutPage">
        <div className="checkoutWrap">
          <div className="topBar">
            <button type="button" className="backBtn" onClick={() => router.push("/")} aria-label={t.checkout.back}>
              <IconArrowLeft />
              {t.checkout.back}
            </button>
            <div className="brandMark" aria-label="Brand">
              <div className="brandDot" aria-hidden="true" />
              <div className="brandText">{t.checkout.brandName}</div>
            </div>
          </div>

          <div className="layout">
            <section className="panel formPanel" aria-label={t.checkout.title}>
              <div className="depthGlow" aria-hidden="true" />

              <div className="titleRow">
                <div>
                  <h1 className="pageTitle">{t.checkout.title}</h1>
                  <div className="muted">{t.checkout.estimatedDelivery}: {estimatedDeliveryText}</div>
                </div>
                <div className="trustRow">
                  <div className="pill">
                    <IconShield />
                    <span>{t.checkout.secureCheckout}</span>
                  </div>
                  <div className="pill">
                    <IconClock />
                    <span>{estimatedDeliveryText}</span>
                  </div>
                </div>
              </div>

              {submitError && (
                <div className="message messageError" role="alert">
                  {submitError}
                </div>
              )}

              <div className="grid2" role="group" aria-label="Customer information">
                <div className="field">
                  <input
                    ref={nameRef}
                    className={`input ${errors.fullName ? "error" : formData.fullName.trim() ? "success" : ""}`}
                    id="fullName"
                    name="fullName"
                    type="text"
                    placeholder=" "
                    value={formData.fullName}
                    onChange={(e) => setField("fullName", e.target.value)}
                    aria-invalid={!!errors.fullName}
                    aria-describedby={errors.fullName ? "fullName-error" : undefined}
                    autoComplete="name"
                  />
                  <label className="label" htmlFor="fullName">{t.checkout.name}</label>
                  {errors.fullName && (
                    <div id="fullName-error" className="message messageError" role="alert">
                      {errors.fullName}
                    </div>
                  )}
                </div>

                <div className="field">
                  <input
                    className={`input ${errors.phoneNumber ? "error" : formData.phoneNumber.trim() ? "success" : ""}`}
                    id="phoneNumber"
                    name="phoneNumber"
                    type="tel"
                    placeholder=" "
                    value={formData.phoneNumber}
                    onChange={(e) => setField("phoneNumber", e.target.value)}
                    aria-invalid={!!errors.phoneNumber}
                    aria-describedby={errors.phoneNumber ? "phoneNumber-error" : undefined}
                    autoComplete="tel"
                    inputMode="tel"
                  />
                  <label className="label" htmlFor="phoneNumber">{t.checkout.phone}</label>
                  {errors.phoneNumber && (
                    <div id="phoneNumber-error" className="message messageError" role="alert">
                      {errors.phoneNumber}
                    </div>
                  )}
                </div>
              </div>

              <div className="grid1">
                <div className="field">
                  <input
                    className={`input ${errors.emailAddress ? "error" : formData.emailAddress.trim() ? "success" : ""}`}
                    id="emailAddress"
                    name="emailAddress"
                    type="email"
                    placeholder=" "
                    value={formData.emailAddress}
                    onChange={(e) => setField("emailAddress", e.target.value)}
                    aria-invalid={!!errors.emailAddress}
                    aria-describedby={errors.emailAddress ? "emailAddress-error" : undefined}
                    autoComplete="email"
                  />
                  <label className="label" htmlFor="emailAddress">{t.checkout.email}</label>
                  {errors.emailAddress && (
                    <div id="emailAddress-error" className="message messageError" role="alert">
                      {errors.emailAddress}
                    </div>
                  )}
                </div>

                <div className="field">
                  <textarea
                    className={`textarea ${errors.deliveryAddress ? "error" : formData.deliveryAddress.trim() ? "success" : ""}`}
                    id="deliveryAddress"
                    name="deliveryAddress"
                    placeholder=" "
                    value={formData.deliveryAddress}
                    onChange={(e) => setField("deliveryAddress", e.target.value)}
                    aria-invalid={!!errors.deliveryAddress}
                    aria-describedby={errors.deliveryAddress ? "deliveryAddress-error" : undefined}
                    autoComplete="street-address"
                  />
                  <label className="label" htmlFor="deliveryAddress">{t.checkout.deliveryAddress}</label>
                  {errors.deliveryAddress && (
                    <div id="deliveryAddress-error" className="message messageError" role="alert">
                      {errors.deliveryAddress}
                    </div>
                  )}
                </div>

                <div className="field">
                  <textarea
                    className="textarea"
                    id="note"
                    name="note"
                    placeholder=" "
                    value={formData.note}
                    onChange={(e) => setField("note", e.target.value)}
                    aria-label={t.checkout.notes}
                  />
                  <label className="label" htmlFor="note">{t.checkout.notes}</label>
                </div>
              </div>

              <div className="divider" aria-hidden="true" />

              <div className="grid1" role="group" aria-label={t.checkout.paymentMethod}>
                <div className="muted">{t.checkout.paymentMethod}</div>
                <div className="paymentRow" role="radiogroup" aria-label={t.checkout.paymentMethod}>
                  <div
                    className="paymentCard"
                    role="radio"
                    aria-checked={paymentMethod === "cod"}
                    tabIndex={0}
                    onClick={() => setPaymentMethod("cod")}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setPaymentMethod("cod");
                      }
                    }}
                  >
                    <div className="paymentLeft">
                      <span className="radioDot" aria-hidden="true" />
                      <div>
                        <div className="paymentTitle">{t.checkout.cashOnDelivery}</div>
                        <div className="paymentNote">{t.checkout.paymentCodNote}</div>
                      </div>
                    </div>
                  </div>

                  <div
                    className="paymentCard"
                    role="radio"
                    aria-checked={paymentMethod === "card"}
                    tabIndex={0}
                    onClick={() => setPaymentMethod("card")}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setPaymentMethod("card");
                      }
                    }}
                  >
                    <div className="paymentLeft">
                      <span className="radioDot" aria-hidden="true" />
                      <div>
                        <div className="paymentTitle">{t.checkout.card}</div>
                        <div className="paymentNote">{t.checkout.paymentCardNote}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="ctaDesktop">
                <button
                  type="button"
                  className="primaryBtn"
                  onClick={handleSubmit}
                  disabled={isSubmitting || cartItems.length === 0}
                  aria-label={t.checkout.placeOrder}
                >
                  {isSubmitting ? <span className="spinner" aria-hidden="true" /> : null}
                  {isSubmitting ? t.checkout.processing : t.checkout.placeOrder}
                </button>
              </div>
            </section>

            <aside className="panel summaryPanel" aria-label={t.checkout.orderSummary}>
              <div className="summaryTitleRow">
                <h2 className="summaryTitle">{t.checkout.orderSummary}</h2>
                <div className="muted">{cartItems.length} {t.checkout.items}</div>
              </div>

              <div className="promoRow" role="group" aria-label={t.checkout.promoCode}>
                <div className="field">
                  <input
                    className="input"
                    id="promoCode"
                    name="promoCode"
                    type="text"
                    placeholder=" "
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    aria-label={t.checkout.promoCode}
                    autoComplete="off"
                  />
                  <label className="label" htmlFor="promoCode">{t.checkout.promoCode}</label>
                </div>
                <button type="button" className="secondaryBtn" onClick={() => undefined} aria-label={t.checkout.apply}>
                  {t.checkout.apply}
                </button>
              </div>

              <div className="items" aria-label="Ordered items">
                {cartItems.map((item) => (
                  <div key={`${item.id}-${item.name}`} className="itemRow">
                    <div
                      className="thumb"
                      style={{ backgroundImage: `url(${normalizeImageUrl(item.image)})` }}
                      aria-label={item.name}
                    />
                    <div>
                      <p className="itemName">{item.name}</p>
                      <p className="itemMeta">
                        {t.checkout.qty}: {item.quantity} × {formatPrice(item.price)}
                      </p>
                    </div>
                    <div className="price">{formatPrice(item.price * item.quantity)}</div>
                  </div>
                ))}
              </div>

              <div className="totals" aria-label="Totals">
                <div className="totalRow">
                  <span>{t.checkout.subtotal}</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="totalRow">
                  <span>{t.checkout.deliveryFee}</span>
                  <span>{formatPrice(deliveryFee)}</span>
                </div>
                <div className="totalRow grandRow">
                  <span>{t.checkout.total}</span>
                  <span className="grandValue">{formatPrice(total)}</span>
                </div>
              </div>

              <div className="message">
                <strong>{t.checkout.secureCheckout}</strong> · {t.checkout.secureCheckoutNote}
              </div>
            </aside>
          </div>
        </div>

        <div className="mobileCtaBar" aria-label={t.checkout.placeOrder}>
          <button
            type="button"
            className="primaryBtn"
            onClick={handleSubmit}
            disabled={isSubmitting || cartItems.length === 0}
          >
            {isSubmitting ? <span className="spinner" aria-hidden="true" /> : null}
            {isSubmitting ? t.checkout.processing : t.checkout.placeOrder}
          </button>
        </div>
      </main>
      <Footer />
    </>
  );
}

