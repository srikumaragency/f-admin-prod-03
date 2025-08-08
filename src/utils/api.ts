import axios from "axios";
import { toast } from "react-toastify";

// Import centralized configuration
import apiConfig from "../config/apiConfig";

const API_BASE_URL = apiConfig.API_BASE_URL;

// Application configured for real-time data only
export const MOCK_MODE = false;

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 60000, // 60 seconds timeout for large PDF files
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("admin_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle timeout errors
    if (error.code === "ECONNABORTED") {
      toast.error("Request timed out. Please try again.");
      return Promise.reject(error);
    }

    // Handle network errors
    if (!error.response) {
      toast.error("Network error. Please check your connection and try again.");
      return Promise.reject(error);
    }

    const errorData = error.response?.data;
    const errorType = errorData?.errorType;
    const isLoginRequest = error.config?.url?.includes("/auth/login");

    // Handle authentication errors
    if (error.response?.status === 401) {
      // Don't show generic session expired for login attempts
      if (!isLoginRequest) {
        localStorage.removeItem("admin_token");
        localStorage.removeItem("admin_user");
        window.location.href = "/login";
        toast.error("Session expired. Please login again.");
      }
      // For login requests, let the login page handle the specific error
    }
    // Handle server errors
    else if (error.response?.status >= 500) {
      if (errorType === "SERVER_ERROR") {
        // Don't show generic server error if we have a specific message
        if (!isLoginRequest) {
          toast.error(
            errorData?.message || "Server error. Please try again later."
          );
        }
      } else {
        toast.error("Server error. Please try again later.");
      }
    }
    // Handle other errors (but not login-specific errors)
    else if (!isLoginRequest || !errorType) {
      const message = errorData?.message || "An error occurred";
      toast.error(message);
    }

    return Promise.reject(error);
  }
);

// Add a retry mechanism for failed requests
export const retryRequest = async (
  apiCall: () => Promise<any>,
  maxRetries = 3
) => {
  let retries = 0;

  while (retries < maxRetries) {
    try {
      return await apiCall();
    } catch (error) {
      retries++;
      if (retries >= maxRetries) {
        throw error;
      }

      // Wait before retrying (exponential backoff)
      await new Promise((resolve) => setTimeout(resolve, 1000 * retries));
    }
  }
};

export default api;
