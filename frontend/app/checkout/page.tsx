"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Footer } from "@/components/sections/Footer/Footer";
import { CheckoutForm } from "@/components/sections/Checkout/CheckoutForm";
import { useCart } from "@/context/CartContext";

export default function CheckoutPage(): React.ReactElement | null {
  const { cartItems } = useCart();
  const router = useRouter();

  useEffect(() => {
    if (cartItems.length === 0) {
      router.push("/");
    }
  }, [cartItems.length, router]);

  if (cartItems.length === 0) {
    return null;
  }

  return (
    <>
      <main>
        <CheckoutForm />
      </main>
      <Footer />
    </>
  );
}

