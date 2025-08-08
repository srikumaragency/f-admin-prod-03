import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import {
  Package,
  Search,
  Filter,
  Eye,
  Edit,
  CheckCircle,
  XCircle,
  Clock,
  Truck,
  MapPin,
  Phone,
  User,
  Calendar,
  DollarSign,
  FileText,
  X,
  Check,
  AlertCircle,
  Download,
  Upload,
  Receipt,
  Image as ImageIcon,
  Plus,
  Trash2,
} from "lucide-react";
import api from "../utils/api";
import { colors, themeConfig } from "../theme/colors";
import EnhancedOrderDetails from "../components/EnhancedOrderDetails";
import OrderSummaryStats from "../components/OrderSummaryStats";

interface Order {
  _id: string;
  orderId: string;
  customerDetails: {
    name: string;
    mobile: string;
    deliveryContact: string;
    couponCode?: string;
    address: {
      state: string;
      district: string;
      nearestTown?: string;
      street?: string;
      pincode?: string;
      landmark?: string;
    };
  };
  deliveryMethod: "transport_office" | "on_the_go" | "home_delivery";
  orderSummary: {
    totalItems: number;
    totalOfferPrice: number;
    totalSavings: number;
    packagingPrice: number;
    totalWithPackaging: number;
  };
  paymentStatus: "pending" | "paid" | "failed" | "refunded";
  orderStatus:
    | "placed"
    | "confirmed"
    | "processing"
    | "shipped"
    | "delivered"
    | "cancelled";
  paymentDetails: {
    paymentScreenshot?: string;
    paidAmount: number;
    paymentDate?: string;
  };
  trackingInfo: {
    estimatedDelivery?: string;
    trackingNumber?: string;
    courierPartner?: string;
  };
  invoice?: {
    invoiceNumber?: string;
    invoiceUrl?: string;
    generatedAt?: string;
    generatedBy?: string;
  };
  deliveryDetails?: {
    deliveryImage?: string;
    deliveryImagePublicId?: string;
    deliveryImageUploadedAt?: string;
    uploadedBy?: string;
    deliveryNotes?: string;
  };
  adminNotes: string;
  createdAt: string;
  items: Array<{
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
  }>;
}

interface OrdersResponse {
  data: {
    orders: Order[];
    pagination: {
      totalPages: number;
      currentPage: number;
      totalOrders: number;
    };
  };
}

const fetchOrders = async (params: {
  page: number;
  search?: string;
  paymentStatus?: string;
  orderStatus?: string;
}): Promise<OrdersResponse> => {
  const queryParams = new URLSearchParams({
    page: params.page.toString(),
    limit: "20",
  });

  if (params.search) queryParams.append("search", params.search);
  if (params.paymentStatus)
    queryParams.append("paymentStatus", params.paymentStatus);
  if (params.orderStatus) queryParams.append("orderStatus", params.orderStatus);

  const response = await api.get(`/orders/all?${queryParams.toString()}`);
  return response.data;
};

const updateOrderStatus = async (data: {
  orderId: string;
  orderStatus: string;
  adminNotes?: string;
}) => {
  const response = await api.put(`/orders/${data.orderId}/order-status`, {
    orderStatus: data.orderStatus,
    adminNotes: data.adminNotes,
  });
  return response.data;
};

const updatePaymentStatus = async (data: {
  orderId: string;
  paymentStatus: string;
  adminNotes?: string;
}) => {
  const response = await api.put(`/orders/${data.orderId}/payment-status`, {
    paymentStatus: data.paymentStatus,
    adminNotes: data.adminNotes,
  });
  return response.data;
};

const updateTrackingInfo = async (data: {
  orderId: string;
  trackingNumber: string;
  courierPartner: string;
  estimatedDelivery: string;
}) => {
  const response = await api.put(`/orders/${data.orderId}/tracking`, data);
  return response.data;
};

const generateInvoice = async (orderId: string) => {
  const response = await api.post(`/orders/${orderId}/generate-invoice`);
  return response.data;
};

const uploadDeliveryImage = async (data: {
  orderId: string;
  deliveryImage: File;
  deliveryNotes?: string;
}) => {
  const formData = new FormData();
  formData.append("deliveryImage", data.deliveryImage);
  if (data.deliveryNotes) {
    formData.append("deliveryNotes", data.deliveryNotes);
  }

  const response = await api.post(
    `/orders/${data.orderId}/upload-delivery-image`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );
  return response.data;
};

const deleteDeliveryImage = async (orderId: string) => {
  const response = await api.delete(`/orders/${orderId}/delivery-image`);
  return response.data;
};

const getInvoicePDF = async (orderId: string) => {
  const response = await api.get(`/orders/${orderId}/invoice`);
  return response.data;
};

const OrdersPageNew: React.FC = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [paymentStatusFilter, setPaymentStatusFilter] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [showDeliveryUploadModal, setShowDeliveryUploadModal] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const [selectedImageUrl, setSelectedImageUrl] = useState("");

  // Edit form states
  const [editOrderStatus, setEditOrderStatus] = useState("");
  const [editPaymentStatus, setEditPaymentStatus] = useState("");
  const [editAdminNotes, setEditAdminNotes] = useState("");
  const [editTrackingNumber, setEditTrackingNumber] = useState("");
  const [editCourierPartner, setEditCourierPartner] = useState("");
  const [editEstimatedDelivery, setEditEstimatedDelivery] = useState("");

  // Delivery upload states
  const [deliveryImage, setDeliveryImage] = useState<File | null>(null);
  const [deliveryNotes, setDeliveryNotes] = useState("");
  const [invoiceData, setInvoiceData] = useState<any>(null);

  const queryClient = useQueryClient();

  // Handle ESC key to close image modal
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && showImageModal) {
        setShowImageModal(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [showImageModal]);

  const {
    data: ordersData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["orders", page, search, paymentStatusFilter, orderStatusFilter],
    queryFn: () =>
      fetchOrders({
        page,
        search: search || undefined,
        paymentStatus: paymentStatusFilter || undefined,
        orderStatus: orderStatusFilter || undefined,
      }),
    keepPreviousData: true,
  });

  const updateOrderMutation = useMutation({
    mutationFn: updateOrderStatus,
    onSuccess: () => {
      toast.success("Order status updated successfully");
      queryClient.invalidateQueries(["orders"]);
      setShowEditModal(false);
    },
    onError: () => {
      toast.error("Failed to update order status");
    },
  });

  const updatePaymentMutation = useMutation({
    mutationFn: updatePaymentStatus,
    onSuccess: () => {
      toast.success("Payment status updated successfully");
      queryClient.invalidateQueries(["orders"]);
      setShowPaymentModal(false);
    },
    onError: () => {
      toast.error("Failed to update payment status");
    },
  });

  const updateTrackingMutation = useMutation({
    mutationFn: updateTrackingInfo,
    onSuccess: () => {
      toast.success("Tracking info updated successfully");
      queryClient.invalidateQueries(["orders"]);
      setShowEditModal(false);
    },
    onError: () => {
      toast.error("Failed to update tracking info");
    },
  });

  const generateInvoiceMutation = useMutation({
    mutationFn: generateInvoice,
    onSuccess: () => {
      toast.success("Invoice generated successfully");
      queryClient.invalidateQueries(["orders"]);
    },
    onError: () => {
      toast.error("Failed to generate invoice");
    },
  });

  const uploadDeliveryImageMutation = useMutation({
    mutationFn: uploadDeliveryImage,
    onSuccess: () => {
      toast.success("Delivery image uploaded successfully");
      queryClient.invalidateQueries(["orders"]);
      setShowDeliveryUploadModal(false);
      setDeliveryImage(null);
      setDeliveryNotes("");
    },
    onError: () => {
      toast.error("Failed to upload delivery image");
    },
  });

  const deleteDeliveryImageMutation = useMutation({
    mutationFn: deleteDeliveryImage,
    onSuccess: () => {
      toast.success("Delivery image deleted successfully");
      queryClient.invalidateQueries(["orders"]);
    },
    onError: () => {
      toast.error("Failed to delete delivery image");
    },
  });

  const handleViewOrder = (order: Order) => {
    setSelectedOrder(order);
    setShowViewModal(true);
  };

  const handleEditOrder = (order: Order) => {
    setSelectedOrder(order);
    setEditOrderStatus(order.orderStatus);
    setEditPaymentStatus(order.paymentStatus);
    setEditAdminNotes(order.adminNotes || "");
    setEditTrackingNumber(order.trackingInfo.trackingNumber || "");
    setEditCourierPartner(order.trackingInfo.courierPartner || "");
    setEditEstimatedDelivery(
      order.trackingInfo.estimatedDelivery
        ? new Date(order.trackingInfo.estimatedDelivery)
            .toISOString()
            .split("T")[0]
        : ""
    );
    setShowEditModal(true);
  };

  const handlePaymentReview = (order: Order) => {
    setSelectedOrder(order);
    setEditPaymentStatus(order.paymentStatus);
    setEditAdminNotes(order.adminNotes || "");
    setShowPaymentModal(true);
  };

  const handleQuickApprove = async (order: Order) => {
    if (
      window.confirm(
        `Approve payment for Order #${order.orderId}?\n\nThis will mark the payment as 'paid' and automatically change the order status to 'confirmed'.`
      )
    ) {
      updatePaymentMutation.mutate({
        orderId: order.orderId,
        paymentStatus: "paid",
        adminNotes: "Payment approved after screenshot review",
      });
    }
  };

  const handleUpdateOrder = () => {
    if (!selectedOrder) return;

    // Update order status
    if (editOrderStatus !== selectedOrder.orderStatus) {
      updateOrderMutation.mutate({
        orderId: selectedOrder.orderId,
        orderStatus: editOrderStatus,
        adminNotes: editAdminNotes,
      });
    }

    // Update tracking info
    if (
      editTrackingNumber !==
        (selectedOrder.trackingInfo.trackingNumber || "") ||
      editCourierPartner !==
        (selectedOrder.trackingInfo.courierPartner || "") ||
      editEstimatedDelivery !==
        (selectedOrder.trackingInfo.estimatedDelivery || "")
    ) {
      updateTrackingMutation.mutate({
        orderId: selectedOrder.orderId,
        trackingNumber: editTrackingNumber,
        courierPartner: editCourierPartner,
        estimatedDelivery: editEstimatedDelivery,
      });
    }
  };

  const handleUpdatePayment = () => {
    if (!selectedOrder) return;

    updatePaymentMutation.mutate({
      orderId: selectedOrder.orderId,
      paymentStatus: editPaymentStatus,
      adminNotes: editAdminNotes,
    });
  };

  const handleGenerateInvoice = (order: Order) => {
    if (order.paymentStatus !== "paid") {
      toast.error("Invoice can only be generated for paid orders");
      return;
    }
    generateInvoiceMutation.mutate(order.orderId);
  };

  const handleViewInvoice = async (order: Order) => {
    if (!order.invoice?.invoiceNumber) {
      toast.error("Invoice not available for this order");
      return;
    }

    try {
      const response = await getInvoicePDF(order.orderId);
      setInvoiceData(response.data);
      setSelectedOrder(order);
      setShowInvoiceModal(true);
    } catch (error) {
      toast.error("Failed to load invoice");
    }
  };

  const handleDownloadInvoice = async (
    order: Order,
    viewMode: "download" | "view" = "download"
  ) => {
    if (!order.invoice?.invoiceNumber) {
      toast.error("Invoice not available for this order");
      return;
    }

    try {
      // Set loading state
      toast.info(
        `${viewMode === "download" ? "Downloading" : "Loading"} invoice...`
      );

      // Create URL for PDF with proper disposition and auth
      const disposition = viewMode === "download" ? "download" : "inline";
      const token = localStorage.getItem("admin_token");

      if (!token) {
        toast.error("Authentication required. Please login again.");
        return;
      }

      if (viewMode === "view") {
        // For viewing, we need to get the PDF as blob and create object URL
        const response = await api.get(
          `/orders/${order.orderId}/invoice?disposition=${disposition}`,
          {
            responseType: "blob",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        // Create blob URL and open in new tab
        const blob = new Blob([response.data], { type: "application/pdf" });
        const pdfUrl = window.URL.createObjectURL(blob);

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
      } else {
        // For download, get PDF as blob and trigger download
        const response = await api.get(
          `/orders/${order.orderId}/invoice?disposition=${disposition}`,
          {
            responseType: "blob",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        // Create blob and download
        const blob = new Blob([response.data], { type: "application/pdf" });
        const pdfUrl = window.URL.createObjectURL(blob);

        const a = document.createElement("a");
        a.href = pdfUrl;
        a.download = `invoice-${order.orderId}.pdf`;
        a.style.display = "none";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);

        // Clean up the object URL
        window.URL.revokeObjectURL(pdfUrl);
        toast.success("Invoice download started");
      }
    } catch (error: any) {
      console.error("Error handling invoice:", error);

      // Handle specific error types
      if (error.response?.status === 404) {
        toast.error("Invoice not found. Please generate invoice first.");
      } else if (error.response?.status === 401) {
        toast.error("Authentication failed. Please login again.");
      } else if (error.response?.status === 408) {
        toast.error("Request timeout. Please try again.");
      } else if (error.response?.status >= 500) {
        toast.error("Server error. Please try again later.");
      } else {
        toast.error(
          error.response?.data?.message || "Failed to handle invoice"
        );
      }
    }
  };

  const handleUploadDeliveryImage = (order: Order) => {
    setSelectedOrder(order);
    setDeliveryNotes("");
    setShowDeliveryUploadModal(true);
  };

  const handleViewImage = (imageUrl: string) => {
    setSelectedImageUrl(imageUrl);
    setShowImageModal(true);
  };

  const handleDeliveryImageSubmit = () => {
    if (!selectedOrder || !deliveryImage) {
      toast.error("Please select an image to upload");
      return;
    }

    uploadDeliveryImageMutation.mutate({
      orderId: selectedOrder.orderId,
      deliveryImage,
      deliveryNotes,
    });
  };

  const handleDeleteDeliveryImage = (order: Order) => {
    // Check if delivery image exists
    if (!order.deliveryDetails?.deliveryImage) {
      toast.error("No delivery image found to delete");
      return;
    }

    if (window.confirm("Are you sure you want to delete the delivery image?")) {
      deleteDeliveryImageMutation.mutate(order.orderId);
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

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
        <div className="flex items-center">
          <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
          <span className="text-red-700 dark:text-red-300">
            Failed to load orders. Please try refreshing the page.
          </span>
        </div>
      </div>
    );
  }

  const orders = ordersData?.data.orders || [];
  const pagination = ordersData?.data.pagination;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Order Management
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage customer orders and track their status
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Package className="h-8 w-8 text-blue-600" />
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 dark:text-gray-500" />
            <input
              type="text"
              placeholder="Search orders..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>

          <select
            value={paymentStatusFilter}
            onChange={(e) => setPaymentStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          >
            <option value="">All Payment Status</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>

          <select
            value={orderStatusFilter}
            onChange={(e) => setOrderStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          >
            <option value="">All Order Status</option>
            <option value="placed">Placed</option>
            <option value="confirmed">Confirmed</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <button
            onClick={() => {
              setSearch("");
              setPaymentStatusFilter("");
              setOrderStatusFilter("");
              setPage(1);
            }}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 flex items-center justify-center"
          >
            <Filter className="h-4 w-4 mr-2" />
            Clear
          </button>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Order ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Items
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Payment
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {orders.map((order) => (
                <tr
                  key={order._id}
                  className="hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                      #{order.orderId}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900 dark:text-white">
                      {order.customerDetails.name}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {order.customerDetails.mobile}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900 dark:text-white font-medium">
                      {order.orderSummary.totalItems} items
                    </div>
                    {/* <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {order.items.length} unique products
                    </div> */}
                    {/* Show first few product codes */}
                    {/* <div className="flex flex-wrap gap-1 mt-1">
                      {order.items.slice(0, 2).map((item, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center px-2 py-1 rounded text-xs font-mono bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800"
                          title={
                            item.productSnapshot?.name ||
                            item.productId?.name ||
                            "Product"
                          }
                        >
                          {item.productSnapshot?.productCode ||
                            item.productId?.productCode ||
                            "N/A"}
                        </span>
                      ))}
                      {order.items.length > 2 && (
                        <span className="text-xs text-gray-400">
                          +{order.items.length - 2} more
                        </span>
                      )}
                    </div> */}
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-bold text-gray-900 dark:text-white">
                      {formatCurrency(
                        order.orderSummary.totalWithPackaging ||
                          order.orderSummary.totalOfferPrice
                      )}
                    </div>
                    {/* {order.orderSummary.totalSavings && (
                      <div className="text-xs text-green-600 dark:text-green-400">
                        Saved: {formatCurrency(order.orderSummary.totalSavings)}
                      </div>
                    )} */}
                    {order.orderSummary.packagingPrice && (
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {formatCurrency(order.orderSummary.packagingPrice)}{" "}
                        packaging
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getPaymentStatusColor(
                        order.paymentStatus
                      )}`}
                    >
                      {order.paymentStatus}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getOrderStatusColor(
                        order.orderStatus
                      )}`}
                    >
                      {order.orderStatus}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    {formatDate(order.createdAt)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-1 flex-wrap">
                      <button
                        onClick={() => handleViewOrder(order)}
                        className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
                        title="View Order"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleEditOrder(order)}
                        className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300"
                        title="Edit Order"
                      >
                        <Edit className="h-4 w-4" />
                      </button>

                      {/* Invoice Actions */}
                      {order.paymentStatus === "paid" && (
                        <>
                          {order.invoice?.invoiceNumber ? (
                            <>
                              <button
                                onClick={() =>
                                  handleDownloadInvoice(order, "view")
                                }
                                className="text-purple-600 hover:text-purple-900 dark:text-purple-400 dark:hover:text-purple-300"
                                title="View Invoice (Opens in new tab with print option)"
                              >
                                <Receipt className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() =>
                                  handleDownloadInvoice(order, "download")
                                }
                                className="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300"
                                title="Download Invoice PDF"
                              >
                                <Download className="h-4 w-4" />
                              </button>
                            </>
                          ) : (
                            <button
                              onClick={() => handleGenerateInvoice(order)}
                              className="text-purple-600 hover:text-purple-900 dark:text-purple-400 dark:hover:text-purple-300"
                              title="Generate Invoice"
                            >
                              <Plus className="h-4 w-4" />
                            </button>
                          )}
                        </>
                      )}

                      {/* Delivery Image Upload */}
                      <button
                        onClick={() => handleUploadDeliveryImage(order)}
                        className="text-orange-600 hover:text-orange-900 dark:text-orange-400 dark:hover:text-orange-300"
                        title="Upload Delivery Image"
                      >
                        <Upload className="h-4 w-4" />
                      </button>

                      {/* Delivery Image View */}
                      {order.deliveryDetails?.deliveryImage && (
                        <>
                          <button
                            onClick={() =>
                              handleViewImage(
                                order.deliveryDetails.deliveryImage!
                              )
                            }
                            className="text-teal-600 hover:text-teal-900 dark:text-teal-400 dark:hover:text-teal-300"
                            title="View Delivery Image"
                          >
                            <ImageIcon className="h-4 w-4" />
                          </button>
                        </>
                      )}

                      {order.paymentStatus === "pending" &&
                        order.paymentDetails.paymentScreenshot && (
                          <button
                            onClick={() => handleQuickApprove(order)}
                            className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300"
                            title="Quick Approve Payment"
                          >
                            <CheckCircle className="h-4 w-4" />
                          </button>
                        )}
                      {order.paymentStatus === "pending" && (
                        <button
                          onClick={() => handlePaymentReview(order)}
                          className="text-yellow-600 hover:text-yellow-900 dark:text-yellow-400 dark:hover:text-yellow-300"
                          title="Review Payment"
                        >
                          <Clock className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <div className="bg-white dark:bg-gray-800 px-4 py-3 border-t border-gray-200 dark:border-gray-700 sm:px-6">
            <div className="flex items-center justify-between">
              <div className="flex-1 flex justify-between sm:hidden">
                <button
                  onClick={() => setPage(Math.max(1, page - 1))}
                  disabled={page === 1}
                  className="relative inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <button
                  onClick={() =>
                    setPage(Math.min(pagination.totalPages, page + 1))
                  }
                  disabled={page === pagination.totalPages}
                  className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
              <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    Showing{" "}
                    <span className="font-medium">{(page - 1) * 20 + 1}</span>{" "}
                    to{" "}
                    <span className="font-medium">
                      {Math.min(page * 20, pagination.totalOrders)}
                    </span>{" "}
                    of{" "}
                    <span className="font-medium">
                      {pagination.totalOrders}
                    </span>{" "}
                    results
                  </p>
                </div>
                <div>
                  <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                    <button
                      onClick={() => setPage(Math.max(1, page - 1))}
                      disabled={page === 1}
                      className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm font-medium text-gray-500 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Previous
                    </button>
                    {Array.from(
                      { length: Math.min(5, pagination.totalPages) },
                      (_, i) => {
                        const pageNum = i + 1;
                        return (
                          <button
                            key={pageNum}
                            onClick={() => setPage(pageNum)}
                            className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                              page === pageNum
                                ? "z-10 bg-blue-50 dark:bg-blue-900 border-blue-500 text-blue-600 dark:text-blue-300"
                                : "bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600"
                            }`}
                          >
                            {pageNum}
                          </button>
                        );
                      }
                    )}
                    <button
                      onClick={() =>
                        setPage(Math.min(pagination.totalPages, page + 1))
                      }
                      disabled={page === pagination.totalPages}
                      className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm font-medium text-gray-500 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Next
                    </button>
                  </nav>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* View Order Modal */}
      {showViewModal && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  Order Details - #{selectedOrder.orderId}
                </h2>
                <button
                  onClick={() => setShowViewModal(false)}
                  className="text-gray-500 dark:text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Customer Details */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
                    <User className="h-5 w-5 mr-2" />
                    Customer Details
                  </h3>
                  <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg space-y-2">
                    <p className="text-gray-900 dark:text-white">
                      <strong>Name:</strong>{" "}
                      {selectedOrder.customerDetails.name}
                    </p>
                    <p className="text-gray-900 dark:text-white">
                      <strong>Phone:</strong>{" "}
                      {selectedOrder.customerDetails.mobile}
                    </p>
                    <p className="text-gray-900 dark:text-white">
                      <strong>Delivery Contact:</strong>{" "}
                      {selectedOrder.customerDetails.deliveryContact}
                    </p>
                    {selectedOrder.customerDetails.couponCode && (
                      <p className="text-gray-900 dark:text-white">
                        <strong>Coupon Code:</strong>{" "}
                        {selectedOrder.customerDetails.couponCode}
                      </p>
                    )}
                    <p className="text-gray-900 dark:text-white">
                      <strong>Address:</strong>{" "}
                      {[
                        selectedOrder.customerDetails.address.street,
                        selectedOrder.customerDetails.address.nearestTown,
                        selectedOrder.customerDetails.address.district,
                        selectedOrder.customerDetails.address.state,
                        selectedOrder.customerDetails.address.pincode,
                        selectedOrder.customerDetails.address.landmark,
                      ]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                  </div>
                </div>

                {/* Delivery Method */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
                    <Truck className="h-5 w-5 mr-2" />
                    Delivery Method
                  </h3>
                  <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                    <p className="text-gray-900 dark:text-white">
                      <strong>
                        {selectedOrder.deliveryMethod === "transport_office" &&
                          "🚛 Pick Up from Nearest Transport Office"}
                        {selectedOrder.deliveryMethod === "on_the_go" &&
                          "📍 Pick Up on the Go"}
                        {selectedOrder.deliveryMethod === "home_delivery" &&
                          "🏠 Home Delivery"}
                      </strong>
                    </p>
                  </div>
                </div>

                {/* Order Summary */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
                    <DollarSign className="h-5 w-5 mr-2" />
                    Order Summary
                  </h3>
                  <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg space-y-2">
                    <p className="text-gray-900 dark:text-white">
                      <strong>Total Items:</strong>{" "}
                      {selectedOrder.orderSummary.totalItems}
                    </p>
                    <p className="text-gray-900 dark:text-white">
                      <strong>Subtotal:</strong>{" "}
                      {formatCurrency(
                        selectedOrder.orderSummary.totalOfferPrice
                      )}
                    </p>
                    <p className="text-gray-900 dark:text-white">
                      <strong>Total Savings:</strong>{" "}
                      {formatCurrency(selectedOrder.orderSummary.totalSavings)}
                    </p>
                    <p className="text-gray-900 dark:text-white">
                      <strong>Packaging Price:</strong>{" "}
                      {formatCurrency(
                        selectedOrder.orderSummary.packagingPrice || 100
                      )}
                    </p>
                    <p className="text-gray-900 dark:text-white font-semibold">
                      <strong>Total Amount:</strong>{" "}
                      {formatCurrency(
                        selectedOrder.orderSummary.totalWithPackaging ||
                          selectedOrder.orderSummary.totalOfferPrice
                      )}
                    </p>
                    <p className="text-gray-900 dark:text-white">
                      <strong>Order Date:</strong>{" "}
                      {formatDate(selectedOrder.createdAt)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Order Financial Summary */}
              <div className="mt-6">
                <OrderSummaryStats
                  items={selectedOrder.items}
                  orderId={selectedOrder.orderId}
                  orderTotal={
                    selectedOrder.orderSummary.totalWithPackaging ||
                    selectedOrder.orderSummary.totalOfferPrice
                  }
                  packagingPrice={
                    selectedOrder.orderSummary.packagingPrice || 0
                  }
                />
              </div>

              {/* Enhanced Order Items */}
              <div className="mt-6">
                <EnhancedOrderDetails
                  items={selectedOrder.items}
                  orderId={selectedOrder.orderId}
                  showProfitInfo={true}
                />
              </div>

              {/* Payment Screenshot */}
              {selectedOrder.paymentDetails.paymentScreenshot && (
                <div className="mt-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Payment Screenshot
                  </h3>
                  <img
                    src={selectedOrder.paymentDetails.paymentScreenshot}
                    alt="Payment Screenshot"
                    className="max-w-md rounded-lg border border-gray-200 dark:border-gray-600 cursor-pointer hover:opacity-80 transition-opacity"
                    onClick={() =>
                      handleViewImage(
                        selectedOrder.paymentDetails.paymentScreenshot!
                      )
                    }
                    title="Click to enlarge"
                  />
                </div>
              )}

              {/* Admin Notes */}
              {selectedOrder.adminNotes && (
                <div className="mt-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                    <FileText className="h-5 w-5 mr-2" />
                    Admin Notes
                  </h3>
                  <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                    <p className="text-gray-700 dark:text-gray-300">
                      {selectedOrder.adminNotes}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Edit Order Modal */}
      {showEditModal && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  Edit Order - #{selectedOrder.orderId}
                </h2>
                <button
                  onClick={() => setShowEditModal(false)}
                  className="text-gray-500 dark:text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Order Status
                    </label>
                    <select
                      value={editOrderStatus}
                      onChange={(e) => setEditOrderStatus(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    >
                      <option value="placed">Placed</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Payment Status
                    </label>
                    <select
                      value={editPaymentStatus}
                      onChange={(e) => setEditPaymentStatus(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    >
                      <option value="pending">Pending</option>
                      <option value="paid">Paid</option>
                      <option value="failed">Failed</option>
                      <option value="refunded">Refunded</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Admin Notes
                  </label>
                  <textarea
                    value={editAdminNotes}
                    onChange={(e) => setEditAdminNotes(e.target.value)}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="Add admin notes..."
                  />
                </div>

                <div className="flex justify-end space-x-4">
                  <button
                    onClick={() => setShowEditModal(false)}
                    className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleUpdateOrder}
                    disabled={
                      updateOrderMutation.isLoading ||
                      updateTrackingMutation.isLoading
                    }
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                  >
                    {(updateOrderMutation.isLoading ||
                      updateTrackingMutation.isLoading) && (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    )}
                    Update Order
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Payment Review Modal */}
      {showPaymentModal && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  Payment Review - #{selectedOrder.orderId}
                </h2>
                <button
                  onClick={() => setShowPaymentModal(false)}
                  className="text-gray-500 dark:text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="space-y-6">
                {selectedOrder.paymentDetails.paymentScreenshot && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                      Payment Screenshot
                    </h3>
                    <img
                      src={selectedOrder.paymentDetails.paymentScreenshot}
                      alt="Payment Screenshot"
                      className="max-w-full rounded-lg border border-gray-200 dark:border-gray-600"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Payment Status
                  </label>
                  <select
                    value={editPaymentStatus}
                    onChange={(e) => setEditPaymentStatus(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    <option value="pending">Pending</option>
                    <option value="paid">Paid</option>
                    <option value="failed">Failed</option>
                    <option value="refunded">Refunded</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Admin Notes
                  </label>
                  <textarea
                    value={editAdminNotes}
                    onChange={(e) => setEditAdminNotes(e.target.value)}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="Add admin notes..."
                  />
                </div>

                <div className="flex justify-end space-x-4">
                  <button
                    onClick={() => setShowPaymentModal(false)}
                    className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleUpdatePayment}
                    disabled={updatePaymentMutation.isLoading}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                  >
                    {updatePaymentMutation.isLoading && (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    )}
                    Update Payment
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delivery Image Upload Modal */}
      {showDeliveryUploadModal && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full m-4">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center">
                  <Upload className="h-5 w-5 mr-2" />
                  Upload Delivery Image
                </h2>
                <button
                  onClick={() => setShowDeliveryUploadModal(false)}
                  className="text-gray-500 dark:text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    Order #{selectedOrder.orderId}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                    Customer: {selectedOrder.customerDetails.name}
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Delivery Image *
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      setDeliveryImage(e.target.files?.[0] || null)
                    }
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Delivery Notes
                  </label>
                  <textarea
                    value={deliveryNotes}
                    onChange={(e) => setDeliveryNotes(e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="Add delivery notes (optional)..."
                  />
                </div>

                <div className="flex justify-end space-x-4">
                  <button
                    onClick={() => setShowDeliveryUploadModal(false)}
                    className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleDeliveryImageSubmit}
                    disabled={
                      !deliveryImage || uploadDeliveryImageMutation.isLoading
                    }
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                  >
                    {uploadDeliveryImageMutation.isLoading && (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    )}
                    Upload
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Image Modal - Fixed Portrait Size */}
      {showImageModal && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50">
          <div className="relative">
            <button
              onClick={() => setShowImageModal(false)}
              className="absolute -top-10 right-0 text-white hover:text-gray-300 text-xl z-10"
              title="Close"
            >
              <X className="h-8 w-8" />
            </button>
            <div className="w-[400px] h-[500px] bg-gray-100 rounded-lg overflow-hidden">
              <img
                src={selectedImageUrl}
                alt="Delivery Image"
                className="w-full h-full object-cover cursor-pointer"
                onClick={() => setShowImageModal(false)}
                title="Click to close"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrdersPageNew;
