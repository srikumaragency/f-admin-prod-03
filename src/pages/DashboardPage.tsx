import { useQuery } from "@tanstack/react-query";
import {
  Package,
  Star,
  AlertTriangle,
  CheckCircle,
  Tag,
  DollarSign,
  Image,
  FolderTree,
  ArrowRight,
  RefreshCw,
  TrendingUp,
  ShoppingCart,
  Clock,
  Truck,
  CreditCard,
  Calendar,
  XCircle,
} from "lucide-react";
import { Link } from "react-router-dom";
import api from "../utils/api";
import { DashboardStats } from "../types";
import { colors, themeConfig } from "../theme/colors";
import { useTheme } from "../hooks/useTheme";

interface OrderStats {
  totalOrders: number;
  paidOrders: number;
  pendingOrders: number;
  newOrdersToday: number;
  processingOrders: number;
  shippedOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;
}

const fetchDashboardStats = async (): Promise<DashboardStats> => {
  try {
    const response = await api.get("/products/dashboard/stats");
    console.log("Dashboard stats response:", response.data);

    // Handle different possible response structures
    if (response.data.success && response.data.stats) {
      // If the response has a success flag and stats object (new format)
      return response.data.stats;
    } else if (response.data.data) {
      // If the response is wrapped in a data object
      return response.data.data;
    } else if (response.data.success && response.data.data) {
      // If the response has a success flag and data
      return response.data.data;
    } else {
      // If the response is direct
      return response.data;
    }
  } catch (error) {
    console.error("Failed to fetch dashboard stats:", error);

    // If endpoint doesn't exist (404), try to get stats from existing endpoints
    if (error.response?.status === 404) {
      console.log(
        "Dashboard stats endpoint not found, calculating from products endpoint..."
      );
      return await calculateStatsFromProducts();
    }

    throw error;
  }
};

const calculateStatsFromProducts = async (): Promise<DashboardStats> => {
  try {
    // Fetch all products to calculate stats
    const response = await api.get("/products");
    console.log("Products response for stats calculation:", response.data);

    let products = [];

    // Handle different response structures for products
    if (response.data.data) {
      products = response.data.data;
    } else if (Array.isArray(response.data)) {
      products = response.data;
    } else {
      // Return mock data if products endpoint also fails
      console.log("Using mock data for dashboard stats");
      return {
        totalProducts: 0,
        bestSellers: 0,
        outOfStock: 0,
        inStock: 0,
        productsWithOffer: 0,
        productsOriginalPrice: 0,
        activeProducts: 0,
        inactiveProducts: 0,
        totalStock: 0,
      };
    }

    // Calculate stats from products
    const totalProducts = products.length;
    const bestSellers = products.filter((p) => p.bestSeller).length;
    const outOfStock = products.filter((p) => !p.inStock).length;
    const inStock = products.filter((p) => p.inStock).length;
    const productsWithOffer = products.filter(
      (p) => p.offerPrice && p.offerPrice < p.price
    ).length;
    const activeProducts = products.filter((p) => p.isActive !== false).length;
    const inactiveProducts = products.filter(
      (p) => p.isActive === false
    ).length;
    const totalStock = products.reduce(
      (sum, p) => sum + (p.stockQuantity || 0),
      0
    );
    const productsOriginalPrice = products.reduce(
      (sum, p) => sum + (p.price || 0),
      0
    );

    const stats = {
      totalProducts,
      bestSellers,
      outOfStock,
      inStock,
      productsWithOffer,
      activeProducts,
      inactiveProducts,
      totalStock,
      productsOriginalPrice,
    };

    console.log("Calculated stats from products:", stats);
    return stats;
  } catch (error) {
    console.error("Failed to calculate stats from products:", error);

    // Return mock data as final fallback
    console.log("Using mock data as final fallback");
    return {
      totalProducts: 0,
      bestSellers: 0,
      outOfStock: 0,
      inStock: 0,
      productsWithOffer: 0,
      productsOriginalPrice: 0,
      activeProducts: 0,
      inactiveProducts: 0,
      totalStock: 0,
    };
  }
};

const fetchOrderStats = async (): Promise<OrderStats> => {
  try {
    const response = await api.get("/orders/all?limit=10000");
    console.log("Orders response for stats:", response.data);

    let orders = [];
    if (
      response.data.success &&
      response.data.data &&
      response.data.data.orders
    ) {
      orders = response.data.data.orders;
    } else if (response.data.data && Array.isArray(response.data.data)) {
      orders = response.data.data;
    } else if (Array.isArray(response.data)) {
      orders = response.data;
    }

    // Calculate stats from orders
    const totalOrders = orders.length;
    const paidOrders = orders.filter((o) => o.paymentStatus === "paid").length;
    const pendingOrders = orders.filter(
      (o) => o.paymentStatus === "pending"
    ).length;

    // Get today's date in YYYY-MM-DD format
    const today = new Date().toISOString().split("T")[0];
    const newOrdersToday = orders.filter((o) => {
      const orderDate = new Date(o.createdAt).toISOString().split("T")[0];
      return orderDate === today;
    }).length;

    const processingOrders = orders.filter(
      (o) => o.orderStatus === "processing"
    ).length;
    const shippedOrders = orders.filter(
      (o) => o.orderStatus === "shipped"
    ).length;
    const deliveredOrders = orders.filter(
      (o) => o.orderStatus === "delivered"
    ).length;
    const cancelledOrders = orders.filter(
      (o) => o.orderStatus === "cancelled"
    ).length;

    const stats = {
      totalOrders,
      paidOrders,
      pendingOrders,
      newOrdersToday,
      processingOrders,
      shippedOrders,
      deliveredOrders,
      cancelledOrders,
    };

    console.log("Calculated order stats:", stats);
    return stats;
  } catch (error) {
    console.error("Failed to fetch order stats:", error);

    // Return mock data as fallback
    return {
      totalOrders: 0,
      paidOrders: 0,
      pendingOrders: 0,
      newOrdersToday: 0,
      processingOrders: 0,
      shippedOrders: 0,
      deliveredOrders: 0,
      cancelledOrders: 0,
    };
  }
};

export const DashboardPage = () => {
  const { isDark } = useTheme();
  const {
    data: stats,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: fetchDashboardStats,
    refetchOnWindowFocus: false,
    retry: 2,
  });

  const {
    data: orderStats,
    isLoading: isLoadingOrders,
    error: orderError,
    refetch: refetchOrders,
  } = useQuery({
    queryKey: ["order-stats"],
    queryFn: fetchOrderStats,
    refetchOnWindowFocus: false,
    retry: 2,
  });

  if (isLoading || isLoadingOrders) {
    return (
      <div className="space-y-6 sm:space-y-8 px-2 sm:px-0">
        <div>
          <h1
            className="text-2xl sm:text-3xl font-bold"
            style={{
              color: isDark ? colors.dark.text.primary : colors.text.primary,
            }}
          >
            Dashboard
          </h1>
          <p
            className="mt-1 sm:mt-2 text-sm sm:text-base"
            style={{
              color: isDark
                ? colors.dark.text.secondary
                : colors.text.secondary,
            }}
          >
            Loading dashboard data...
          </p>
        </div>
        <div className="flex items-center justify-center min-h-48 sm:min-h-64">
          <div
            className="animate-spin rounded-full h-6 w-6 sm:h-8 sm:w-8 border-b-2"
            style={{
              borderColor: isDark
                ? colors.dark.text.primary
                : colors.text.primary,
            }}
          ></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6 sm:space-y-8 px-2 sm:px-0">
        <div>
          <h1
            className="text-2xl sm:text-3xl font-bold"
            style={{
              color: isDark ? colors.dark.text.primary : colors.text.primary,
            }}
          >
            Dashboard
          </h1>
          <p
            className="mt-1 sm:mt-2 text-sm sm:text-base"
            style={{
              color: isDark
                ? colors.dark.text.secondary
                : colors.text.secondary,
            }}
          >
            Welcome to your admin dashboard.
          </p>
        </div>
        <div
          className="text-center p-6 sm:p-8 rounded-lg"
          style={{
            backgroundColor: isDark ? colors.status.error + "20" : "#fef2f2",
          }}
        >
          <div className="text-red-600 dark:text-red-400 mb-4">
            <AlertTriangle size={40} className="sm:w-12 sm:h-12 mx-auto mb-2" />
            <h3 className="text-base sm:text-lg font-semibold">
              Failed to load dashboard data
            </h3>
            <p className="text-xs sm:text-sm mt-1">
              {error instanceof Error
                ? error.message
                : "An unexpected error occurred"}
            </p>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 rounded-lg hover:bg-red-700 transition-colors text-sm sm:text-base"
            style={{
              backgroundColor: colors.status.error,
              color: colors.text.inverse,
            }}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      title: "Total Products",
      value: stats?.totalProducts ?? 0,
      icon: Package,
      color: colors.primary.medium,
      bgColor: colors.primary.light + "20",
    },
    {
      title: "Best Sellers",
      value: stats?.bestSellers ?? 0,
      icon: Star,
      color: colors.status.warning,
      bgColor: colors.status.warning + "20",
    },
    {
      title: "Out of Stock",
      value: stats?.outOfStock ?? 0,
      icon: AlertTriangle,
      color: colors.status.error,
      bgColor: colors.status.error + "20",
    },
    {
      title: "In Stock",
      value: stats?.inStock ?? 0,
      icon: CheckCircle,
      color: colors.status.success,
      bgColor: colors.status.success + "20",
    },
    {
      title: "Products on Offer",
      value: stats?.productsWithOffer ?? 0,
      icon: Tag,
      color: colors.status.info,
      bgColor: colors.status.info + "20",
    },
    {
      title: "Total Value",
      value: stats?.productsOriginalPrice
        ? `₹${stats.productsOriginalPrice.toLocaleString()}`
        : "₹0",
      icon: DollarSign,
      color: colors.primary.dark,
      bgColor: colors.primary.dark + "20",
    },
    {
      title: "Active Products",
      value: stats?.activeProducts ?? 0,
      icon: CheckCircle,
      color: colors.status.success,
      bgColor: colors.status.success + "20",
    },
    {
      title: "Inactive Products",
      value: stats?.inactiveProducts ?? 0,
      icon: AlertTriangle,
      color: colors.status.error,
      bgColor: colors.status.error + "20",
    },
    {
      title: "Total Stock",
      value: stats?.totalStock ?? 0,
      icon: Package,
      color: colors.primary.medium,
      bgColor: colors.primary.light + "20",
    },
  ];

  const quickLinks = [
    {
      title: "Sales & Analytics",
      description: "View profit and sales performance",
      icon: TrendingUp,
      path: "/analytics",
      color: colors.status.success,
    },
    {
      title: "Order Management",
      description: "Manage customer orders",
      icon: ShoppingCart,
      path: "/orders",
      color: colors.status.info,
    },
    {
      title: "Products",
      description: "Add and manage products",
      icon: Package,
      path: "/products",
      color: colors.primary.dark,
    },
  ];

  return (
    <div className="space-y-6 sm:space-y-8 px-2 sm:px-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h1
            className="text-2xl sm:text-3xl font-bold truncate"
            style={{
              color: isDark ? colors.dark.text.primary : colors.text.primary,
            }}
          >
            Dashboard
          </h1>
          <p
            className="mt-1 sm:mt-2 text-sm sm:text-base"
            style={{
              color: isDark
                ? colors.dark.text.secondary
                : colors.text.secondary,
            }}
          >
            Welcome to your admin dashboard. Here's an overview of your store.
          </p>
        </div>
        <button
          onClick={() => {
            refetch();
            refetchOrders();
          }}
          className="flex items-center justify-center gap-2 px-3 sm:px-4 py-2 rounded-lg transition-colors text-sm sm:text-base w-full sm:w-auto hover:opacity-80"
          style={{
            backgroundColor: isDark
              ? colors.dark.background.accent
              : colors.neutral.gray[100],
            color: isDark ? colors.dark.text.secondary : colors.text.secondary,
          }}
          disabled={isLoading || isLoadingOrders}
        >
          <RefreshCw
            size={14}
            className={`sm:w-4 sm:h-4 ${
              isLoading || isLoadingOrders ? "animate-spin" : ""
            }`}
          />
          <span>Refresh</span>
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-6">
        {statCards.map((stat, index) => (
          <div
            key={index}
            className="rounded-lg sm:rounded-xl p-4 sm:p-6 shadow-sm border hover:shadow-md transition-shadow"
            style={{
              backgroundColor: isDark
                ? colors.dark.background.primary
                : colors.background.primary,
              borderColor: isDark
                ? colors.dark.border.primary
                : colors.border.primary,
              borderRadius: themeConfig.borderRadius,
            }}
          >
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1 mr-3">
                <p
                  className="text-xs sm:text-sm font-medium truncate"
                  style={{
                    color: isDark
                      ? colors.dark.text.secondary
                      : colors.text.secondary,
                  }}
                >
                  {stat.title}
                </p>
                <p
                  className="text-lg sm:text-xl lg:text-2xl font-bold mt-1 truncate"
                  style={{
                    color: isDark
                      ? colors.dark.text.primary
                      : colors.text.primary,
                  }}
                >
                  {stat.value}
                </p>
              </div>
              <div
                className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: stat.bgColor }}
              >
                <stat.icon
                  size={20}
                  className="sm:w-6 sm:h-6"
                  color={stat.color}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Order Stats Section */}
      <div>
        <h2
          className="text-lg sm:text-xl font-semibold mb-4 sm:mb-6"
          style={{
            color: isDark ? colors.dark.text.primary : colors.text.primary,
          }}
        >
          Recent Orders Overview
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
          {/* Total Orders Card */}
          <div
            className="rounded-lg sm:rounded-xl p-4 sm:p-6 shadow-sm border hover:shadow-md transition-shadow"
            style={{
              backgroundColor: isDark
                ? colors.dark.background.primary
                : colors.background.primary,
              borderColor: isDark
                ? colors.dark.border.primary
                : colors.border.primary,
              borderRadius: themeConfig.borderRadius,
            }}
          >
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1 mr-3">
                <p
                  className="text-xs sm:text-sm font-medium truncate"
                  style={{
                    color: isDark
                      ? colors.dark.text.secondary
                      : colors.text.secondary,
                  }}
                >
                  Total Orders
                </p>
                <p
                  className="text-lg sm:text-xl lg:text-2xl font-bold mt-1 truncate"
                  style={{
                    color: isDark
                      ? colors.dark.text.primary
                      : colors.text.primary,
                  }}
                >
                  {orderStats?.totalOrders ?? 0}
                </p>
              </div>
              <div
                className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: colors.primary.medium + "20" }}
              >
                <ShoppingCart
                  size={20}
                  className="sm:w-6 sm:h-6"
                  color={colors.primary.medium}
                />
              </div>
            </div>
          </div>

          {/* Paid Orders Card */}
          <div
            className="rounded-lg sm:rounded-xl p-4 sm:p-6 shadow-sm border hover:shadow-md transition-shadow"
            style={{
              backgroundColor: isDark
                ? colors.dark.background.primary
                : colors.background.primary,
              borderColor: isDark
                ? colors.dark.border.primary
                : colors.border.primary,
              borderRadius: themeConfig.borderRadius,
            }}
          >
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1 mr-3">
                <p
                  className="text-xs sm:text-sm font-medium truncate"
                  style={{
                    color: isDark
                      ? colors.dark.text.secondary
                      : colors.text.secondary,
                  }}
                >
                  Paid Orders
                </p>
                <p
                  className="text-lg sm:text-xl lg:text-2xl font-bold mt-1 truncate"
                  style={{
                    color: isDark
                      ? colors.dark.text.primary
                      : colors.text.primary,
                  }}
                >
                  {orderStats?.paidOrders ?? 0}
                </p>
              </div>
              <div
                className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: colors.status.success + "20" }}
              >
                <CreditCard
                  size={20}
                  className="sm:w-6 sm:h-6"
                  color={colors.status.success}
                />
              </div>
            </div>
          </div>

          {/* New Orders Today Card */}
          <div
            className="rounded-lg sm:rounded-xl p-4 sm:p-6 shadow-sm border hover:shadow-md transition-shadow"
            style={{
              backgroundColor: isDark
                ? colors.dark.background.primary
                : colors.background.primary,
              borderColor: isDark
                ? colors.dark.border.primary
                : colors.border.primary,
              borderRadius: themeConfig.borderRadius,
            }}
          >
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1 mr-3">
                <p
                  className="text-xs sm:text-sm font-medium truncate"
                  style={{
                    color: isDark
                      ? colors.dark.text.secondary
                      : colors.text.secondary,
                  }}
                >
                  New Orders Today
                </p>
                <p
                  className="text-lg sm:text-xl lg:text-2xl font-bold mt-1 truncate"
                  style={{
                    color: isDark
                      ? colors.dark.text.primary
                      : colors.text.primary,
                  }}
                >
                  {orderStats?.newOrdersToday ?? 0}
                </p>
              </div>
              <div
                className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: colors.status.info + "20" }}
              >
                <Calendar
                  size={20}
                  className="sm:w-6 sm:h-6"
                  color={colors.status.info}
                />
              </div>
            </div>
          </div>

          {/* Pending Orders Card */}
          <div
            className="rounded-lg sm:rounded-xl p-4 sm:p-6 shadow-sm border hover:shadow-md transition-shadow"
            style={{
              backgroundColor: isDark
                ? colors.dark.background.primary
                : colors.background.primary,
              borderColor: isDark
                ? colors.dark.border.primary
                : colors.border.primary,
              borderRadius: themeConfig.borderRadius,
            }}
          >
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1 mr-3">
                <p
                  className="text-xs sm:text-sm font-medium truncate"
                  style={{
                    color: isDark
                      ? colors.dark.text.secondary
                      : colors.text.secondary,
                  }}
                >
                  Pending Payment
                </p>
                <p
                  className="text-lg sm:text-xl lg:text-2xl font-bold mt-1 truncate"
                  style={{
                    color: isDark
                      ? colors.dark.text.primary
                      : colors.text.primary,
                  }}
                >
                  {orderStats?.pendingOrders ?? 0}
                </p>
              </div>
              <div
                className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: colors.status.warning + "20" }}
              >
                <Clock
                  size={20}
                  className="sm:w-6 sm:h-6"
                  color={colors.status.warning}
                />
              </div>
            </div>
          </div>

          {/* Processing Orders Card */}
          <div
            className="rounded-lg sm:rounded-xl p-4 sm:p-6 shadow-sm border hover:shadow-md transition-shadow"
            style={{
              backgroundColor: isDark
                ? colors.dark.background.primary
                : colors.background.primary,
              borderColor: isDark
                ? colors.dark.border.primary
                : colors.border.primary,
              borderRadius: themeConfig.borderRadius,
            }}
          >
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1 mr-3">
                <p
                  className="text-xs sm:text-sm font-medium truncate"
                  style={{
                    color: isDark
                      ? colors.dark.text.secondary
                      : colors.text.secondary,
                  }}
                >
                  Processing
                </p>
                <p
                  className="text-lg sm:text-xl lg:text-2xl font-bold mt-1 truncate"
                  style={{
                    color: isDark
                      ? colors.dark.text.primary
                      : colors.text.primary,
                  }}
                >
                  {orderStats?.processingOrders ?? 0}
                </p>
              </div>
              <div
                className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: colors.status.warning + "20" }}
              >
                <Package
                  size={20}
                  className="sm:w-6 sm:h-6"
                  color={colors.status.warning}
                />
              </div>
            </div>
          </div>

          {/* Shipped Orders Card */}
          <div
            className="rounded-lg sm:rounded-xl p-4 sm:p-6 shadow-sm border hover:shadow-md transition-shadow"
            style={{
              backgroundColor: isDark
                ? colors.dark.background.primary
                : colors.background.primary,
              borderColor: isDark
                ? colors.dark.border.primary
                : colors.border.primary,
              borderRadius: themeConfig.borderRadius,
            }}
          >
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1 mr-3">
                <p
                  className="text-xs sm:text-sm font-medium truncate"
                  style={{
                    color: isDark
                      ? colors.dark.text.secondary
                      : colors.text.secondary,
                  }}
                >
                  Shipped
                </p>
                <p
                  className="text-lg sm:text-xl lg:text-2xl font-bold mt-1 truncate"
                  style={{
                    color: isDark
                      ? colors.dark.text.primary
                      : colors.text.primary,
                  }}
                >
                  {orderStats?.shippedOrders ?? 0}
                </p>
              </div>
              <div
                className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: colors.primary.dark + "20" }}
              >
                <Truck
                  size={20}
                  className="sm:w-6 sm:h-6"
                  color={colors.primary.dark}
                />
              </div>
            </div>
          </div>

          {/* Delivered Orders Card */}
          <div
            className="rounded-lg sm:rounded-xl p-4 sm:p-6 shadow-sm border hover:shadow-md transition-shadow"
            style={{
              backgroundColor: isDark
                ? colors.dark.background.primary
                : colors.background.primary,
              borderColor: isDark
                ? colors.dark.border.primary
                : colors.border.primary,
              borderRadius: themeConfig.borderRadius,
            }}
          >
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1 mr-3">
                <p
                  className="text-xs sm:text-sm font-medium truncate"
                  style={{
                    color: isDark
                      ? colors.dark.text.secondary
                      : colors.text.secondary,
                  }}
                >
                  Delivered
                </p>
                <p
                  className="text-lg sm:text-xl lg:text-2xl font-bold mt-1 truncate"
                  style={{
                    color: isDark
                      ? colors.dark.text.primary
                      : colors.text.primary,
                  }}
                >
                  {orderStats?.deliveredOrders ?? 0}
                </p>
              </div>
              <div
                className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: colors.status.success + "20" }}
              >
                <CheckCircle
                  size={20}
                  className="sm:w-6 sm:h-6"
                  color={colors.status.success}
                />
              </div>
            </div>
          </div>

          {/* Cancelled Orders Card */}
          <div
            className="rounded-lg sm:rounded-xl p-4 sm:p-6 shadow-sm border hover:shadow-md transition-shadow"
            style={{
              backgroundColor: isDark
                ? colors.dark.background.primary
                : colors.background.primary,
              borderColor: isDark
                ? colors.dark.border.primary
                : colors.border.primary,
              borderRadius: themeConfig.borderRadius,
            }}
          >
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1 mr-3">
                <p
                  className="text-xs sm:text-sm font-medium truncate"
                  style={{
                    color: isDark
                      ? colors.dark.text.secondary
                      : colors.text.secondary,
                  }}
                >
                  Cancelled
                </p>
                <p
                  className="text-lg sm:text-xl lg:text-2xl font-bold mt-1 truncate"
                  style={{
                    color: isDark
                      ? colors.dark.text.primary
                      : colors.text.primary,
                  }}
                >
                  {orderStats?.cancelledOrders ?? 0}
                </p>
              </div>
              <div
                className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: colors.status.error + "20" }}
              >
                <XCircle
                  size={20}
                  className="sm:w-6 sm:h-6"
                  color={colors.status.error}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div>
        <h2
          className="text-lg sm:text-xl font-semibold mb-4 sm:mb-6"
          style={{
            color: isDark ? colors.dark.text.primary : colors.text.primary,
          }}
        >
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-6">
          {quickLinks.map((link, index) => (
            <Link
              key={index}
              to={link.path}
              className="rounded-lg sm:rounded-xl p-4 sm:p-6 shadow-sm border hover:shadow-md transition-all duration-200 group"
              style={{
                backgroundColor: isDark
                  ? colors.dark.background.primary
                  : colors.background.primary,
                borderColor: isDark
                  ? colors.dark.border.primary
                  : colors.border.primary,
                borderRadius: themeConfig.borderRadius,
              }}
            >
              <div className="flex items-center justify-between mb-3 sm:mb-4">
                <div
                  className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: link.color + "20" }}
                >
                  <link.icon
                    size={20}
                    className="sm:w-6 sm:h-6"
                    color={link.color}
                  />
                </div>
                <ArrowRight
                  size={16}
                  className="sm:w-5 sm:h-5 transition-colors flex-shrink-0"
                  style={{
                    color: isDark ? colors.dark.text.muted : colors.text.muted,
                  }}
                />
              </div>
              <h3
                className="text-base sm:text-lg font-semibold mb-1 sm:mb-2 truncate"
                style={{
                  color: isDark
                    ? colors.dark.text.primary
                    : colors.text.primary,
                }}
              >
                {link.title}
              </h3>
              <p
                className="text-xs sm:text-sm line-clamp-2"
                style={{
                  color: isDark
                    ? colors.dark.text.secondary
                    : colors.text.secondary,
                }}
              >
                {link.description}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};
