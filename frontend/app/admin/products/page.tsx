"use client";

import React, { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/admin/DashboardLayout/DashboardLayout";
import { ProductCustomizationsModal } from "@/components/admin/ProductCustomizationsModal/ProductCustomizationsModal";
import api from "@/lib/api";
import { formatPrice, getApiBaseUrl, normalizeImageUrl } from "@/lib/utils";
import { useToast } from "@/context/ToastContext";
import "./products.css";

interface Product {
  id: number;
  name: string;
  category_id: number;
  category_name: string;
  description: string;
  price: number;
  image: string;
  stock: number;
  discount_percentage?: number | null;
  discount_start_date?: string | null;
  discount_end_date?: string | null;
  discounted_price?: number | null;
  is_discount_active?: boolean;
}

interface Category {
  id: number;
  name: string;
}

export default function ProductsPage(): React.ReactElement {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    category_id: "",
    description: "",
    price: "",
    image: "",
    stock: "100",
    discount_percentage: "",
    discount_start_date: "",
    discount_end_date: "",
  });
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const { showSuccess, showError, showConfirm } = useToast();
  const [imageUploadMode, setImageUploadMode] = useState<"url" | "file">("url");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState<boolean>(false);
  const [customizationsModalOpen, setCustomizationsModalOpen] = useState<boolean>(false);
  const [selectedProductForCustomizations, setSelectedProductForCustomizations] = useState<{
    id: number;
    name: string;
  } | null>(null);

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await api.getProducts();
      if (response.success && response.data && Array.isArray(response.data)) {
        // Map image URLs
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
    } catch (err) {
      console.error("Error fetching products:", err);
      setError("Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await api.getCategories();
      if (response.success && response.data && Array.isArray(response.data)) {
        setCategories(response.data);
      }
    } catch (err) {
      console.error("Error fetching categories:", err);
    }
  };

  const filteredProducts = products.filter(
    (product) =>
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.category_name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddProduct = (): void => {
    setEditingProduct(null);
    setFormData({
      name: "",
      category_id: "",
      description: "",
      price: "",
      image: "",
      stock: "100",
      discount_percentage: "",
      discount_start_date: "",
      discount_end_date: "",
    });
    setError(null);
    setImageUploadMode("url");
    setSelectedFile(null);
    setImagePreview(null);
    setIsModalOpen(true);
  };

  const handleEditProduct = (product: Product): void => {
    setEditingProduct(product);
    
    // Format dates for input fields (YYYY-MM-DDTHH:mm)
    const formatDateForInput = (dateString: string | null | undefined): string => {
      if (!dateString) return "";
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return "";
      return date.toISOString().slice(0, 16);
    };

    setFormData({
      name: product.name,
      category_id: product.category_id.toString(),
      description: product.description || "",
      price: product.price.toString(),
      image: product.image || "",
      stock: product.stock?.toString() || "100",
      discount_percentage: product.discount_percentage?.toString() || "",
      discount_start_date: formatDateForInput(product.discount_start_date),
      discount_end_date: formatDateForInput(product.discount_end_date),
    });
    setError(null);
    setImageUploadMode("url");
    setSelectedFile(null);
    setImagePreview(product.image || null);
    setIsModalOpen(true);
  };

  const handleDeleteProduct = async (id: number): Promise<void> => {
    const product = products.find((p) => p.id === id);
    showConfirm(
      `Are you sure you want to delete "${product?.name}"? This action cannot be undone.`,
      async () => {
        try {
          const response = await api.deleteProduct(id);
          if (response.success) {
            showSuccess("Product deleted successfully");
            await fetchProducts();
          } else {
            showError(response.message || "Failed to delete product");
          }
        } catch (err: any) {
          console.error("Error deleting product:", err);
          showError(err.message || "Failed to delete product");
        }
      }
    );
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith("image/")) {
        showError("Please select an image file");
        return;
      }
      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        showError("Image size must be less than 5MB");
        return;
      }
      setSelectedFile(file);
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setError(null);

    try {
      let imageUrl = formData.image || null;

      // If file upload mode, upload the file first
      if (imageUploadMode === "file" && selectedFile) {
        setUploadingImage(true);
        try {
          imageUrl = await api.uploadImage(selectedFile);
          showSuccess("Image uploaded successfully");
        } catch (uploadError: any) {
          showError(uploadError.message || "Failed to upload image");
          setUploadingImage(false);
          return;
        }
        setUploadingImage(false);
      }

      const productData = {
        name: formData.name,
        category_id: parseInt(formData.category_id),
        description: formData.description,
        price: parseFloat(formData.price),
        image: imageUrl,
        stock: parseInt(formData.stock) || 100,
        discount_percentage: formData.discount_percentage ? parseFloat(formData.discount_percentage) : null,
        discount_start_date: formData.discount_start_date || null,
        discount_end_date: formData.discount_end_date || null,
      };

      if (editingProduct) {
        const response = await api.updateProduct(editingProduct.id, productData);
        if (response.success) {
          showSuccess("Product updated successfully");
          await fetchProducts();
          setIsModalOpen(false);
          setError(null);
        } else {
          const errorMsg = response.message || "Failed to update product";
          setError(errorMsg);
          showError(errorMsg);
        }
      } else {
        const response = await api.createProduct(productData);
        if (response.success) {
          showSuccess("Product created successfully");
          await fetchProducts();
          setIsModalOpen(false);
          setError(null);
        } else {
          const errorMsg = response.message || "Failed to create product";
          setError(errorMsg);
          showError(errorMsg);
        }
      }
    } catch (err: any) {
      console.error("Error saving product:", err);
      const errorMsg = err.message || "Failed to save product";
      setError(errorMsg);
      showError(errorMsg);
    }
  };

  if (loading && products.length === 0) {
    return (
      <DashboardLayout>
        <div className="products-page">
          <div className="loading-state">Loading products...</div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="products-page">
        <div className="page-header">
          <h1 className="page-title">Products Management</h1>
          <button onClick={handleAddProduct} className="btn btn-primary">
            + Add Product
          </button>
        </div>

        <div className="products-filters">
          <input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
        </div>

        {error && !isModalOpen && (
          <div className="error-message">{error}</div>
        )}

        <div className="table-container">
          <table className="products-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Description</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product) => (
                <tr key={product.id}>
                  <td>
                    <div
                      className="product-image-cell"
                      style={{
                        backgroundImage: `url(${normalizeImageUrl(product.image) || "https://via.placeholder.com/60"})`,
                      }}
                    ></div>
                  </td>
                  <td className="product-name">{product.name}</td>
                  <td>
                    <span className="category-badge">{product.category_name}</span>
                  </td>
                  <td className="product-price">{formatPrice(parseFloat(product.price.toString()))}</td>
                  <td className="product-stock">{product.stock || 0}</td>
                  <td className="product-description">{product.description}</td>
                  <td>
                    <div className="action-buttons">
                      <button
                        onClick={() => {
                          setSelectedProductForCustomizations({
                            id: product.id,
                            name: product.name,
                          });
                          setCustomizationsModalOpen(true);
                        }}
                        className="btn-action btn-customizations"
                        aria-label="Manage customizations"
                      >
                        Customizations
                      </button>
                      <button
                        onClick={() => handleEditProduct(product)}
                        className="btn-action btn-edit"
                        aria-label="Edit product"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteProduct(product.id)}
                        className="btn-action btn-delete"
                        aria-label="Delete product"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredProducts.length === 0 && (
            <div className="empty-state">No products found</div>
          )}
        </div>

        {isModalOpen && (
          <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>{editingProduct ? "Edit Product" : "Add New Product"}</h2>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="modal-close"
                  aria-label="Close modal"
                >
                  ×
                </button>
              </div>
              {error && (
                <div className="error-message general-error">{error}</div>
              )}
              <form onSubmit={handleSubmit} className="product-form">
                <div className="form-group">
                  <label htmlFor="name">
                    Product Name <span className="required">*</span>
                  </label>
                  <input
                    type="text"
                    id="name"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="category_id">
                    Category <span className="required">*</span>
                  </label>
                  <select
                    id="category_id"
                    value={formData.category_id}
                    onChange={(e) =>
                      setFormData({ ...formData, category_id: e.target.value })
                    }
                    required
                  >
                    <option value="">Select Category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="price">
                    Price <span className="required">*</span>
                  </label>
                  <input
                    type="number"
                    id="price"
                    value={formData.price}
                    onChange={(e) =>
                      setFormData({ ...formData, price: e.target.value })
                    }
                    min="0"
                    step="0.01"
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="stock">Stock</label>
                  <input
                    type="number"
                    id="stock"
                    value={formData.stock}
                    onChange={(e) =>
                      setFormData({ ...formData, stock: e.target.value })
                    }
                    min="0"
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="discount_percentage">
                    Discount Percentage (%)
                  </label>
                  <input
                    type="number"
                    id="discount_percentage"
                    value={formData.discount_percentage}
                    onChange={(e) =>
                      setFormData({ ...formData, discount_percentage: e.target.value })
                    }
                    min="0"
                    max="100"
                    step="0.01"
                    placeholder="e.g., 20 for 20% off"
                  />
                  <small className="form-hint">
                    Enter a percentage (0-100) to apply a discount
                  </small>
                </div>
                <div className="form-group">
                  <label htmlFor="discount_start_date">
                    Discount Start Date
                  </label>
                  <input
                    type="datetime-local"
                    id="discount_start_date"
                    value={formData.discount_start_date}
                    onChange={(e) =>
                      setFormData({ ...formData, discount_start_date: e.target.value })
                    }
                  />
                  <small className="form-hint">
                    Optional: When the discount should start
                  </small>
                </div>
                <div className="form-group">
                  <label htmlFor="discount_end_date">
                    Discount End Date
                  </label>
                  <input
                    type="datetime-local"
                    id="discount_end_date"
                    value={formData.discount_end_date}
                    onChange={(e) =>
                      setFormData({ ...formData, discount_end_date: e.target.value })
                    }
                  />
                  <small className="form-hint">
                    Optional: When the discount should end
                  </small>
                </div>
                <div className="form-group">
                  <label htmlFor="description">
                    Description <span className="required">*</span>
                  </label>
                  <textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    rows={3}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>
                    Product Image
                  </label>
                  <div className="image-upload-tabs">
                    <button
                      type="button"
                      className={`upload-tab ${imageUploadMode === "url" ? "active" : ""}`}
                      onClick={() => {
                        setImageUploadMode("url");
                        setSelectedFile(null);
                        if (!formData.image) setImagePreview(null);
                      }}
                    >
                      Image URL
                    </button>
                    <button
                      type="button"
                      className={`upload-tab ${imageUploadMode === "file" ? "active" : ""}`}
                      onClick={() => {
                        setImageUploadMode("file");
                        setFormData({ ...formData, image: "" });
                      }}
                    >
                      Upload from Device
                    </button>
                  </div>

                  {imageUploadMode === "url" ? (
                    <div>
                      <input
                        type="url"
                        id="image"
                        value={formData.image}
                        onChange={(e) => {
                          setFormData({ ...formData, image: e.target.value });
                          setImagePreview(e.target.value || null);
                        }}
                        placeholder="https://example.com/image.jpg"
                      />
                      {imagePreview && (
                        <div className="image-preview-container">
                          <img
                            src={imagePreview}
                            alt="Preview"
                            className="image-preview"
                            onError={() => setImagePreview(null)}
                          />
                        </div>
                      )}
                    </div>
                  ) : (
                    <div>
                      <div className="file-upload-wrapper">
                        <input
                          type="file"
                          id="image-file"
                          accept="image/*"
                          onChange={handleFileChange}
                          className="file-input"
                        />
                        <label htmlFor="image-file" className="file-upload-label">
                          <svg
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                            <polyline points="17 8 12 3 7 8" />
                            <line x1="12" y1="3" x2="12" y2="15" />
                          </svg>
                          {selectedFile ? selectedFile.name : "Choose Image File"}
                        </label>
                      </div>
                      {imagePreview && (
                        <div className="image-preview-container">
                          <img
                            src={imagePreview}
                            alt="Preview"
                            className="image-preview"
                          />
                        </div>
                      )}
                      <p className="file-upload-hint">
                        Supported formats: JPG, PNG, GIF. Max size: 5MB
                      </p>
                    </div>
                  )}
                </div>
                <div className="form-actions">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="btn btn-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={uploadingImage}
                  >
                    {uploadingImage
                      ? "Uploading..."
                      : editingProduct
                      ? "Update"
                      : "Add"}{" "}
                    Product
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      {selectedProductForCustomizations && (
        <ProductCustomizationsModal
          productId={selectedProductForCustomizations.id}
          productName={selectedProductForCustomizations.name}
          isOpen={customizationsModalOpen}
          onClose={() => {
            setCustomizationsModalOpen(false);
            setSelectedProductForCustomizations(null);
          }}
          onSave={() => {
            fetchProducts();
          }}
        />
      )}
    </DashboardLayout>
  );
}
