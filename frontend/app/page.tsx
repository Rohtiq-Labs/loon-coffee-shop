"use client";

import React from "react";
import { Hero } from "@/components/sections/Hero/Hero";
import { Categories } from "@/components/sections/Categories/Categories";
import { ProductListing } from "@/components/sections/ProductListing/ProductListing";
import { CartSidebar } from "@/components/sections/CartSidebar/CartSidebar";
import { StickyAddToCart } from "@/components/sections/StickyAddToCart/StickyAddToCart";
import { Footer } from "@/components/sections/Footer/Footer";

export default function Home(): React.ReactElement {
  return (
    <>
      <main>
        <Hero />
        <Categories />
        <ProductListing />
      </main>
      <Footer />
      <CartSidebar />
      <StickyAddToCart />
    </>
  );
}
