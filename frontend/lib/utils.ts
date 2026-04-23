export const scrollToSection = (sectionId: string): void => {
  const element = document.getElementById(sectionId);
  if (element) {
    element.scrollIntoView({ behavior: "smooth", block: "start" });
  }
};

export const formatPrice = (price: number): string => {
  return `Rs. ${price.toLocaleString()}`;
};

export const getApiBaseUrl = (): string => {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
  return apiUrl.replace("/api", "");
};

export const normalizeImageUrl = (imageUrl: string | null | undefined): string => {
  if (!imageUrl) {
    return "https://images.unsplash.com/photo-1497935586351-b67a49e012bf?w=600&h=400&fit=crop";
  }

  let normalized = imageUrl;

  // Fix malformed URLs (e.g., http:/ instead of http://)
  normalized = normalized.replace(/^http:\//, "http://");
  normalized = normalized.replace(/^https:\//, "https://");

  // Fix missing "api" in domain - handle various patterns
  // Pattern: http://.looncoffee.rohtiqlabs.com -> http://api.looncoffee.rohtiqlabs.com
  normalized = normalized.replace(/http:\/\/\.looncoffee\.rohtiqlabs\.com/g, "http://api.looncoffee.rohtiqlabs.com");
  normalized = normalized.replace(/https:\/\/\.looncoffee\.rohtiqlabs\.com/g, "https://api.looncoffee.rohtiqlabs.com");
  
  // Pattern: http://looncoffee.rohtiqlabs.com (missing api and dot)
  normalized = normalized.replace(/http:\/\/looncoffee\.rohtiqlabs\.com/g, "http://api.looncoffee.rohtiqlabs.com");
  normalized = normalized.replace(/https:\/\/looncoffee\.rohtiqlabs\.com/g, "https://api.looncoffee.rohtiqlabs.com");

  // Remove /api from uploads path if present (but keep api in domain)
  normalized = normalized.replace(/\/api\/uploads\//g, "/uploads/");

  return normalized;
};

