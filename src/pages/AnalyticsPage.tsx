import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  TrendingUp,
  DollarSign,
  Calendar,
  BarChart3,
  RefreshCw,
  ShoppingCart,
} from "lucide-react";
import api from "../utils/api";
import { colors } from "../theme/colors";
import { useTheme } from "../hooks/useTheme";

interface ProfitAnalytics {
  totalStats: {
    totalProfit: number;
    totalOrders: number;
    totalRevenue: number;
  };
  weeklyStats: {
    weeklyProfit: number;
    weeklyOrders: number;
    weeklyRevenue: number;
  };
  todayStats: {
    todayProfit: number;
    todayOrders: number;
    todayRevenue: number;
  };
  dailyProfits: Array<{
    _id: { year: number; month: number; day: number };
    dailyProfit: number;
    dailyOrders: number;
    dailyRevenue: number;
  }>;
}

// Removed unused interfaces - keeping only ProfitAnalytics

const calculateProfitAnalytics = async (): Promise<ProfitAnalytics> => {
  try {
    // Fetch all orders directly - set high limit to get all orders for analytics
    const response = await api.get("/orders/all?limit=10000");
    console.log("Orders response for analytics calculation:", response.data);

    let orders = [];

    // Handle the correct response structure from getAllOrders controller
    console.log(
      "Response data structure:",
      typeof response.data,
      response.data
    );

    if (
      response.data.success &&
      response.data.data &&
      response.data.data.orders &&
      Array.isArray(response.data.data.orders)
    ) {
      orders = response.data.data.orders;
    } else if (response.data.data && Array.isArray(response.data.data)) {
      orders = response.data.data;
    } else if (Array.isArray(response.data)) {
      orders = response.data;
    } else {
      console.log("Orders data is not an array. Structure:", response.data);
      console.log("Using mock data for analytics");
      return {
        totalStats: { totalProfit: 0, totalOrders: 0, totalRevenue: 0 },
        weeklyStats: { weeklyProfit: 0, weeklyOrders: 0, weeklyRevenue: 0 },
        todayStats: { todayProfit: 0, todayOrders: 0, todayRevenue: 0 },
        dailyProfits: [],
      };
    }

    console.log("Orders array length:", orders.length);

    // Filter only paid orders for profit calculation
    const paidOrders = orders.filter((order) => order.paymentStatus === "paid");
    console.log(
      `Found ${paidOrders.length} paid orders out of ${orders.length} total orders`
    );

    // Calculate date ranges
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    // Calculate total stats
    const totalStats = {
      totalProfit: paidOrders.reduce(
        (sum, order) => sum + (order.orderSummary?.totalProfit || 0),
        0
      ),
      totalOrders: paidOrders.length,
      totalRevenue: paidOrders.reduce(
        (sum, order) => sum + (order.orderSummary?.totalOfferPrice || 0),
        0
      ),
    };

    // Calculate weekly stats (last 7 days)
    const weeklyOrders = paidOrders.filter(
      (order) => new Date(order.createdAt) >= sevenDaysAgo
    );
    const weeklyStats = {
      weeklyProfit: weeklyOrders.reduce(
        (sum, order) => sum + (order.orderSummary?.totalProfit || 0),
        0
      ),
      weeklyOrders: weeklyOrders.length,
      weeklyRevenue: weeklyOrders.reduce(
        (sum, order) => sum + (order.orderSummary?.totalOfferPrice || 0),
        0
      ),
    };

    // Calculate today's stats
    const todayOrders = paidOrders.filter((order) => {
      const orderDate = new Date(order.createdAt);
      return orderDate >= today;
    });
    const todayStats = {
      todayProfit: todayOrders.reduce(
        (sum, order) => sum + (order.orderSummary?.totalProfit || 0),
        0
      ),
      todayOrders: todayOrders.length,
      todayRevenue: todayOrders.reduce(
        (sum, order) => sum + (order.orderSummary?.totalOfferPrice || 0),
        0
      ),
    };

    // Calculate daily profits for last 30 days
    const dailyProfitsMap = {};
    const recentOrders = paidOrders.filter(
      (order) => new Date(order.createdAt) >= thirtyDaysAgo
    );

    recentOrders.forEach((order) => {
      const orderDate = new Date(order.createdAt);
      const dateKey = `${orderDate.getFullYear()}-${
        orderDate.getMonth() + 1
      }-${orderDate.getDate()}`;

      if (!dailyProfitsMap[dateKey]) {
        dailyProfitsMap[dateKey] = {
          _id: {
            year: orderDate.getFullYear(),
            month: orderDate.getMonth() + 1,
            day: orderDate.getDate(),
          },
          dailyProfit: 0,
          dailyOrders: 0,
          dailyRevenue: 0,
        };
      }

      dailyProfitsMap[dateKey].dailyProfit +=
        order.orderSummary?.totalProfit || 0;
      dailyProfitsMap[dateKey].dailyOrders += 1;
      dailyProfitsMap[dateKey].dailyRevenue +=
        order.orderSummary?.totalOfferPrice || 0;
    });

    const dailyProfits = Object.values(dailyProfitsMap).sort((a, b) => {
      const dateA = new Date(a._id.year, a._id.month - 1, a._id.day);
      const dateB = new Date(b._id.year, b._id.month - 1, b._id.day);
      return dateA.getTime() - dateB.getTime();
    });

    const analytics = {
      totalStats,
      weeklyStats,
      todayStats,
      dailyProfits,
    };

    console.log("Calculated analytics from orders:", analytics);
    return analytics;
  } catch (error) {
    console.error("Failed to calculate analytics from orders:", error);
    return {
      totalStats: { totalProfit: 0, totalOrders: 0, totalRevenue: 0 },
      weeklyStats: { weeklyProfit: 0, weeklyOrders: 0, weeklyRevenue: 0 },
      todayStats: { todayProfit: 0, todayOrders: 0, todayRevenue: 0 },
      dailyProfits: [],
    };
  }
};

// Removed custom range and top products - only keeping simple profit analytics

export const AnalyticsPage: React.FC = () => {
  const { isDark } = useTheme();
  const {
    data: analytics,
    isLoading: analyticsLoading,
    error: analyticsError,
    refetch: refetchAnalytics,
  } = useQuery({
    queryKey: ["profit-analytics"],
    queryFn: calculateProfitAnalytics,
    refetchOnWindowFocus: false,
    retry: 2,
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateObj: {
    year: number;
    month: number;
    day: number;
  }) => {
    return `${dateObj.day}/${dateObj.month}/${dateObj.year}`;
  };

  if (analyticsLoading) {
    return (
      <div className="space-y-6 px-2 sm:px-0">
        <div>
          <h1
            className="text-2xl sm:text-3xl font-bold"
            style={{
              color: isDark ? colors.dark.text.primary : colors.text.primary,
            }}
          >
            Sales & Analytics
          </h1>
          <p
            className="mt-1 sm:mt-2 text-sm sm:text-base"
            style={{
              color: isDark
                ? colors.dark.text.secondary
                : colors.text.secondary,
            }}
          >
            Loading analytics data...
          </p>
        </div>
        <div className="flex items-center justify-center min-h-64">
          <div
            className="animate-spin rounded-full h-8 w-8 border-b-2"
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

  if (analyticsError) {
    return (
      <div className="space-y-6 px-2 sm:px-0">
        <div>
          <h1
            className="text-2xl sm:text-3xl font-bold"
            style={{
              color: isDark ? colors.dark.text.primary : colors.text.primary,
            }}
          >
            Sales & Analytics
          </h1>
        </div>
        <div className="text-center p-8 bg-red-50 dark:bg-red-900/20 rounded-lg">
          <div className="text-red-600 dark:text-red-400 mb-4">
            <BarChart3 size={48} className="mx-auto mb-2" />
            <h3 className="text-lg font-semibold">
              Failed to load analytics data
            </h3>
            <p className="text-sm mt-1">Please try again later</p>
          </div>
          <button
            onClick={() => refetchAnalytics()}
            className="px-4 py-2 bg-red-600  rounded-lg hover:bg-red-700 transition-colors"
            style={{ color: colors.text.inverse }}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      title: "Today's Profit",
      value: formatCurrency(analytics?.todayStats.todayProfit || 0),
      subtitle: `${analytics?.todayStats.todayOrders || 0} orders today`,
      icon: TrendingUp,
      color: colors.status.success,
      bgColor: colors.status.success + "20",
    },
    {
      title: "Today's Revenue",
      value: formatCurrency(analytics?.todayStats.todayRevenue || 0),
      subtitle: `Total sales value today`,
      icon: DollarSign,
      color: colors.status.info,
      bgColor: colors.status.info + "20",
    },
    {
      title: "Weekly Profit (Last 7 Days)",
      value: formatCurrency(analytics?.weeklyStats.weeklyProfit || 0),
      subtitle: `${analytics?.weeklyStats.weeklyOrders || 0} orders this week`,
      icon: Calendar,
      color: colors.primary.medium,
      bgColor: colors.primary.medium + "20",
    },
    {
      title: "Weekly Revenue (Last 7 Days)",
      value: formatCurrency(analytics?.weeklyStats.weeklyRevenue || 0),
      subtitle: `Total sales value this week`,
      icon: Calendar,
      color: colors.primary.light,
      bgColor: colors.primary.light + "20",
    },
    {
      title: "Overall Total Profit",
      value: formatCurrency(analytics?.totalStats.totalProfit || 0),
      subtitle: `${analytics?.totalStats.totalOrders || 0} total paid orders`,
      icon: TrendingUp,
      color: colors.primary.dark,
      bgColor: colors.primary.dark + "20",
    },
    {
      title: "Overall Total Revenue",
      value: formatCurrency(analytics?.totalStats.totalRevenue || 0),
      subtitle: `Total sales value all time`,
      icon: DollarSign,
      color: colors.status.warning,
      bgColor: colors.status.warning + "20",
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
            Sales & Analytics
          </h1>
          <p
            className="mt-1 sm:mt-2 text-sm sm:text-base"
            style={{
              color: isDark
                ? colors.dark.text.secondary
                : colors.text.secondary,
            }}
          >
            Track your profit and sales performance (only paid orders)
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => refetchAnalytics()}
            className="flex items-center gap-2 px-4 py-2 rounded-lg transition-colors hover:opacity-80"
            style={{
              backgroundColor: isDark
                ? colors.dark.background.accent
                : colors.neutral.gray[100],
              color: isDark
                ? colors.dark.text.secondary
                : colors.text.secondary,
            }}
            disabled={analyticsLoading}
          >
            <RefreshCw
              size={16}
              className={analyticsLoading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>
      </div>

      {/* Profit & Revenue Stats Cards - 6 cards total */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-4 lg:gap-6">
        {statCards.map((stat, index) => (
          <div
            key={index}
            className="rounded-xl p-6 shadow-sm border hover:shadow-md transition-shadow"
            style={{
              backgroundColor: isDark
                ? colors.dark.background.primary
                : colors.background.primary,
              borderColor: isDark
                ? colors.dark.border.primary
                : colors.border.primary,
            }}
          >
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1 mr-3">
                <p
                  className="text-sm font-medium truncate"
                  style={{
                    color: isDark
                      ? colors.dark.text.secondary
                      : colors.text.secondary,
                  }}
                >
                  {stat.title}
                </p>
                <p
                  className="text-2xl font-bold mt-1 truncate"
                  style={{
                    color: isDark
                      ? colors.dark.text.primary
                      : colors.text.primary,
                  }}
                >
                  {stat.value}
                </p>
                <p
                  className="text-xs mt-1"
                  style={{
                    color: isDark ? colors.dark.text.muted : colors.text.muted,
                  }}
                >
                  {stat.subtitle}
                </p>
              </div>
              <div
                className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: stat.bgColor }}
              >
                <stat.icon size={24} color={stat.color} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
