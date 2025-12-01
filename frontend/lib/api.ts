const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: any;
  count?: number;
}

class ApiClient {
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const token = typeof window !== "undefined" ? localStorage.getItem("admin_token") : null;

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(options.headers as Record<string, string>),
    };

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, {
        ...options,
        headers,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "API request failed");
      }

      // Normalize response structure - backend returns {success, data} or {success, ...fields}
      if (data.success && !data.data && (data.token || data.admin || Array.isArray(data) === false)) {
        // If response has top-level fields, wrap them in data
        return {
          success: data.success,
          data: data,
          ...(data.count !== undefined && { count: data.count }),
        };
      }

      return data;
    } catch (error) {
      console.error("API Error:", error);
      throw error;
    }
  }

  // Auth
  async login(email: string, password: string) {
    const response = await fetch(`${this.baseURL}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Login failed");
    }

    if (data.token) {
      if (typeof window !== "undefined") {
        localStorage.setItem("admin_token", data.token);
      }
    }

    return {
      success: true,
      data: {
        token: data.token,
        admin: data.admin,
      },
    };
  }

  logout() {
    localStorage.removeItem("admin_token");
  }

  async getCurrentAdmin() {
    const token = typeof window !== "undefined" ? localStorage.getItem("admin_token") : null;
    if (!token) {
      throw new Error("No token found");
    }

    const response = await fetch(`${this.baseURL}/auth/me`, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Not authorized");
    }

    return {
      success: true,
      data: {
        admin: data.admin,
      },
    };
  }

  // Products
  async getProducts(category?: string, search?: string) {
    const params = new URLSearchParams();
    if (category) params.append("category", category);
    if (search) params.append("search", search);
    const query = params.toString() ? `?${params.toString()}` : "";
    return this.request(`/products${query}`);
  }

  async getProduct(id: number) {
    return this.request(`/products/${id}`);
  }

  async createProduct(productData: any) {
    return this.request("/products", {
      method: "POST",
      body: JSON.stringify(productData),
    });
  }

  async updateProduct(id: number, productData: any) {
    return this.request(`/products/${id}`, {
      method: "PUT",
      body: JSON.stringify(productData),
    });
  }

  async deleteProduct(id: number) {
    return this.request(`/products/${id}`, {
      method: "DELETE",
    });
  }

  // Customizations
  async getCustomizationTypes() {
    return this.request("/customizations/types");
  }

  async getCustomizationOptions(typeId: number) {
    return this.request(`/customizations/types/${typeId}/options`);
  }

  async getProductCustomizations(productId: number) {
    return this.request(`/customizations/products/${productId}`);
  }

  async updateProductCustomizations(productId: number, customizationTypeIds: number[]) {
    return this.request(`/customizations/products/${productId}`, {
      method: "POST",
      body: JSON.stringify({ customization_type_ids: customizationTypeIds }),
    });
  }

  // Categories
  async getCategories() {
    return this.request("/categories");
  }

  async createCategory(name: string) {
    return this.request("/categories", {
      method: "POST",
      body: JSON.stringify({ name }),
    });
  }

  async updateCategory(id: number, name: string) {
    return this.request(`/categories/${id}`, {
      method: "PUT",
      body: JSON.stringify({ name }),
    });
  }

  async deleteCategory(id: number) {
    return this.request(`/categories/${id}`, {
      method: "DELETE",
    });
  }

  // Orders
  async createOrder(orderData: any) {
    return this.request("/orders", {
      method: "POST",
      body: JSON.stringify(orderData),
    });
  }

  async getOrders(status?: string) {
    const query = status ? `?status=${status}` : "";
    return this.request(`/orders${query}`);
  }

  async getOrderStats() {
    return this.request("/orders/stats");
  }

  async getOrder(id: number) {
    return this.request(`/orders/${id}`);
  }

  async updateOrderStatus(id: number, status: string) {
    return this.request(`/orders/${id}/status`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    });
  }

  // Customers
  async getCustomers(search?: string) {
    const query = search ? `?search=${search}` : "";
    return this.request(`/customers${query}`);
  }

  async getCustomer(id: number) {
    return this.request(`/customers/${id}`);
  }

  // Upload image
  async uploadImage(file: File): Promise<string> {
    const formData = new FormData();
    formData.append("image", file);

    const token = localStorage.getItem("admin_token");
    const response = await fetch(`${this.baseURL}/upload/image`, {
      method: "POST",
      headers: {
        Authorization: token ? `Bearer ${token}` : "",
      },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Image upload failed");
    }

    const data = await response.json();
    // Return full URL for the uploaded image
    if (data.data?.url) {
      const baseUrl = this.baseURL.replace("/api", "");
      return data.data.url.startsWith("http")
        ? data.data.url
        : `${baseUrl}${data.data.url}`;
    }
    throw new Error("Invalid response from server");
  }
}

export const api = new ApiClient(API_BASE_URL);
export default api;

