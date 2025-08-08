// 🚀 OPTIMIZED ADMIN API SERVICE WITH CACHING AND RETRY LOGIC
import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from "axios";
import apiConfig from "../config/apiConfig";

// Types
interface CacheItem {
  data: any;
  timestamp: number;
  expiry: number;
}

interface RetryConfig {
  maxRetries: number;
  retryDelay: number;
  retryCondition: (error: any) => boolean;
}

class AdminApiService {
  private api: AxiosInstance;
  private cache: Map<string, CacheItem> = new Map();
  private retryConfig: RetryConfig;
  private authToken: string | null = null;

  constructor() {
    // Create axios instance with optimized configuration
    this.api = axios.create({
      baseURL: apiConfig.API_BASE_URL,
      timeout: apiConfig.REQUEST_CONFIG.timeout,
      headers: apiConfig.REQUEST_CONFIG.headers,
      withCredentials: apiConfig.REQUEST_CONFIG.withCredentials,
    });

    this.retryConfig = apiConfig.RETRY_CONFIG;

    // Request interceptor for auth and logging
    this.api.interceptors.request.use(
      (config) => {
        const startTime = Date.now();
        config.metadata = { startTime };

        // Add auth token if available
        if (this.authToken) {
          config.headers.Authorization = `Bearer ${this.authToken}`;
        }

        console.log(
          `🚀 Admin API Request: ${config.method?.toUpperCase()} ${config.url}`
        );
        return config;
      },
      (error) => {
        console.error("❌ Admin Request Error:", error);
        return Promise.reject(error);
      }
    );

    // Response interceptor for logging and error handling
    this.api.interceptors.response.use(
      (response) => {
        const endTime = Date.now();
        const duration =
          endTime - (response.config.metadata?.startTime || endTime);

        const status = response.status >= 400 ? "❌" : "✅";
        console.log(
          `${status} Admin API Response: ${response.config.method?.toUpperCase()} ${
            response.config.url
          } - ${duration}ms - ${response.status}`
        );

        // Log slow requests
        if (duration > 5000) {
          console.warn(
            `🐌 SLOW ADMIN API REQUEST: ${response.config.method?.toUpperCase()} ${
              response.config.url
            } took ${duration}ms`
          );
        }

        return response;
      },
      (error) => {
        const endTime = Date.now();
        const duration =
          endTime - (error.config?.metadata?.startTime || endTime);

        console.error(
          `❌ Admin API Error: ${error.config?.method?.toUpperCase()} ${
            error.config?.url
          } - ${duration}ms - ${error.response?.status || "Network Error"}`
        );

        // Handle auth errors
        if (error.response?.status === 401) {
          console.warn("🔐 Authentication error - clearing token");
          this.clearAuth();
          // Redirect to login or emit auth error event
          window.dispatchEvent(new CustomEvent("auth-error"));
        }

        return Promise.reject(error);
      }
    );
  }

  // Auth management
  setAuthToken(token: string): void {
    this.authToken = token;
    localStorage.setItem("admin_token", token);
  }

  clearAuth(): void {
    this.authToken = null;
    localStorage.removeItem("admin_token");
    this.clearCache(); // Clear cache on logout
  }

  loadAuthFromStorage(): void {
    const token = localStorage.getItem("admin_token");
    if (token) {
      this.authToken = token;
    }
  }

  // Cache management (same as customer service)
  private getCacheKey(url: string, params?: any): string {
    return `admin_${url}${params ? JSON.stringify(params) : ""}`;
  }

  private isValidCache(item: CacheItem): boolean {
    return Date.now() < item.expiry;
  }

  private setCache(key: string, data: any, ttl: number): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      expiry: Date.now() + ttl,
    });
  }

  private getCache(key: string): any | null {
    const item = this.cache.get(key);
    if (item && this.isValidCache(item)) {
      console.log(`✅ Admin Cache HIT: ${key}`);
      return item.data;
    }

    if (item) {
      console.log(`⚠️ Admin Cache EXPIRED: ${key}`);
      this.cache.delete(key);
    }

    return null;
  }

  // Retry logic (same as customer service)
  private async retryRequest<T>(
    requestFn: () => Promise<AxiosResponse<T>>,
    retries: number = this.retryConfig.maxRetries
  ): Promise<AxiosResponse<T>> {
    try {
      return await requestFn();
    } catch (error: any) {
      if (retries > 0 && this.retryConfig.retryCondition(error)) {
        console.warn(
          `⚠️ Retrying admin request... (${
            this.retryConfig.maxRetries - retries + 1
          }/${this.retryConfig.maxRetries})`
        );
        await new Promise((resolve) =>
          setTimeout(resolve, this.retryConfig.retryDelay)
        );
        return this.retryRequest(requestFn, retries - 1);
      }
      throw error;
    }
  }

  // Generic HTTP methods
  async get<T = any>(
    endpoint: string,
    config?: AxiosRequestConfig,
    cacheTTL?: number
  ): Promise<T> {
    const cacheKey = this.getCacheKey(endpoint, config?.params);

    // Check cache first
    if (cacheTTL) {
      const cachedData = this.getCache(cacheKey);
      if (cachedData) {
        return cachedData;
      }
    }

    const response = await this.retryRequest(() =>
      this.api.get<T>(endpoint, config)
    );

    // Cache the response if TTL is specified
    if (cacheTTL && response.data) {
      this.setCache(cacheKey, response.data, cacheTTL);
    }

    return response.data;
  }

  async post<T = any>(
    endpoint: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<T> {
    const response = await this.retryRequest(() =>
      this.api.post<T>(endpoint, data, config)
    );
    return response.data;
  }

  async put<T = any>(
    endpoint: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<T> {
    const response = await this.retryRequest(() =>
      this.api.put<T>(endpoint, data, config)
    );
    return response.data;
  }

  async delete<T = any>(
    endpoint: string,
    config?: AxiosRequestConfig
  ): Promise<T> {
    const response = await this.retryRequest(() =>
      this.api.delete<T>(endpoint, config)
    );
    return response.data;
  }

  // Admin-specific API methods

  // Authentication
  async login(credentials: { email: string; password: string }) {
    const response = await this.post(
      apiConfig.API_ENDPOINTS.AUTH.LOGIN,
      credentials
    );
    if (response.token) {
      this.setAuthToken(response.token);
    }
    return response;
  }

  async logout() {
    try {
      await this.post(apiConfig.API_ENDPOINTS.AUTH.LOGOUT);
    } finally {
      this.clearAuth();
    }
  }

  async verifyAuth() {
    return this.get(apiConfig.API_ENDPOINTS.AUTH.VERIFY);
  }

  // Products
  async getProducts(params?: any) {
    return this.get(
      apiConfig.API_ENDPOINTS.PRODUCTS.BASE,
      { params },
      apiConfig.CACHE_CONFIG.PRODUCTS
    );
  }

  async createProduct(productData: any) {
    const result = await this.post(
      apiConfig.API_ENDPOINTS.PRODUCTS.BASE,
      productData
    );
    this.invalidateProductCache();
    return result;
  }

  async updateProduct(id: string, productData: any) {
    const result = await this.put(
      `${apiConfig.API_ENDPOINTS.PRODUCTS.BASE}/${id}`,
      productData
    );
    this.invalidateProductCache();
    return result;
  }

  async deleteProduct(id: string) {
    const result = await this.delete(
      `${apiConfig.API_ENDPOINTS.PRODUCTS.BASE}/${id}`
    );
    this.invalidateProductCache();
    return result;
  }

  async bulkUploadProducts(formData: FormData) {
    return this.post(apiConfig.API_ENDPOINTS.PRODUCTS.BULK_UPLOAD, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
      timeout: 300000, // 5 minutes for bulk upload
    });
  }

  // Categories
  async getCategories() {
    return this.get(
      apiConfig.API_ENDPOINTS.CATEGORIES.BASE,
      {},
      apiConfig.CACHE_CONFIG.CATEGORIES
    );
  }

  async createCategory(categoryData: any) {
    const result = await this.post(
      apiConfig.API_ENDPOINTS.CATEGORIES.BASE,
      categoryData
    );
    this.invalidateCategoryCache();
    return result;
  }

  async updateCategory(id: string, categoryData: any) {
    const result = await this.put(
      `${apiConfig.API_ENDPOINTS.CATEGORIES.BASE}/${id}`,
      categoryData
    );
    this.invalidateCategoryCache();
    return result;
  }

  // Orders
  async getOrders(params?: any) {
    return this.get(
      apiConfig.API_ENDPOINTS.ORDERS.BASE,
      { params },
      apiConfig.CACHE_CONFIG.ORDERS
    );
  }

  async updateOrderStatus(orderId: string, status: string) {
    const result = await this.put(
      apiConfig.API_ENDPOINTS.ORDERS.UPDATE_STATUS.replace(":id", orderId),
      { status }
    );
    this.invalidateOrderCache();
    return result;
  }

  // Quick Shopping
  async getQuickShopping() {
    return this.get(apiConfig.API_ENDPOINTS.QUICK_SHOPPING.BASE);
  }

  async updateQuickShopping(data: any) {
    return this.post(apiConfig.API_ENDPOINTS.QUICK_SHOPPING.UPDATE, data);
  }

  // Banners
  async getBanners() {
    return this.get(apiConfig.API_ENDPOINTS.BANNERS.BASE);
  }

  async createBanner(formData: FormData) {
    return this.post(apiConfig.API_ENDPOINTS.BANNERS.BASE, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  }

  // Analytics
  async getDashboardData() {
    return this.get(
      apiConfig.API_ENDPOINTS.ANALYTICS.DASHBOARD,
      {},
      apiConfig.CACHE_CONFIG.DASHBOARD
    );
  }

  async getSalesAnalytics(params?: any) {
    return this.get(apiConfig.API_ENDPOINTS.ANALYTICS.SALES, { params });
  }

  // Health check
  async healthCheck() {
    return this.get("/health");
  }

  // Cache invalidation methods
  private invalidateProductCache(): void {
    const keysToDelete = Array.from(this.cache.keys()).filter(
      (key) => key.includes("products") || key.includes("dashboard")
    );
    keysToDelete.forEach((key) => this.cache.delete(key));
    console.log("🗑️ Product cache invalidated");
  }

  private invalidateCategoryCache(): void {
    const keysToDelete = Array.from(this.cache.keys()).filter(
      (key) => key.includes("categories") || key.includes("products")
    );
    keysToDelete.forEach((key) => this.cache.delete(key));
    console.log("🗑️ Category cache invalidated");
  }

  private invalidateOrderCache(): void {
    const keysToDelete = Array.from(this.cache.keys()).filter(
      (key) =>
        key.includes("orders") ||
        key.includes("dashboard") ||
        key.includes("analytics")
    );
    keysToDelete.forEach((key) => this.cache.delete(key));
    console.log("🗑️ Order cache invalidated");
  }

  // Cache management methods
  clearCache(): void {
    this.cache.clear();
    console.log("🗑️ Admin API Cache cleared");
  }

  getCacheStats(): { size: number; keys: string[] } {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys()),
    };
  }

  // Preload admin data
  async preloadAdminData(): Promise<void> {
    console.log("🚀 Preloading admin data...");

    try {
      const promises = [
        this.getDashboardData(),
        this.getCategories(),
        this.getOrders({ limit: 10 }), // Load recent orders
      ];

      await Promise.allSettled(promises);
      console.log("✅ Admin data preloaded");
    } catch (error) {
      console.error("❌ Failed to preload admin data:", error);
    }
  }
}

// Create and export singleton instance
const adminApiService = new AdminApiService();

// Load auth token on initialization
adminApiService.loadAuthFromStorage();

export default adminApiService;
export { AdminApiService };
