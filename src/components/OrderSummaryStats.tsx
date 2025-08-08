import React from "react";
import {
  Package,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Calculator,
  Percent,
  ShoppingCart,
  Target,
} from "lucide-react";

interface OrderItem {
  productId: {
    name: string;
    productCode: string;
    images: Array<{ url: string }>;
  } | null;
  productSnapshot: {
    productCode: string;
    name: string;
    description: string;
    images: Array<{ url: string; publicId?: string }>;
    categoryId?: string;
    subcategoryId?: string;
    brandName: string;
    youtubeLink: string;
    basePrice: number;
    profitMarginPercentage: number;
    discountPercentage: number;
    calculatedOriginalPrice: number;
  };
  quantity: number;
  price: number;
  offerPrice: number;
}

interface OrderSummaryStatsProps {
  items: OrderItem[];
  orderId: string;
  orderTotal: number;
  packagingPrice?: number;
}

const OrderSummaryStats: React.FC<OrderSummaryStatsProps> = ({
  items,
  orderId,
  orderTotal,
  packagingPrice = 0,
}) => {
  const formatCurrency = (amount: number) => {
    return `₹${new Intl.NumberFormat("en-IN").format(amount)}`;
  };

  // Calculate comprehensive statistics
  const stats = React.useMemo(() => {
    const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
    const totalOriginalPrice = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const totalOfferPrice = items.reduce(
      (sum, item) => sum + item.offerPrice * item.quantity,
      0
    );
    const totalSavings = totalOriginalPrice - totalOfferPrice;
    const totalBaseCost = items.reduce((sum, item) => {
      const basePrice = item.productSnapshot.basePrice || item.offerPrice * 0.6;
      return sum + basePrice * item.quantity;
    }, 0);
    const totalProfit = totalOfferPrice - totalBaseCost;
    const averageDiscountPercent =
      totalOriginalPrice > 0
        ? Math.round((totalSavings / totalOriginalPrice) * 100)
        : 0;
    const profitMarginPercent =
      totalOfferPrice > 0
        ? Math.round((totalProfit / totalOfferPrice) * 100)
        : 0;
    const finalOrderTotal = totalOfferPrice + packagingPrice;

    return {
      totalQuantity,
      totalOriginalPrice,
      totalOfferPrice,
      totalSavings,
      totalBaseCost,
      totalProfit,
      averageDiscountPercent,
      profitMarginPercent,
      finalOrderTotal,
      uniqueProducts: items.length,
      packagingPrice,
    };
  }, [items, packagingPrice]);

  return (
    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl p-6 border border-blue-200 dark:border-blue-800">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center">
          <Calculator className="h-6 w-6 mr-2 text-blue-600" />
          Order Financial Summary
        </h3>
        <div className="text-sm text-gray-500 dark:text-gray-400">
          Order #{orderId}
        </div>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {/* Total Items */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Total Items
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {stats.totalQuantity}
              </p>
            </div>
            <Package className="h-8 w-8 text-blue-600" />
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            {stats.uniqueProducts} unique products
          </p>
        </div>

        {/* Original Value */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Original Value
              </p>
              <p className="text-2xl font-bold text-gray-600 dark:text-gray-300 line-through">
                {formatCurrency(stats.totalOriginalPrice)}
              </p>
            </div>
            <TrendingDown className="h-8 w-8 text-red-500" />
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Before discounts
          </p>
        </div>

        {/* Offer Value */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Offer Value
              </p>
              <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                {formatCurrency(stats.totalOfferPrice)}
              </p>
            </div>
            <Target className="h-8 w-8 text-green-600" />
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            After discounts
          </p>
        </div>

        {/* Total Savings */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Customer Savings
              </p>
              <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                {formatCurrency(stats.totalSavings)}
              </p>
            </div>
            <TrendingUp className="h-8 w-8 text-orange-600" />
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            {stats.averageDiscountPercent}% average discount
          </p>
        </div>
      </div>

      {/* Financial Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Customer View */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <ShoppingCart className="h-5 w-5 mr-2 text-blue-600" />
            Customer Billing
          </h4>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400">
                Items Subtotal:
              </span>
              <span className="font-semibold text-gray-900 dark:text-white">
                {formatCurrency(stats.totalOfferPrice)}
              </span>
            </div>
            {stats.packagingPrice > 0 && (
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400">
                  Packaging & Handling:
                </span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {formatCurrency(stats.packagingPrice)}
                </span>
              </div>
            )}
            <div className="border-t border-gray-200 dark:border-gray-600 pt-2 flex justify-between items-center">
              <span className="text-lg font-bold text-gray-900 dark:text-white">
                Final Total:
              </span>
              <span className="text-xl font-bold text-blue-600 dark:text-blue-400">
                {formatCurrency(stats.finalOrderTotal)}
              </span>
            </div>
            <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded-lg border border-green-200 dark:border-green-800">
              <div className="flex justify-between items-center">
                <span className="text-green-800 dark:text-green-300 font-medium">
                  Total Saved:
                </span>
                <span className="text-green-800 dark:text-green-300 font-bold">
                  {formatCurrency(stats.totalSavings)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Admin Profit View */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <DollarSign className="h-5 w-5 mr-2 text-green-600" />
            Business Analytics
          </h4>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400">
                Total Base Cost:
              </span>
              <span className="font-semibold text-gray-900 dark:text-white">
                {formatCurrency(stats.totalBaseCost)}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400">
                Revenue (Items):
              </span>
              <span className="font-semibold text-gray-900 dark:text-white">
                {formatCurrency(stats.totalOfferPrice)}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400">
                Gross Profit:
              </span>
              <span className="font-semibold text-green-600 dark:text-green-400">
                {formatCurrency(stats.totalProfit)}
              </span>
            </div>
            <div className="border-t border-gray-200 dark:border-gray-600 pt-2">
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-600 dark:text-gray-400">
                  Profit Margin:
                </span>
                <span className="font-bold text-green-600 dark:text-green-400">
                  {stats.profitMarginPercent}%
                </span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div
                  className="bg-green-600 h-2 rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.min(stats.profitMarginPercent, 100)}%`,
                  }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="text-center bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
          <div className="text-lg font-bold text-blue-600 dark:text-blue-400">
            {stats.averageDiscountPercent}%
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">
            Avg Discount
          </div>
        </div>
        <div className="text-center bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
          <div className="text-lg font-bold text-green-600 dark:text-green-400">
            {stats.profitMarginPercent}%
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">
            Profit Margin
          </div>
        </div>
        <div className="text-center bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
          <div className="text-lg font-bold text-purple-600 dark:text-purple-400">
            {formatCurrency(
              Math.round(stats.totalOfferPrice / stats.totalQuantity)
            )}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">
            Avg Item Price
          </div>
        </div>
        <div className="text-center bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
          <div className="text-lg font-bold text-indigo-600 dark:text-indigo-400">
            {Math.round((stats.totalQuantity / stats.uniqueProducts) * 10) / 10}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">
            Avg Qty/Product
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderSummaryStats;
