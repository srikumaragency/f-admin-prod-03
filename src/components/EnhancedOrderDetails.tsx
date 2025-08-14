import React, { useState } from "react";
import {
  Package,
  ShoppingCart,
  Tag,
  DollarSign,
  Image as ImageIcon,
  ExternalLink,
  Info,
  Barcode,
  Building,
  Play,
  Eye,
  X,
  Copy,
  Check,
} from "lucide-react";
import { colors } from "../theme/colors";

interface ProductSnapshot {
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
}

interface OrderItem {
  productId: {
    _id?: string;
    name: string;
    productCode: string;
    images: Array<{ url: string }>;
  } | null;
  productSnapshot: ProductSnapshot;
  quantity: number;
  price: number;
  offerPrice: number;
}

interface EnhancedOrderDetailsProps {
  items: OrderItem[];
  orderId: string;
}

const EnhancedOrderDetails: React.FC<EnhancedOrderDetailsProps> = ({
  items,
  orderId,
}) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const formatCurrency = (amount: number) => {
    return `₹${new Intl.NumberFormat("en-IN").format(amount)}`;
  };

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCode(type);
      setTimeout(() => setCopiedCode(null), 2000);
    } catch (err) {
      console.error("Failed to copy: ", err);
    }
  };

  const openYouTubeLink = (link: string) => {
    if (link) {
      window.open(link, "_blank", "noopener,noreferrer");
    }
  };

  const calculateItemTotal = (item: OrderItem) => {
    return item.offerPrice * item.quantity;
  };

  const calculateItemSavings = (item: OrderItem) => {
    return (item.price - item.offerPrice) * item.quantity;
  };

  const calculateItemProfit = (item: OrderItem) => {
    const basePrice = item.productSnapshot.basePrice || item.offerPrice * 0.6;
    return (item.offerPrice - basePrice) * item.quantity;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center">
          <Package className="h-6 w-6 mr-2 text-blue-600" />
          Order Items Details
        </h3>
        <div className="text-sm text-gray-500 dark:text-gray-400">
          {items.length} item{items.length !== 1 ? "s" : ""} • Order #{orderId}
        </div>
      </div>

      <div className="space-y-4">
        {items.map((item, index) => {
          const product = item.productSnapshot;
          const currentProduct = item.productId;
          const itemTotal = calculateItemTotal(item);
          const itemSavings = calculateItemSavings(item);
          const itemProfit = calculateItemProfit(item);

          return (
            <div
              key={index}
              className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow"
            >
              {/* Product Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    {product.name ||
                      currentProduct?.name ||
                      "Product Name Not Available"}
                  </h4>

                  {/* Product Code - Very Prominent */}
                  <div className="flex items-center space-x-2 mb-3">
                    <div className="flex items-center bg-blue-50 dark:bg-blue-900/20 px-3 py-2 rounded-lg border border-blue-200 dark:border-blue-800">
                      <Barcode className="h-4 w-4 text-blue-600 dark:text-blue-400 mr-2" />
                      <span className="font-mono text-sm font-semibold text-blue-800 dark:text-blue-300">
                        {product.productCode ||
                          currentProduct?.productCode ||
                          "N/A"}
                      </span>
                      <button
                        onClick={() =>
                          copyToClipboard(
                            product.productCode ||
                              currentProduct?.productCode ||
                              "",
                            `code-${index}`
                          )
                        }
                        className="ml-2 p-1 hover:bg-blue-100 dark:hover:bg-blue-800 rounded"
                        title="Copy product code"
                      >
                        {copiedCode === `code-${index}` ? (
                          <Check className="h-3 w-3 text-green-600" />
                        ) : (
                          <Copy className="h-3 w-3 text-blue-600 dark:text-blue-400" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Brand Name */}
                  {product.brandName && (
                    <div className="flex items-center mb-2">
                      <Building className="h-4 w-4 text-gray-500 mr-2" />
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Brand: {product.brandName}
                      </span>
                    </div>
                  )}
                </div>

                {/* Quantity Badge */}
                <div className="bg-green-50 dark:bg-green-900/20 px-4 py-2 rounded-lg border border-green-200 dark:border-green-800">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-800 dark:text-green-300">
                      {item.quantity}
                    </div>
                    <div className="text-xs text-green-600 dark:text-green-400 font-medium">
                      QTY
                    </div>
                  </div>
                </div>
              </div>

              {/* Product Images */}
              <div className="mb-4">
                <div className="flex items-center mb-2">
                  <ImageIcon className="h-4 w-4 text-gray-500 mr-2" />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Product Images
                  </span>
                </div>
                <div className="flex space-x-2 overflow-x-auto pb-2">
                  {(product.images || currentProduct?.images || []).map(
                    (image, imgIndex) => (
                      <img
                        key={imgIndex}
                        src={image.url}
                        alt={`${product.name} - Image ${imgIndex + 1}`}
                        className="w-20 h-20 object-cover rounded-lg border border-gray-200 dark:border-gray-600 cursor-pointer hover:opacity-80 transition-opacity flex-shrink-0"
                        onClick={() => setSelectedImage(image.url)}
                        title="Click to enlarge"
                      />
                    )
                  )}
                  {(!product.images || product.images.length === 0) &&
                    (!currentProduct?.images ||
                      currentProduct.images.length === 0) && (
                      <div className="w-20 h-20 bg-gray-100 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600 flex items-center justify-center">
                        <ImageIcon className="h-8 w-8 text-gray-400" />
                      </div>
                    )}
                </div>
              </div>

              {/* Product Description */}
              {product.description && (
                <div className="mb-4">
                  <div className="flex items-center mb-2">
                    <Info className="h-4 w-4 text-gray-500 mr-2" />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Description
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                    {product.description}
                  </p>
                </div>
              )}

              {/* YouTube Link */}
              {product.youtubeLink && (
                <div className="mb-4">
                  <button
                    onClick={() => openYouTubeLink(product.youtubeLink)}
                    className="flex items-center space-x-2 text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-lg border border-red-200 dark:border-red-800 hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
                  >
                    <Play className="h-4 w-4" />
                    <span className="text-sm font-medium">
                      Watch Product Video
                    </span>
                    <ExternalLink className="h-3 w-3" />
                  </button>
                </div>
              )}

              {/* Pricing Details - Very Clear */}
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <div className="flex items-center mb-3">
                  <DollarSign className="h-4 w-4 text-gray-500 mr-2" />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Pricing Breakdown
                  </span>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {/* Original Price */}
                  <div className="text-center">
                    <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                      Original Price
                    </div>
                    <div className="text-sm font-semibold text-gray-600 dark:text-gray-300 line-through">
                      {formatCurrency(item.price)}
                    </div>
                  </div>

                  {/* Offer Price */}
                  <div className="text-center">
                    <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                      Offer Price
                    </div>
                    <div className="text-sm font-bold text-green-600 dark:text-green-400">
                      {formatCurrency(item.offerPrice)}
                    </div>
                  </div>

                  {/* Item Total */}
                  <div className="text-center">
                    <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                      Item Total
                    </div>
                    <div className="text-sm font-bold text-blue-600 dark:text-blue-400">
                      {formatCurrency(itemTotal)}
                    </div>
                  </div>

                  {/* Savings */}
                  <div className="text-center">
                    <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                      You Saved
                    </div>
                    <div className="text-sm font-bold text-orange-600 dark:text-orange-400">
                      {formatCurrency(itemSavings)}
                    </div>
                  </div>
                </div>

                {/* Additional Pricing Info */}
                <div className="mt-4 pt-3 border-t border-gray-200 dark:border-gray-600">
                  <div className="grid grid-cols-3 gap-4 text-xs">
                    <div className="text-center">
                      <div className="text-gray-500 dark:text-gray-400">
                        Base Cost
                      </div>
                      <div className="font-medium text-gray-700 dark:text-gray-300">
                        {formatCurrency(
                          product.basePrice || item.offerPrice * 0.6
                        )}
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-gray-500 dark:text-gray-400">
                        Profit Margin
                      </div>
                      <div className="font-medium text-gray-700 dark:text-gray-300">
                        {product.profitMarginPercentage || 70}%
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-gray-500 dark:text-gray-400">
                        Discount
                      </div>
                      <div className="font-medium text-gray-700 dark:text-gray-300">
                        {product.discountPercentage || 80}%
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Admin Profit Info */}
              <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-blue-800 dark:text-blue-300">
                    Estimated Profit from this item:
                  </span>
                  <span className="text-sm font-bold text-blue-900 dark:text-blue-200">
                    {formatCurrency(itemProfit)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Image Modal */}
      {selectedImage && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50">
          <div className="relative max-w-4xl max-h-full">
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute top-4 right-4 text-white hover:text-gray-300 bg-black bg-opacity-50 rounded-full p-2"
            >
              <X className="h-6 w-6" />
            </button>
            <img
              src={selectedImage}
              alt="Product Image"
              className="max-w-full max-h-full object-contain rounded-lg"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default EnhancedOrderDetails;
