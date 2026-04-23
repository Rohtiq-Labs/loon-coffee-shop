"use client";

import React, { useEffect, useState, useMemo } from "react";
import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/context/LanguageContext";
import { formatPrice, getApiBaseUrl, normalizeImageUrl } from "@/lib/utils";
import api from "@/lib/api";
import { ProductModal } from "@/components/sections/ProductModal/ProductModal";
import "./ProductListing.css";

interface Product {
  id: number;
  name: string;
  category_name: string;
  description: string;
  price: number;
  image: string;
  discount_percentage?: number | null;
  discounted_price?: number | null;
  is_discount_active?: boolean;
}

export const ProductListing: React.FC = () => {
  const { addToCart } = useCart();
  const { t } = useLanguage();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const response = await api.getProducts();
        if (response.success && response.data && Array.isArray(response.data)) {
          // Map image URLs to include full backend URL
          const productsWithImages = response.data.map((product: Product) => {
            let imageUrl = product.image || "";
            
            // Normalize the URL
            imageUrl = normalizeImageUrl(imageUrl);
            
            // If it's already a full URL, use it as-is
            if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://")) {
              return { ...product, image: imageUrl };
            }
            
            // If it starts with /uploads, prepend the API base URL
            if (imageUrl.startsWith("/uploads")) {
              const baseUrl = getApiBaseUrl();
              return { ...product, image: `${baseUrl}${imageUrl}` };
            }
            
            return { ...product, image: imageUrl };
          });
          setProducts(productsWithImages);
        }
        setError(null);
      } catch (err) {
        console.error("Error fetching products:", err);
        setError("Failed to load products. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const groupedProducts = useMemo(() => {
    const groups: Record<string, Product[]> = {};

    products.forEach((product) => {
      const category = product.category_name;
      if (!groups[category]) {
        groups[category] = [];
      }
      groups[category].push(product);
    });

    return groups;
  }, [products]);

  const handleProductClick = (product: Product): void => {
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  const handleCloseModal = (): void => {
    setIsModalOpen(false);
    setSelectedProduct(null);
  };

  const handleAddToCartClick = (e: React.MouseEvent<HTMLButtonElement>, product: Product): void => {
    e.stopPropagation();
    
    addToCart(
      {
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
      },
      1
    );
  };

  const categoryMap: Record<string, string> = {
    Matcha: "matcha",
    Frappe: "frappe",
    "Classic Coffee": "classic",
    Breakfast: "breakfast",
  };

  if (loading) {
    return (
      <section id="menu" className="product-listing">
        <div className="product-listing-container">
          <h2 className="section-title">Our Menu</h2>
          <div className="loading-state">Loading products...</div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section id="menu" className="product-listing">
        <div className="product-listing-container">
          <h2 className="section-title">Our Menu</h2>
          <div className="error-state">{error}</div>
        </div>
      </section>
    );
  }

  if (products.length === 0) {
    return (
      <section id="menu" className="product-listing">
        <div className="product-listing-container">
          <h2 className="section-title">Our Menu</h2>
          <div className="empty-state">No products available at the moment.</div>
        </div>
      </section>
    );
  }

  return (
    <section id="menu" className="product-listing">
      <div className="product-listing-container">
        <h2 className="section-title">Our Menu</h2>

        {Object.entries(groupedProducts).map(([category, items]) => {
          if (items.length === 0) return null;

          const categoryId = categoryMap[category] || category.toLowerCase().replace(/\s+/g, "-");

          return (
            <div
              key={category}
              id={`category-${categoryId}`}
              className="product-category"
            >
              <h3 className="category-title">{category}</h3>
              <div className="products-grid">
                {items.map((product) => (
                  <div
                    key={product.id}
                    className="product-card"
                    onClick={() => handleProductClick(product)}
                  >
                    <div
                      className="product-image"
                      style={{
                        backgroundImage: `url(${normalizeImageUrl(product.image)})`,
                      }}
                    ></div>
                    <div className="product-info">
                      {product.is_discount_active && (
                        <span className="product-sale-badge">Sale</span>
                      )}
                      <h4 className="product-name">{product.name}</h4>
                      <p className="product-description">{product.description || "Delicious coffee product"}</p>
                      <div className="product-footer">
                        <div className="product-price-container">
                          {product.is_discount_active && product.discounted_price ? (
                            <>
                              <span className="product-price original-price">
                                {formatPrice(parseFloat(product.price.toString()))}
                              </span>
                              <span className="product-price discounted-price">
                                {formatPrice(parseFloat(product.discounted_price.toString()))}
                              </span>
                              {product.discount_percentage && (
                                <span className="product-discount-badge">
                                  -{product.discount_percentage}%
                                </span>
                              )}
                            </>
                          ) : (
                            <span className="product-price">
                              {formatPrice(parseFloat(product.price.toString()))}
                            </span>
                          )}
                        </div>
                        <button
                          onClick={(e) => handleAddToCartClick(e, product)}
                          className="add-to-cart-btn"
                          aria-label={`Add ${product.name} to cart`}
                        >
                          <svg
                            width="20"
                            height="20"
                            viewBox="0 0 20 20"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                          >
                            <path d="M10 4v12M4 10h12" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <ProductModal
        product={selectedProduct}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />
    </section>
  );
};
