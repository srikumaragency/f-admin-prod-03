import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { Navigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth.tsx";
import api from "../utils/api";
import { colors, themeConfig } from "../theme/colors";
import { useServerWakeup } from "../hooks/useServerWakeup";
import { WakeupTimer } from "../components/WakeupTimer";

const schema = yup.object({
  email: yup.string().email("Invalid email").required("Email is required"),
  password: yup.string().required("Password is required"),
});

interface LoginForm {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loginError, setLoginError] = useState<{
    type: string;
    message: string;
  } | null>(null);
  const { login, isAuthenticated } = useAuth();
  const {
    isWakingUp,
    isAwake,
    initiateWakeup,
    shouldShowTimer,
    reset: resetWakeup,
  } = useServerWakeup();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: yupResolver(schema),
  });

  // Handle server ready - retry login automatically
  const handleServerReady = async () => {
    console.log("✅ Server is ready, retrying login...");
    setIsLoading(false); // Reset loading state

    // Get the current form data and retry login
    const currentData = {
      email: document.querySelector('input[type="email"]')?.value || "",
      password: document.querySelector('input[type="password"]')?.value || "",
    };

    if (currentData.email && currentData.password) {
      // Small delay to ensure server is fully ready
      setTimeout(() => {
        handleSubmit(onSubmit)();
      }, 1000);
    } else {
      toast.info("Server is ready! Please click login again.");
    }
  };

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true);
    setLoginError(null);
    resetWakeup(); // Reset any previous wakeup state

    try {
      // Clear any existing corrupted data before login
      localStorage.removeItem("admin_token");
      localStorage.removeItem("admin_user");

      // Add rememberMe to the request
      const loginData = { ...data, rememberMe };
      const response = await api.post("/auth/login", loginData);

      console.log("Full API Response:", response);
      console.log("Response Data:", response.data);

      // Handle different possible response structures
      let token, user;

      if (response.data.token) {
        // Your specific API structure: token is directly in response, user data is the whole object
        token = response.data.token;

        // Create user object from the response data (excluding the token)
        user = {
          id: response.data._id,
          name: response.data.name,
          email: response.data.email,
          branch: response.data.branch,
          role: response.data.role || "admin", // Default to admin if no role specified
          tokenExpiry: response.data.tokenExpiry,
          loginTime: response.data.loginTime,
        };

        console.log("Parsed your API structure successfully");
      } else if (
        response.data.data &&
        response.data.data.token &&
        response.data.data.user
      ) {
        // Nested in 'data' property
        token = response.data.data.token;
        user = response.data.data.user;
      } else if (response.data.access_token || response.data.accessToken) {
        // Different token field names
        token = response.data.access_token || response.data.accessToken;
        user =
          response.data.user || response.data.userData || response.data.profile;
      } else {
        // Generic fallback
        const responseKeys = Object.keys(response.data);
        const tokenKey = responseKeys.find(
          (key) =>
            key.toLowerCase().includes("token") ||
            key.toLowerCase().includes("jwt") ||
            key.toLowerCase().includes("auth")
        );

        if (tokenKey) {
          token = response.data[tokenKey];
          // Use the whole response as user data
          user = { ...response.data };
          delete user[tokenKey]; // Remove token from user object
        }
      }

      console.log("Extracted Token:", token);
      console.log("Extracted User:", user);

      if (!token || !user) {
        console.error("Could not extract token or user from response");
        console.error("Available response data:", response.data);
        throw new Error(
          `Invalid login response - missing token or user. Available keys: ${Object.keys(
            response.data
          ).join(", ")}`
        );
      }

      // Handle remember me functionality
      if (rememberMe) {
        localStorage.setItem("remembered_email", data.email);
        localStorage.setItem("remember_me", "true");
      } else {
        localStorage.removeItem("remembered_email");
        localStorage.removeItem("remember_me");
      }

      console.log("About to call login with:", { token, user });
      login(token, user);

      toast.success("Login successful! Welcome back.");
      console.log("Login successful, navigating...");

      // Force immediate navigation
      window.location.href = "/dashboard";
    } catch (error: unknown) {
      console.error("Login error:", error);

      // Check if this is a server sleep error
      if (shouldShowTimer(error)) {
        console.log("🛌 Server appears to be sleeping, initiating wakeup...");

        // Don't show error messages, start wakeup process instead
        setLoginError(null);

        // Start the wakeup process
        await initiateWakeup();

        // Keep loading state active during wakeup
        // The WakeupTimer component will handle the UI
        return;
      }

      // Handle specific error types from backend (for non-sleep errors)
      const apiError = error as {
        response?: {
          data?: {
            message?: string;
            errorType?: string;
          };
        };
      };

      const errorData = apiError?.response?.data;
      const errorType = errorData?.errorType;
      const errorMessage = errorData?.message;

      if (errorType && errorMessage) {
        // Set specific error for display
        setLoginError({
          type: errorType,
          message: errorMessage,
        });

        // Show toast with specific message
        toast.error(errorMessage);
      } else {
        // Fallback for other errors
        const fallbackMessage =
          error instanceof Error
            ? error.message
            : "Login failed. Please try again.";

        setLoginError({
          type: "UNKNOWN_ERROR",
          message: fallbackMessage,
        });

        toast.error(fallbackMessage);
      }
    } finally {
      // Only set loading to false if we're not waking up the server
      if (!isWakingUp) {
        setIsLoading(false);
      }
    }
  };

  // Load saved credentials if remember me was checked
  useEffect(() => {
    const savedEmail = localStorage.getItem("remembered_email");
    const savedRememberMe = localStorage.getItem("remember_me") === "true";

    if (savedEmail && savedRememberMe) {
      setValue("email", savedEmail);
      setRememberMe(true);
    }
  }, [setValue]);

  // Add keyboard shortcut for quick login (Ctrl+Enter)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === "Enter") {
        e.preventDefault();
        handleSubmit(onSubmit)();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleSubmit, onSubmit]);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center  dark:bg-gray-900 px-4"
      style={{ backgroundColor: colors.background.secondary }}
    >
      <div className="w-full max-w-md" style={{ width: themeConfig.sizing }}>
        <div
          className="dark:bg-gray-800 rounded-2xl p-8 shadow-lg"
          style={{
            backgroundColor: colors.background.primary,
            borderRadius: themeConfig.borderRadius,
          }}
        >
          {/* Header */}
          <div className="text-center mb-8">
            {/* <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center  font-bold text-2xl mx-auto mb-4"
              style={{
                color: colors.text.inverse,
                backgroundColor: colors.primary.medium,
              }}
            >
              C
            </div> */}
            <h1
              className="text-2xl font-bold  dark:text-white mb-2"
              style={{ color: colors.text.primary }}
            >
              SUN CRACKERS
            </h1>
            <p
              className="dark:text-gray-400"
              style={{ color: colors.text.secondary }}
            >
              Store Admin Management
            </p>
            <p
              className="text-xs  dark:text-gray-500 mt-1"
              style={{ color: colors.text.muted }}
            >
              (Only for Administration Purpose)
            </p>
          </div>

          {/* Server Wakeup Timer */}
          {isWakingUp && (
            <div className="mb-6">
              <WakeupTimer onServerReady={handleServerReady} />
            </div>
          )}

          {/* Error Display */}
          {loginError && !isWakingUp && (
            <div
              className="p-4 rounded-lg border-l-4 flex items-start space-x-3"
              style={{
                backgroundColor:
                  loginError.type === "EMAIL_NOT_FOUND"
                    ? "#fef2f2"
                    : loginError.type === "INVALID_PASSWORD"
                    ? "#fef2f2"
                    : loginError.type === "ACCOUNT_DISABLED"
                    ? "#fefbf2"
                    : "#fef2f2",
                borderLeftColor:
                  loginError.type === "ACCOUNT_DISABLED"
                    ? "#f59e0b"
                    : "#ef4444",
              }}
            >
              <AlertCircle
                size={20}
                className={
                  loginError.type === "ACCOUNT_DISABLED"
                    ? "text-yellow-500"
                    : "text-red-500"
                }
              />
              <div>
                <p
                  className={`text-sm font-medium ${
                    loginError.type === "ACCOUNT_DISABLED"
                      ? "text-yellow-800"
                      : "text-red-800"
                  }`}
                >
                  {loginError.type === "EMAIL_NOT_FOUND"
                    ? "Email Not Found"
                    : loginError.type === "INVALID_PASSWORD"
                    ? "Incorrect Password"
                    : loginError.type === "ACCOUNT_DISABLED"
                    ? "Account Disabled"
                    : "Login Error"}
                </p>
                <p
                  className={`text-sm ${
                    loginError.type === "ACCOUNT_DISABLED"
                      ? "text-yellow-700"
                      : "text-red-700"
                  }`}
                >
                  {loginError.message}
                </p>
              </div>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Email Field */}
            <div>
              <label
                className="block text-sm font-medium  dark:text-gray-300 mb-2"
                style={{ color: colors.text.secondary }}
              >
                Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail size={20} style={{ color: colors.text.muted }} />
                </div>
                <input
                  {...register("email")}
                  type="email"
                  autoFocus={!localStorage.getItem("remembered_email")}
                  autoComplete="email"
                  className="w-full pl-10 pr-4 py-3 border  dark:border-gray-600 rounded-lg  dark:bg-gray-700  dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-offset-2 focus:outline-none transition-colors"
                  style={{
                    borderColor: colors.border.secondary,
                    color: colors.text.primary,
                    backgroundColor: colors.background.primary,
                    focusRingColor: colors.primary.medium,
                    borderRadius: themeConfig.borderRadius,
                  }}
                  placeholder="admin@crackers.com"
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Password Field */}
            <div>
              <label
                className="block text-sm font-medium  dark:text-gray-300 mb-2"
                style={{ color: colors.text.secondary }}
              >
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock size={20} style={{ color: colors.text.muted }} />
                </div>
                <input
                  {...register("password")}
                  type={showPassword ? "text" : "password"}
                  autoFocus={!!localStorage.getItem("remembered_email")}
                  autoComplete="current-password"
                  className="w-full pl-10 pr-12 py-3 border  dark:border-gray-600 rounded-lg  dark:bg-gray-700  dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-offset-2 focus:outline-none transition-colors"
                  style={{
                    borderColor: colors.border.secondary,
                    color: colors.text.primary,
                    backgroundColor: colors.background.primary,
                    focusRingColor: colors.primary.medium,
                    borderRadius: themeConfig.borderRadius,
                  }}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  {showPassword ? (
                    <EyeOff
                      size={20}
                      className="hover:text-gray-600"
                      style={{ color: colors.text.muted }}
                    />
                  ) : (
                    <Eye
                      size={20}
                      className="hover:text-gray-600"
                      style={{ color: colors.text.muted }}
                    />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Remember Me Checkbox */}
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                {/* <input
                  id="remember-me"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  style={{
                    accentColor: colors.primary.medium,
                  }}
                /> */}
                {/* <label
                  htmlFor="remember-me"
                  className="ml-2 block text-sm"
                  style={{ color: colors.text.secondary }}
                >
                  Remember me for 30 days
                </label> */}
              </div>
              <div className="text-sm">
                <a
                  href="#"
                  className="font-medium hover:underline"
                  style={{ color: colors.primary.medium }}
                  onClick={(e) => {
                    e.preventDefault();
                    toast.info(
                      "Please contact your system administrator for password reset."
                    );
                  }}
                >
                  Forgot password?
                </a>
              </div>
            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={isLoading || isWakingUp}
              className="w-full py-3 px-4 font-medium rounded-lg shadow-sm hover:shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              style={{
                color: colors.text.inverse,
                backgroundColor: colors.primary.medium,
                borderRadius: themeConfig.borderRadius,
                focusRingColor: colors.primary.light,
              }}
            >
              {isWakingUp ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                  <span>Waking up server...</span>
                </>
              ) : isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 size={18} />
                  <span>Sign In</span>
                </>
              )}
            </button>
          </form>

          {/* Footer */}
          <div className="mt-8 text-center space-y-2">
            <p
              className="text-xs  dark:text-gray-400"
              style={{ color: colors.text.muted }}
            >
              Secure admin access for authorized personnel only
            </p>
            <p
              className="text-xs  dark:text-gray-500"
              style={{ color: colors.text.muted }}
            >
              💡 Tip: Press Ctrl+Enter for quick login
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
