// 🌐 CENTRALIZED ADMIN API CONFIGURATION
// This file manages all admin API endpoints and configurations

// Environment-based API URLs
const API_CONFIGS = {
  development: {
    ADMIN_API: "http://localhost:5001",
    CUSTOMER_API: "http://localhost:5000",
  },
  production: {
    ADMIN_API: "https://b-admin-prod.onrender.com",
    CUSTOMER_API: "https://b-customer-prod.onrender.com",
  },
};

// Determine current environment
const isDevelopment =
  import.meta.env.DEV || window.location.hostname === "localhost";
const currentConfig = isDevelopment
  ? API_CONFIGS.development
  : API_CONFIGS.production;

// Export API base URLs
export const API_BASE_URL = `${currentConfig.ADMIN_API}/api`;
export const CUSTOMER_API_BASE_URL = currentConfig.CUSTOMER_API;

// Admin API Endpoints Configuration
export const API_ENDPOINTS = {
  // Authentication
  AUTH: {
    LOGIN: "/auth/login",
    LOGOUT: "/auth/logout",
    VERIFY: "/auth/verify",
  },

  // Product Management
  PRODUCTS: {
    BASE: "/products",
    BULK_UPLOAD: "/products/bulk-upload",
    EXPORT: "/products/export",
    CATEGORIES: "/products/categories",
  },

  // Category Management
  CATEGORIES: {
    BASE: "/categories",
    SUBCATEGORIES: "/subcategories",
  },

  // Order Management
  ORDERS: {
    BASE: "/orders",
    UPDATE_STATUS: "/orders/:id/status",
    BULK_UPDATE: "/orders/bulk-update",
    EXPORT: "/orders/export",
    ANALYTICS: "/orders/analytics",
  },

  // Quick Shopping Management
  QUICK_SHOPPING: {
    BASE: "/quick-shopping",
    UPDATE: "/quick-shopping/update",
    REORDER: "/quick-shopping/reorder",
  },

  // Banner Management
  BANNERS: {
    BASE: "/banners",
    UPLOAD: "/banners/upload",
    REORDER: "/banners/reorder",
  },

  // Store Management
  STORE: {
    BASE: "/store",
    SETTINGS: "/store/settings",
  },

  // Analytics & Dashboard
  ANALYTICS: {
    DASHBOARD: "/analytics/dashboard",
    SALES: "/analytics/sales",
    PRODUCTS: "/analytics/products",
    CUSTOMERS: "/analytics/customers",
  },

  // Price Lists
  PRICE_LISTS: {
    BASE: "/price-lists",
    ACTIVE: "/price-lists/active",
    UPLOAD: "/price-lists/upload",
  },

  // Customer Management
  CUSTOMERS: {
    BASE: "/customer",
    ORDERS: "/customer/orders",
    ANALYTICS: "/customer/analytics",
  },

  // Contact Queries
  CONTACT: {
    BASE: "/admin/contact-queries",
  },
};

// Request Configuration
export const REQUEST_CONFIG = {
  timeout: 60000, // 60 seconds for admin operations
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: false,
};

// Retry Configuration for Admin Operations
export const RETRY_CONFIG = {
  maxRetries: 3,
  retryDelay: 2000, // 2 seconds
  retryCondition: (error: any) => {
    return (
      error.code === "NETWORK_ERROR" ||
      error.response?.status >= 500 ||
      error.code === "ECONNABORTED"
    );
  },
};

// Cache Configuration (shorter cache for admin data)
export const CACHE_CONFIG = {
  DASHBOARD: 1 * 60 * 1000, // 1 minute
  ORDERS: 30 * 1000, // 30 seconds
  PRODUCTS: 2 * 60 * 1000, // 2 minutes
  CATEGORIES: 5 * 60 * 1000, // 5 minutes
};

// Health Check Endpoints
export const HEALTH_ENDPOINTS = {
  ADMIN_API: `${currentConfig.ADMIN_API}/health`,
  CUSTOMER_API: `${currentConfig.CUSTOMER_API}/health`,
  FAST_HEALTH: `${currentConfig.ADMIN_API}/api/health/fast`,
  CORS_DEBUG: `${currentConfig.ADMIN_API}/cors-debug`,
};

// File Upload Configuration
export const UPLOAD_CONFIG = {
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  ALLOWED_IMAGE_TYPES: ["image/jpeg", "image/png", "image/webp"],
  ALLOWED_DOCUMENT_TYPES: [
    "application/pdf",
    "text/csv",
    "application/vnd.ms-excel",
  ],
};

// Debug Information
console.log("🔧 Admin API Configuration Loaded:", {
  environment: isDevelopment ? "development" : "production",
  adminAPI: API_BASE_URL,
  customerAPI: CUSTOMER_API_BASE_URL,
  hostname: window.location.hostname,
});

export default {
  API_BASE_URL,
  CUSTOMER_API_BASE_URL,
  API_ENDPOINTS,
  REQUEST_CONFIG,
  RETRY_CONFIG,
  CACHE_CONFIG,
  HEALTH_ENDPOINTS,
  UPLOAD_CONFIG,
};
