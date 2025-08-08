import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "react-toastify";
import {
  Package,
  Search,
  Eye,
  MapPin,
  Phone,
  User,
  Calendar,
  DollarSign,
  Receipt,
  Download,
  ImageIcon,
  Truck,
  Clock,
  CheckCircle,
  AlertCircle,
  FileText,
} from "lucide-react";
import api from "../utils/api";

interface TrackingOrder {
  orderId: string;
  orderStatus: string;
  paymentStatus: string;
  customerDetails: {
    name: string;
    phoneNumber: string;
    whatsappNumber: string;
    address: {
      street: string;
      district: string;
      state: string;
      pincode: string;
    };
  };
  items: Array<{
    productId: {
      name: string;
      images: Array<{ url: string }>;
    } | null;
    quantity: number;
    offerPrice: number;
  }>;
  orderSummary: {
    totalItems: number;
    totalOfferPrice: number;
    totalSavings: number;
  };
  trackingInfo: {
    estimatedDelivery?: string;
    trackingNumber?: string;
    courierPartner?: string;
  };
  deliveryDetails?: {
    deliveryImage?: string;
    deliveryImageUploadedAt?: string;
    deliveryNotes?: string;
  };
  invoice?: {
    invoiceNumber?: string;
    invoiceUrl?: string;
    generatedAt?: string;
  };
  createdAt: string;
  updatedAt: string;
}

const fetchOrderTracking = async (params: {
  orderId: string;
  phoneNumber: string;
}): Promise<{ data: TrackingOrder }> => {
  const response = await api.get(`/orders/${params.orderId}`);
  return response.data;
};

const getInvoicePDF = async (orderId: string, phoneNumber: string) => {
  const response = await api.get(
    `/orders/${orderId}/invoice?phone=${phoneNumber}`,
    {
      responseType: "blob",
    }
  );
  return response.data;
};

const TrackOrderPage: React.FC = () => {
  const [orderId, setOrderId] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [showTrackingForm, setShowTrackingForm] = useState(true);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [invoiceData, setInvoiceData] = useState<any>(null);

  const {
    data: orderData,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["track-order", orderId, phoneNumber],
    queryFn: () => fetchOrderTracking({ orderId, phoneNumber }),
    enabled: false, // Only run when manually triggered
  });

  const handleTrackOrder = () => {
    if (!orderId.trim() || !phoneNumber.trim()) {
      toast.error("Please enter both Order ID and Phone Number");
      return;
    }
    setShowTrackingForm(false);
    refetch();
  };

  const handleViewInvoice = async () => {
    if (!orderData?.data.invoice?.invoiceNumber) {
      toast.error("Invoice not available for this order");
      return;
    }

    try {
      toast.info("Loading invoice...");
      const blob = await getInvoicePDF(orderId, phoneNumber);

      // Create blob URL and open in new tab
      const pdfUrl = window.URL.createObjectURL(
        new Blob([blob], { type: "application/pdf" })
      );

      const newWindow = window.open(pdfUrl, "_blank");
      if (!newWindow) {
        window.URL.revokeObjectURL(pdfUrl);
        toast.error("Please allow popups to view the invoice");
        return;
      }

      // Clean up the object URL after a delay
      setTimeout(() => {
        window.URL.revokeObjectURL(pdfUrl);
      }, 30000);

      toast.success("Invoice opened in new tab");
    } catch (error: any) {
      console.error("Error loading invoice:", error);
      toast.error(error.response?.data?.message || "Failed to load invoice");
    }
  };

  const handleDownloadInvoice = async () => {
    if (!orderData?.data.invoice?.invoiceNumber) {
      toast.error("Invoice not available for this order");
      return;
    }

    try {
      toast.info("Downloading invoice...");
      const blob = await getInvoicePDF(orderId, phoneNumber);

      // Create blob and download
      const pdfBlob = new Blob([blob], { type: "application/pdf" });
      const pdfUrl = window.URL.createObjectURL(pdfBlob);

      const a = document.createElement("a");
      a.href = pdfUrl;
      a.download = `invoice-${orderData.data.orderId}.pdf`;
      a.style.display = "none";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      // Clean up the object URL
      window.URL.revokeObjectURL(pdfUrl);
      toast.success("Invoice download started");
    } catch (error: any) {
      console.error("Error downloading invoice:", error);
      toast.error(
        error.response?.data?.message || "Failed to download invoice"
      );
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case "paid":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
      case "pending":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300";
      case "failed":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300";
      case "refunded":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300";
    }
  };

  const getOrderStatusColor = (status: string) => {
    switch (status) {
      case "delivered":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
      case "shipped":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300";
      case "processing":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300";
      case "confirmed":
        return "bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-300";
      case "placed":
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300";
      case "cancelled":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300";
    }
  };

  const formatCurrency = (amount: number) => {
    return `Rs ${new Intl.NumberFormat("en-IN").format(amount)}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getOrderStatusIcon = (status: string) => {
    switch (status) {
      case "delivered":
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case "shipped":
        return <Truck className="h-5 w-5 text-blue-600" />;
      case "processing":
        return <Package className="h-5 w-5 text-purple-600" />;
      case "confirmed":
        return <CheckCircle className="h-5 w-5 text-indigo-600" />;
      case "placed":
        return <Clock className="h-5 w-5" style={{ color: colors.text.secondary }} />;
      case "cancelled":
        return <AlertCircle className="h-5 w-5 text-red-600" />;
      default:
        return <Package className="h-5 w-5" style={{ color: colors.text.secondary }} />;
    }
  };

  return (
    <div className="min-h-screen  dark:bg-gray-900 py-8" style={{ backgroundColor: colors.background.secondary }}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold  dark:text-white mb-2" style={{ color: colors.text.primary }}>
            Track Your Order
          </h1>
          <p className="dark:text-gray-400" style={{ color: colors.text.secondary }}>
            Enter your order details to track the status and view invoice
          </p>
        </div>

        {/* Tracking Form */}
        {showTrackingForm && (
          <div className="dark:bg-gray-800 rounded-lg shadow-sm border  dark:border-gray-700 p-6 mb-8" style={{ borderColor: colors.border.primary }} style={{ backgroundColor: colors.background.primary }}>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium  dark:text-gray-300 mb-2" style={{ color: colors.text.secondary }}>
                  Order ID *
                </label>
                <input
                  type="text"
                  value={orderId}
                  onChange={(e) => setOrderId(e.target.value.toUpperCase())}
                  placeholder="Enter your Order ID (e.g., ORD17023456789123)"
                  className="w-full px-4 py-3 border  dark:border-gray-600 rounded-lg focus:ring-2  focus:border-transparent  dark:bg-gray-700  dark:text-white" focus:style={{ boxShadow: `0 0 0 3px ${colors.focus.ring}40` }} style={{ borderColor: colors.border.secondary }} style={{ color: colors.text.primary }} style={{ backgroundColor: colors.background.primary }}
                />
              </div>

              <div>
                <label className="block text-sm font-medium  dark:text-gray-300 mb-2" style={{ color: colors.text.secondary }}>
                  Phone Number *
                </label>
                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="Enter your registered phone number"
                  className="w-full px-4 py-3 border  dark:border-gray-600 rounded-lg focus:ring-2  focus:border-transparent  dark:bg-gray-700  dark:text-white" focus:style={{ boxShadow: `0 0 0 3px ${colors.focus.ring}40` }} style={{ borderColor: colors.border.secondary }} style={{ color: colors.text.primary }} style={{ backgroundColor: colors.background.primary }}
                />
              </div>

              <button
                onClick={handleTrackOrder}
                disabled={isLoading}
                className="w-full px-6 py-3 bg-blue-600  rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center" style={{ color: colors.text.inverse }}
              >
                {isLoading ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                ) : (
                  <Search className="h-5 w-5 mr-2" />
                )}
                Track Order
              </button>
            </div>
          </div>
        )}

        {/* Loading State */}
        {isLoading && !showTrackingForm && (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-2  dark:text-gray-400" style={{ color: colors.text.secondary }}>
              Loading order details...
            </span>
          </div>
        )}

        {/* Error State */}
        {error && !showTrackingForm && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6 mb-8">
            <div className="flex items-center">
              <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
              <span className="text-red-700 dark:text-red-300">
                Order not found or phone number doesn't match. Please check your
                details and try again.
              </span>
            </div>
            <button
              onClick={() => setShowTrackingForm(true)}
              className="mt-4 px-4 py-2 bg-red-600  rounded-lg hover:bg-red-700" style={{ color: colors.text.inverse }}
            >
              Try Again
            </button>
          </div>
        )}

        {/* Order Details */}
        {orderData && !isLoading && !error && (
          <div className="space-y-6">
            {/* Order Status Card */}
            <div className="dark:bg-gray-800 rounded-lg shadow-sm border  dark:border-gray-700 p-6" style={{ borderColor: colors.border.primary }} style={{ backgroundColor: colors.background.primary }}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold  dark:text-white" style={{ color: colors.text.primary }}>
                  Order #{orderData.data.orderId}
                </h2>
                <button
                  onClick={() => setShowTrackingForm(true)}
                  className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 text-sm"
                >
                  Track Another Order
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center">
                  {getOrderStatusIcon(orderData.data.orderStatus)}
                  <div className="ml-3">
                    <p className="text-sm  dark:text-gray-400" style={{ color: colors.text.muted }}>
                      Order Status
                    </p>
                    <p
                      className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getOrderStatusColor(
                        orderData.data.orderStatus
                      )}`}
                    >
                      {orderData.data.orderStatus.toUpperCase()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center">
                  <DollarSign className="h-5 w-5 text-green-600" />
                  <div className="ml-3">
                    <p className="text-sm  dark:text-gray-400" style={{ color: colors.text.muted }}>
                      Payment Status
                    </p>
                    <p
                      className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getPaymentStatusColor(
                        orderData.data.paymentStatus
                      )}`}
                    >
                      {orderData.data.paymentStatus.toUpperCase()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center">
                  <Calendar className="h-5 w-5 text-blue-600" />
                  <div className="ml-3">
                    <p className="text-sm  dark:text-gray-400" style={{ color: colors.text.muted }}>
                      Order Date
                    </p>
                    <p className="font-medium  dark:text-white" style={{ color: colors.text.primary }}>
                      {formatDate(orderData.data.createdAt)}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Tracking Information */}
            {orderData.data.trackingInfo &&
              (orderData.data.trackingInfo.trackingNumber ||
                orderData.data.trackingInfo.courierPartner) && (
                <div className="dark:bg-gray-800 rounded-lg shadow-sm border  dark:border-gray-700 p-6" style={{ borderColor: colors.border.primary }} style={{ backgroundColor: colors.background.primary }}>
                  <h3 className="text-lg font-semibold  dark:text-white mb-4 flex items-center" style={{ color: colors.text.primary }}>
                    <Truck className="h-5 w-5 mr-2" />
                    Shipping Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {orderData.data.trackingInfo.trackingNumber && (
                      <div>
                        <p className="text-sm  dark:text-gray-400" style={{ color: colors.text.muted }}>
                          Tracking Number
                        </p>
                        <p className="font-medium  dark:text-white" style={{ color: colors.text.primary }}>
                          {orderData.data.trackingInfo.trackingNumber}
                        </p>
                      </div>
                    )}
                    {orderData.data.trackingInfo.courierPartner && (
                      <div>
                        <p className="text-sm  dark:text-gray-400" style={{ color: colors.text.muted }}>
                          Courier Partner
                        </p>
                        <p className="font-medium  dark:text-white" style={{ color: colors.text.primary }}>
                          {orderData.data.trackingInfo.courierPartner}
                        </p>
                      </div>
                    )}
                    {orderData.data.trackingInfo.estimatedDelivery && (
                      <div>
                        <p className="text-sm  dark:text-gray-400" style={{ color: colors.text.muted }}>
                          Estimated Delivery
                        </p>
                        <p className="font-medium  dark:text-white" style={{ color: colors.text.primary }}>
                          {formatDate(
                            orderData.data.trackingInfo.estimatedDelivery
                          )}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

            {/* Items */}
            <div className="dark:bg-gray-800 rounded-lg shadow-sm border  dark:border-gray-700 p-6" style={{ borderColor: colors.border.primary }} style={{ backgroundColor: colors.background.primary }}>
              <h3 className="text-lg font-semibold  dark:text-white mb-4 flex items-center" style={{ color: colors.text.primary }}>
                <Package className="h-5 w-5 mr-2" />
                Order Items
              </h3>
              <div className="space-y-4">
                {orderData.data.items.map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center space-x-4 p-4 border  dark:border-gray-700 rounded-lg" style={{ borderColor: colors.border.primary }}
                  >
                    <div className="flex-shrink-0">
                      {item.productId?.images?.[0]?.url ? (
                        <img
                          src={item.productId.images[0].url}
                          alt={item.productId.name}
                          className="w-16 h-16 object-cover rounded-lg"
                        />
                      ) : (
                        <div className="w-16 h-16  dark:bg-gray-700 rounded-lg flex items-center justify-center" style={{ backgroundColor: colors.neutral.gray[200] }}>
                          <Package className="h-6 w-6" style={{ color: colors.text.muted }} />
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium  dark:text-white" style={{ color: colors.text.primary }}>
                        {item.productId?.name || "Product"}
                      </h4>
                      <p className="text-sm  dark:text-gray-400" style={{ color: colors.text.muted }}>
                        Quantity: {item.quantity}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium  dark:text-white" style={{ color: colors.text.primary }}>
                        {formatCurrency(item.offerPrice * item.quantity)}
                      </p>
                      <p className="text-sm  dark:text-gray-400" style={{ color: colors.text.muted }}>
                        {formatCurrency(item.offerPrice)} each
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t  dark:border-gray-700 mt-4 pt-4" style={{ borderColor: colors.border.primary }}>
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold  dark:text-white" style={{ color: colors.text.primary }}>
                    Total
                  </span>
                  <span className="text-lg font-bold  dark:text-white" style={{ color: colors.text.primary }}>
                    {formatCurrency(
                      orderData.data.orderSummary.totalOfferPrice
                    )}
                  </span>
                </div>
              </div>
            </div>

            {/* Invoice and Delivery */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Invoice Section */}
              {orderData.data.invoice?.invoiceNumber && (
                <div className="dark:bg-gray-800 rounded-lg shadow-sm border  dark:border-gray-700 p-6" style={{ borderColor: colors.border.primary }} style={{ backgroundColor: colors.background.primary }}>
                  <h3 className="text-lg font-semibold  dark:text-white mb-4 flex items-center" style={{ color: colors.text.primary }}>
                    <Receipt className="h-5 w-5 mr-2" />
                    Invoice
                  </h3>
                  <div className="space-y-3">
                    <p className="text-sm  dark:text-gray-400" style={{ color: colors.text.secondary }}>
                      Invoice #{orderData.data.invoice.invoiceNumber}
                    </p>
                    <p className="text-sm  dark:text-gray-400" style={{ color: colors.text.secondary }}>
                      Generated:{" "}
                      {formatDate(orderData.data.invoice.generatedAt || "")}
                    </p>
                    <div className="flex space-x-2">
                      <button
                        onClick={handleViewInvoice}
                        className="flex-1 px-4 py-2 bg-blue-600  rounded-lg hover:bg-blue-700 flex items-center justify-center" style={{ color: colors.text.inverse }}
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        View
                      </button>
                      <button
                        onClick={handleDownloadInvoice}
                        className="flex-1 px-4 py-2 border  dark:border-gray-600  dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center justify-center" style={{ borderColor: colors.border.secondary }} style={{ color: colors.text.secondary }}
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Download
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Delivery Image Section */}
              {orderData.data.deliveryDetails?.deliveryImage && (
                <div className="dark:bg-gray-800 rounded-lg shadow-sm border  dark:border-gray-700 p-6" style={{ borderColor: colors.border.primary }} style={{ backgroundColor: colors.background.primary }}>
                  <h3 className="text-lg font-semibold  dark:text-white mb-4 flex items-center" style={{ color: colors.text.primary }}>
                    <ImageIcon className="h-5 w-5 mr-2" />
                    Delivery Proof
                  </h3>
                  <div className="space-y-3">
                    <p className="text-sm  dark:text-gray-400" style={{ color: colors.text.secondary }}>
                      Uploaded:{" "}
                      {formatDate(
                        orderData.data.deliveryDetails
                          .deliveryImageUploadedAt || ""
                      )}
                    </p>
                    {orderData.data.deliveryDetails.deliveryNotes && (
                      <p className="text-sm  dark:text-gray-400" style={{ color: colors.text.secondary }}>
                        Notes: {orderData.data.deliveryDetails.deliveryNotes}
                      </p>
                    )}
                    <button
                      onClick={() =>
                        window.open(
                          orderData.data.deliveryDetails?.deliveryImage,
                          "_blank"
                        )
                      }
                      className="w-full px-4 py-2 bg-green-600  rounded-lg hover:bg-green-700 flex items-center justify-center" style={{ color: colors.text.inverse }}
                    >
                      <ImageIcon className="h-4 w-4 mr-2" />
                      View Delivery Image
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Customer Details */}
            <div className="dark:bg-gray-800 rounded-lg shadow-sm border  dark:border-gray-700 p-6" style={{ borderColor: colors.border.primary }} style={{ backgroundColor: colors.background.primary }}>
              <h3 className="text-lg font-semibold  dark:text-white mb-4 flex items-center" style={{ color: colors.text.primary }}>
                <User className="h-5 w-5 mr-2" />
                Delivery Address
              </h3>
              <div className="space-y-2">
                <p className="font-medium  dark:text-white" style={{ color: colors.text.primary }}>
                  {orderData.data.customerDetails.name}
                </p>
                <p className="dark:text-gray-400 flex items-center" style={{ color: colors.text.secondary }}>
                  <Phone className="h-4 w-4 mr-2" />
                  {orderData.data.customerDetails.phoneNumber}
                </p>
                <p className="dark:text-gray-400 flex items-center" style={{ color: colors.text.secondary }}>
                  <MapPin className="h-4 w-4 mr-2" />
                  {orderData.data.customerDetails.address.street},{" "}
                  {orderData.data.customerDetails.address.district},{" "}
                  {orderData.data.customerDetails.address.state} -{" "}
                  {orderData.data.customerDetails.address.pincode}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Invoice Modal */}
        {showInvoiceModal && invoiceData && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="dark:bg-gray-800 rounded-lg shadow-xl max-w-4xl w-full max-h-screen overflow-y-auto m-4" style={{ backgroundColor: colors.background.primary }}>
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold  dark:text-white flex items-center" style={{ color: colors.text.primary }}>
                    <Receipt className="h-6 w-6 mr-2" />
                    Invoice #{invoiceData.invoiceNumber}
                  </h2>
                  <button
                    onClick={() => setShowInvoiceModal(false)}
                    className="hover:text-gray-600 dark:hover:text-gray-300" style={{ color: colors.text.muted }}
                  >
                    <AlertCircle className="h-6 w-6" />
                  </button>
                </div>

                <div className="space-y-6">
                  {/* Invoice Header */}
                  <div className="border-b  dark:border-gray-700 pb-4" style={{ borderColor: colors.border.primary }}>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <h3 className="font-semibold  dark:text-white" style={{ color: colors.text.primary }}>
                          Bill To:
                        </h3>
                        <p className="dark:text-gray-400" style={{ color: colors.text.secondary }}>
                          {invoiceData.customerDetails.name}
                        </p>
                        <p className="dark:text-gray-400" style={{ color: colors.text.secondary }}>
                          {invoiceData.customerDetails.phoneNumber}
                        </p>
                        <p className="dark:text-gray-400" style={{ color: colors.text.secondary }}>
                          {invoiceData.customerDetails.address.street},{" "}
                          {invoiceData.customerDetails.address.district},{" "}
                          {invoiceData.customerDetails.address.state} -{" "}
                          {invoiceData.customerDetails.address.pincode}
                        </p>
                      </div>
                      <div className="text-right">
                        <p>
                          <strong>Order ID:</strong> {invoiceData.orderId}
                        </p>
                        <p>
                          <strong>Date:</strong>{" "}
                          {new Date(
                            invoiceData.generatedAt
                          ).toLocaleDateString()}
                        </p>
                        <p>
                          <strong>Status:</strong>{" "}
                          <span className="capitalize">
                            {invoiceData.paymentStatus}
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Invoice Items */}
                  <div>
                    <table className="w-full border-collapse border  dark:border-gray-700" style={{ borderColor: colors.border.primary }}>
                      <thead>
                        <tr className="dark:bg-gray-700" style={{ backgroundColor: colors.background.secondary }}>
                          <th className="border  dark:border-gray-700 px-4 py-2 text-left" style={{ borderColor: colors.border.primary }}>
                            Item
                          </th>
                          <th className="border  dark:border-gray-700 px-4 py-2 text-center" style={{ borderColor: colors.border.primary }}>
                            Qty
                          </th>
                          <th className="border  dark:border-gray-700 px-4 py-2 text-right" style={{ borderColor: colors.border.primary }}>
                            Price
                          </th>
                          <th className="border  dark:border-gray-700 px-4 py-2 text-right" style={{ borderColor: colors.border.primary }}>
                            Total
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {invoiceData.items.map((item: any, index: number) => (
                          <tr key={index}>
                            <td className="border  dark:border-gray-700 px-4 py-2" style={{ borderColor: colors.border.primary }}>
                              {item.productId?.name || "Product"}
                            </td>
                            <td className="border  dark:border-gray-700 px-4 py-2 text-center" style={{ borderColor: colors.border.primary }}>
                              {item.quantity}
                            </td>
                            <td className="border  dark:border-gray-700 px-4 py-2 text-right" style={{ borderColor: colors.border.primary }}>
                              {formatCurrency(item.offerPrice)}
                            </td>
                            <td className="border  dark:border-gray-700 px-4 py-2 text-right" style={{ borderColor: colors.border.primary }}>
                              {formatCurrency(item.offerPrice * item.quantity)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Invoice Total */}
                  <div className="border-t  dark:border-gray-700 pt-4" style={{ borderColor: colors.border.primary }}>
                    <div className="flex justify-end">
                      <div className="text-right">
                        <div className="text-lg font-bold">
                          Total:{" "}
                          {formatCurrency(
                            invoiceData.orderSummary.totalOfferPrice
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end space-x-4">
                    <button
                      onClick={() => setShowInvoiceModal(false)}
                      className="px-4 py-2 border  dark:border-gray-600 rounded-lg  dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700" style={{ borderColor: colors.border.secondary }} style={{ color: colors.text.secondary }}
                    >
                      Close
                    </button>
                    <button
                      onClick={handleDownloadInvoice}
                      className="px-4 py-2 bg-blue-600  rounded-lg hover:bg-blue-700 flex items-center" style={{ color: colors.text.inverse }}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TrackOrderPage;
