import React, { useState, useRef, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import {
  Upload,
  Trash2,
  Image as ImageIcon,
  Loader2,
  Mail,
  Phone,
  CreditCard,
  Megaphone,
  Package,
  Plus,
  Minus,
  Toggle,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { colors } from "../theme/colors";
import { useTheme } from "../hooks/useTheme";
import { api } from "../utils/api";

// API functions
const fetchLogo = async () => {
  const response = await api.get("/store/logo");
  return response.data.data;
};

const fetchStoreSettings = async () => {
  const response = await api.get("/store/settings");
  return response.data.data;
};

const updateMinimumOrderValue = async ({
  minimumOrderValue,
}: {
  minimumOrderValue: number;
}) => {
  const response = await api.put("/store/minimum-order-value", {
    minimumOrderValue,
  });
  return response.data;
};

const updateStoreContactInfo = async ({
  contactEmail,
  contactPhone,
  upiId,
  promotionalOffer,
}: {
  contactEmail: string;
  contactPhone: string;
  upiId: string;
  promotionalOffer: string;
}) => {
  const response = await api.put("/store/contact-info", {
    contactEmail,
    contactPhone,
    upiId,
    promotionalOffer,
  });
  return response.data;
};

const uploadLogo = async ({ file }: { file: File }) => {
  const formData = new FormData();
  formData.append("logo", file);

  const response = await api.post("/store/logo", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

const deleteLogo = async () => {
  const response = await api.delete("/store/logo");
  return response.data;
};

const uploadQRCode = async ({ file }: { file: File }) => {
  const formData = new FormData();
  formData.append("qrCode", file);

  const response = await api.post("/store/qr-code", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

const deleteQRCode = async () => {
  const response = await api.delete("/store/qr-code");
  return response.data;
};

// Packaging cost settings API functions
const fetchPackagingCostSettings = async () => {
  const response = await api.get("/store/packaging-cost-settings");
  return response.data.data;
};

const updatePackagingCostSettings = async (settings: {
  isActive: boolean;
  tiers?: Array<{
    minAmount: number;
    maxAmount: number | null;
    cost: number;
  }>;
}) => {
  const response = await api.put("/store/packaging-cost-settings", settings);
  return response.data;
};

// Test authentication function
const testAuth = async () => {
  const response = await api.get("/store/test-auth");
  return response.data;
};

export const StoreSettingsPage = () => {
  const { isDark } = useTheme();
  const [dragActive, setDragActive] = useState(false);
  const [minimumOrderValue, setMinimumOrderValue] = useState<number>(1000);
  const [contactEmail, setContactEmail] = useState<string>("");
  const [contactPhone, setContactPhone] = useState<string>("");
  const [upiId, setUpiId] = useState<string>("");
  const [promotionalOffer, setPromotionalOffer] = useState<string>("");
  const [qrDragActive, setQrDragActive] = useState(false);

  // Packaging cost state
  const [packagingIsActive, setPackagingIsActive] = useState<boolean>(false);
  const [packagingTiers, setPackagingTiers] = useState<
    Array<{
      minAmount: number;
      maxAmount: number | null;
      cost: number;
    }>
  >([]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const qrFileInputRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();
  const { token, isAuthenticated } = useAuth();

  // Fetch logo
  const { data: logo, isLoading } = useQuery({
    queryKey: ["store-logo"],
    queryFn: fetchLogo,
    enabled: !!token && isAuthenticated,
  });

  // Fetch store settings
  const { data: storeSettings, isLoading: isLoadingSettings } = useQuery({
    queryKey: ["store-settings"],
    queryFn: fetchStoreSettings,
    enabled: !!token && isAuthenticated,
  });

  // Fetch packaging cost settings
  const { data: packagingSettings, isLoading: isLoadingPackaging } = useQuery({
    queryKey: ["packaging-cost-settings"],
    queryFn: fetchPackagingCostSettings,
    enabled: !!token && isAuthenticated,
  });

  // Update local state when store settings are loaded
  useEffect(() => {
    if (storeSettings) {
      if (storeSettings.minimumOrderValue) {
        setMinimumOrderValue(storeSettings.minimumOrderValue);
      }
      if (storeSettings.contactEmail) {
        setContactEmail(storeSettings.contactEmail);
      }
      if (storeSettings.contactPhone) {
        setContactPhone(storeSettings.contactPhone);
      }
      if (storeSettings.upiId) {
        setUpiId(storeSettings.upiId);
      }
      if (storeSettings.promotionalOffer) {
        setPromotionalOffer(storeSettings.promotionalOffer);
      }
    }
  }, [storeSettings]);

  // Update packaging cost state when settings are loaded
  useEffect(() => {
    if (packagingSettings?.packagingCostSettings) {
      const settings = packagingSettings.packagingCostSettings;
      setPackagingIsActive(settings.isActive || false);
      setPackagingTiers(settings.tiers || []);
    }
  }, [packagingSettings]);

  // Upload logo mutation
  const uploadMutation = useMutation({
    mutationFn: (file: File) => uploadLogo({ file }),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["store-logo"] });
      toast.success(data.message || "Logo uploaded successfully!");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to upload logo");
    },
  });

  // Delete logo mutation
  const deleteMutation = useMutation({
    mutationFn: deleteLogo,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["store-logo"] });
      toast.success(data.message || "Logo deleted successfully!");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to delete logo");
    },
  });

  // Upload QR code mutation
  const uploadQRMutation = useMutation({
    mutationFn: (file: File) => uploadQRCode({ file }),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["store-settings"] });
      toast.success(data.message || "QR code uploaded successfully!");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to upload QR code");
    },
  });

  // Delete QR code mutation
  const deleteQRMutation = useMutation({
    mutationFn: deleteQRCode,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["store-settings"] });
      toast.success(data.message || "QR code deleted successfully!");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to delete QR code");
    },
  });

  // Update minimum order value mutation
  const updateMinOrderMutation = useMutation({
    mutationFn: (minimumOrderValue: number) =>
      updateMinimumOrderValue({ minimumOrderValue }),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["store-settings"] });
      toast.success(
        data.message || "Minimum order value updated successfully!"
      );
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update minimum order value");
    },
  });

  // Update contact information mutation
  const updateContactInfoMutation = useMutation({
    mutationFn: () =>
      updateStoreContactInfo({
        contactEmail,
        contactPhone,
        upiId,
        promotionalOffer,
      }),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["store-settings"] });
      toast.success(
        data.message || "Contact information updated successfully!"
      );
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update contact information");
    },
  });

  // Update packaging cost settings mutation
  const updatePackagingMutation = useMutation({
    mutationFn: (settings: {
      isActive: boolean;
      tiers?: typeof packagingTiers;
    }) => updatePackagingCostSettings(settings),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["packaging-cost-settings"] });
      toast.success(
        data.message || "Packaging cost settings updated successfully!"
      );
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update packaging cost settings");
    },
  });

  const handleFileSelect = (file: File) => {
    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size must be less than 5MB");
      return;
    }

    uploadMutation.mutate(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelect(e.target.files[0]);
    }
  };

  const handleDeleteLogo = () => {
    if (window.confirm("Are you sure you want to delete the logo?")) {
      deleteMutation.mutate();
    }
  };

  const handleQRFileSelect = (file: File) => {
    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size must be less than 5MB");
      return;
    }

    uploadQRMutation.mutate(file);
  };

  const handleQRDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setQrDragActive(true);
    } else if (e.type === "dragleave") {
      setQrDragActive(false);
    }
  };

  const handleQRDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setQrDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleQRFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleQRFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleQRFileSelect(e.target.files[0]);
    }
  };

  const handleDeleteQRCode = () => {
    if (window.confirm("Are you sure you want to delete the QR code?")) {
      deleteQRMutation.mutate();
    }
  };

  const handleUpdateMinimumOrderValue = () => {
    if (minimumOrderValue < 0) {
      toast.error("Minimum order value cannot be negative");
      return;
    }
    updateMinOrderMutation.mutate(minimumOrderValue);
  };

  const handleUpdateContactInfo = () => {
    // Basic validation
    if (contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
      toast.error("Please enter a valid email address");
      return;
    }
    if (contactPhone && !/^\d{10}$/.test(contactPhone.replace(/\D/g, ""))) {
      toast.error("Please enter a valid 10-digit phone number");
      return;
    }
    if (promotionalOffer && promotionalOffer.length > 200) {
      toast.error("Promotional offer text must be less than 200 characters");
      return;
    }

    updateContactInfoMutation.mutate();
  };

  // Packaging cost handlers
  const handleTogglePackagingCost = () => {
    const newIsActive = !packagingIsActive;
    setPackagingIsActive(newIsActive);
    updatePackagingMutation.mutate({
      isActive: newIsActive,
      tiers: packagingTiers,
    });
  };

  const handleAddTier = () => {
    const newTier = {
      minAmount:
        packagingTiers.length > 0
          ? packagingTiers[packagingTiers.length - 1].maxAmount || 0
          : 0,
      maxAmount: null,
      cost: 100,
    };
    setPackagingTiers([...packagingTiers, newTier]);
  };

  const handleRemoveTier = (index: number) => {
    if (packagingTiers.length > 1) {
      const newTiers = packagingTiers.filter((_, i) => i !== index);
      setPackagingTiers(newTiers);
    }
  };

  const handleUpdateTier = (
    index: number,
    field: string,
    value: number | null
  ) => {
    const newTiers = [...packagingTiers];
    newTiers[index] = { ...newTiers[index], [field]: value };
    setPackagingTiers(newTiers);
  };

  const handleSavePackagingTiers = () => {
    // Validate tiers
    for (let i = 0; i < packagingTiers.length; i++) {
      const tier = packagingTiers[i];
      if (tier.minAmount < 0 || tier.cost < 0) {
        toast.error(`Tier ${i + 1}: Amounts and costs cannot be negative`);
        return;
      }
      if (tier.maxAmount !== null && tier.maxAmount <= tier.minAmount) {
        toast.error(
          `Tier ${i + 1}: Max amount must be greater than min amount`
        );
        return;
      }
    }

    // Check for overlaps
    const sortedTiers = [...packagingTiers].sort(
      (a, b) => a.minAmount - b.minAmount
    );
    for (let i = 0; i < sortedTiers.length - 1; i++) {
      const current = sortedTiers[i];
      const next = sortedTiers[i + 1];
      if (current.maxAmount !== null && current.maxAmount > next.minAmount) {
        toast.error("Packaging cost tiers cannot overlap");
        return;
      }
    }

    updatePackagingMutation.mutate({
      isActive: packagingIsActive,
      tiers: packagingTiers,
    });
  };

  // Show loading if auth is loading or data is loading
  if (isLoading || isLoadingSettings || isLoadingPackaging) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <Loader2
          className="w-8 h-8 animate-spin"
          style={{ color: colors.primary[500] }}
        />
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated || !token) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <p
            className="mb-4"
            style={{
              color: isDark
                ? colors.dark.text.secondary
                : colors.text.secondary,
            }}
          >
            Please log in to access store settings.
          </p>
          <button
            onClick={() => (window.location.href = "/login")}
            className="px-4 py-2 rounded-lg transition-colors hover:opacity-90"
            style={{
              backgroundColor: colors.primary[900],
              color: colors.text.button.primary,
            }}
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Store Settings
        </h1>
        <p className="text-gray-600">
          Manage your store logo and order settings
        </p>
      </div>

      {/* Main Content in Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column */}
        <div className="space-y-6">
          {/* Minimum Order Value Section */}
          <div className="bg-white rounded-lg shadow border p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Order Settings
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Minimum Order Value (₹)
                </label>
                <div className="flex items-center space-x-4">
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={minimumOrderValue}
                    onChange={(e) =>
                      setMinimumOrderValue(Number(e.target.value))
                    }
                    className="flex-1 max-w-xs px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter minimum order value"
                  />
                  <button
                    onClick={handleUpdateMinimumOrderValue}
                    disabled={updateMinOrderMutation.isPending}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                  >
                    {updateMinOrderMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : null}
                    <span>Update</span>
                  </button>
                </div>
                <p className="text-sm text-gray-500 mt-2">
                  Customers must have a cart value of at least ₹
                  {minimumOrderValue} to place an order.
                </p>
              </div>
            </div>
          </div>

          {/* Contact Information Section */}
          <div className="bg-white rounded-lg shadow border p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Contact Information
            </h2>

            <div className="space-y-4">
              {/* Contact Email */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center space-x-2">
                  <Mail className="w-4 h-4" />
                  <span>Contact Email</span>
                </label>
                <input
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter contact email (e.g., contact@store.com)"
                />
                <p className="text-sm text-gray-500 mt-1">
                  This email will be displayed in the header and footer of your
                  website
                </p>
              </div>

              {/* Contact Phone */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center space-x-2">
                  <Phone className="w-4 h-4" />
                  <span>Contact Phone Number</span>
                </label>
                <input
                  type="tel"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter 10-digit phone number (e.g., 9876543210)"
                />
                <p className="text-sm text-gray-500 mt-1">
                  This number will be used for WhatsApp links and contact
                  display
                </p>
              </div>

              {/* UPI ID */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center space-x-2">
                  <CreditCard className="w-4 h-4" />
                  <span>UPI ID for Payments</span>
                </label>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter UPI ID (e.g., yourstore@paytm)"
                />
                <p className="text-sm text-gray-500 mt-1">
                  This UPI ID will be used for customer payments
                </p>
              </div>

              {/* Promotional Offer */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center space-x-2">
                  <Megaphone className="w-4 h-4" />
                  <span>Promotional Offer Text</span>
                </label>
                <textarea
                  value={promotionalOffer}
                  onChange={(e) => setPromotionalOffer(e.target.value)}
                  rows={3}
                  maxLength={200}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                  placeholder="Enter promotional text (e.g., 🎯 FREE DELIVERY on Orders Above ₹3000! 🎆 UP TO 50% OFF!)"
                />
                <div className="flex justify-between items-center mt-1">
                  <p className="text-sm text-gray-500">
                    This text will scroll in the header banner
                  </p>
                  <span
                    className={`text-sm ${
                      promotionalOffer.length > 180
                        ? "text-orange-500"
                        : "text-gray-500"
                    }`}
                  >
                    {promotionalOffer.length}/200
                  </span>
                </div>
              </div>

              {/* Update Button */}
              <div>
                <button
                  onClick={handleUpdateContactInfo}
                  disabled={updateContactInfoMutation.isPending}
                  className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                >
                  {updateContactInfoMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : null}
                  <span>Update Contact Information</span>
                </button>
              </div>
            </div>
          </div>

          {/* Logo Section */}
          <div className="bg-white rounded-lg shadow border p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Sun Crackers
            </h2>

            <div className="space-y-4">
              {/* Current Logo Display */}
              {logo?.url && (
                <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
                  <div className="flex-shrink-0">
                    <img
                      src={logo.url}
                      alt="Sun crackers"
                      className="w-20 h-20 object-contain rounded-lg border border-gray-200 bg-white"
                    />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-sm font-medium text-gray-900">
                      Current Logo
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">
                      Uploaded on{" "}
                      {new Date(logo.uploadedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <button
                    onClick={handleDeleteLogo}
                    disabled={deleteMutation.isPending}
                    className="p-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
                    title="Delete Logo"
                  >
                    {deleteMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                  </button>
                </div>
              )}

              {/* Upload Area */}
              <div
                className={`relative border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-gray-400 transition-colors ${
                  dragActive ? "border-blue-500 bg-blue-50" : "bg-gray-50"
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileInputChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  disabled={uploadMutation.isPending}
                />

                <div className="space-y-3">
                  <div className="flex justify-center">
                    {uploadMutation.isPending ? (
                      <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                    ) : (
                      <div className="p-2 bg-gray-100 rounded-full">
                        <ImageIcon className="w-6 h-6 text-gray-400" />
                      </div>
                    )}
                  </div>

                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-2">
                      {logo?.url ? "Update Logo" : "Upload Logo"}
                    </h3>
                    <p className="text-xs text-gray-500 mb-3">
                      Drag and drop your logo here, or click to browse
                    </p>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploadMutation.isPending}
                      className="inline-flex items-center space-x-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 text-xs"
                    >
                      <Upload className="w-3 h-3" />
                      <span>Choose File</span>
                    </button>
                  </div>

                  <div className="text-xs text-gray-500 space-y-1">
                    <p>Supported formats: JPG, PNG, GIF</p>
                    <p>Maximum file size: 5MB</p>
                    <p>Recommended size: 500x500px</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* QR Code Section */}
          <div className="bg-white rounded-lg shadow border p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Payment QR Code
            </h2>

            <div className="space-y-4">
              {/* Current QR Code Display */}
              {storeSettings?.qrCode?.url && (
                <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
                  <div className="flex-shrink-0">
                    <img
                      src={storeSettings.qrCode.url}
                      alt="Payment QR Code"
                      className="w-20 h-20 object-contain rounded-lg border border-gray-200 bg-white"
                    />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-sm font-medium text-gray-900">
                      Current QR Code
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">
                      Uploaded on{" "}
                      {new Date(
                        storeSettings.qrCode.uploadedAt
                      ).toLocaleDateString()}
                    </p>
                  </div>
                  <button
                    onClick={handleDeleteQRCode}
                    disabled={deleteQRMutation.isPending}
                    className="p-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
                    title="Delete QR Code"
                  >
                    {deleteQRMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                  </button>
                </div>
              )}

              {/* QR Code Upload Area */}
              <div>
                <div
                  className={`border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-gray-400 transition-colors ${
                    qrDragActive ? "border-blue-500 bg-blue-50" : "bg-gray-50"
                  }`}
                  onDragEnter={handleQRDrag}
                  onDragLeave={handleQRDrag}
                  onDragOver={handleQRDrag}
                  onDrop={handleQRDrop}
                  onClick={() => qrFileInputRef.current?.click()}
                >
                  {uploadQRMutation.isPending ? (
                    <div>
                      <Loader2 className="w-8 h-8 mx-auto mb-3 animate-spin text-blue-600" />
                      <p className="text-sm font-medium text-gray-700">
                        Uploading QR Code...
                      </p>
                    </div>
                  ) : (
                    <div>
                      <ImageIcon className="w-8 h-8 mx-auto mb-3 text-gray-400" />
                      <p className="text-sm font-medium text-gray-700 mb-2">
                        {storeSettings?.qrCode?.url
                          ? "Replace QR Code"
                          : "Upload Payment QR Code"}
                      </p>
                      <p className="text-xs text-gray-500">
                        Click to browse or drag and drop your QR code image
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        Supported formats: PNG, JPG, JPEG (Max: 5MB)
                      </p>
                    </div>
                  )}
                </div>

                <input
                  ref={qrFileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleQRFileInputChange}
                  className="hidden"
                />

                <p className="text-sm text-gray-500 mt-3">
                  This QR code will be displayed in the customer app footer
                  along with your UPI ID for easy payments.
                </p>
              </div>
            </div>
          </div>

          {/* Packaging Cost Settings Section */}
          <div className="bg-white rounded-lg shadow border p-6">
            <div className="flex items-center space-x-3 mb-4">
              <Package className="w-5 h-5 text-blue-600" />
              <h2 className="text-lg font-semibold text-gray-900">
                Packaging Cost Settings
              </h2>
            </div>

            {/* Active/Inactive Toggle */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3
                    className="text-lg font-medium"
                    style={{
                      color: isDark
                        ? colors.dark.text.primary
                        : colors.text.primary,
                    }}
                  >
                    Packaging Cost System
                  </h3>
                  <p
                    className="text-sm mt-1"
                    style={{
                      color: isDark
                        ? colors.dark.text.muted
                        : colors.text.muted,
                    }}
                  >
                    {packagingIsActive
                      ? "Packaging costs are currently active and will be calculated based on order value"
                      : "Packaging costs are currently inactive - all orders will have ₹0 packaging cost"}
                  </p>
                </div>
                <button
                  onClick={handleTogglePackagingCost}
                  disabled={updatePackagingMutation.isPending}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 ${
                    packagingIsActive
                      ? "bg-green-600 focus:ring-green-500"
                      : "bg-gray-300 focus:ring-gray-500"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      packagingIsActive ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              <div
                className="p-4 rounded-lg"
                style={{
                  backgroundColor: packagingIsActive
                    ? isDark
                      ? colors.status.success + "20"
                      : colors.status.success + "10"
                    : isDark
                    ? colors.neutral.gray[800]
                    : colors.neutral.gray[100],
                }}
              >
                <div className="flex items-center space-x-2">
                  <div
                    className={`w-3 h-3 rounded-full ${
                      packagingIsActive ? "bg-green-500" : "bg-gray-400"
                    }`}
                  />
                  <span
                    className="text-sm font-medium"
                    style={{
                      color: packagingIsActive
                        ? colors.status.success
                        : isDark
                        ? colors.dark.text.muted
                        : colors.text.muted,
                    }}
                  >
                    {packagingIsActive ? "ACTIVE" : "INACTIVE"}
                  </span>
                </div>
              </div>
            </div>

            {/* Tier Management */}
            {packagingIsActive && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3
                    className="text-lg font-medium"
                    style={{
                      color: isDark
                        ? colors.dark.text.primary
                        : colors.text.primary,
                    }}
                  >
                    Packaging Cost Tiers
                  </h3>
                  <button
                    onClick={handleAddTier}
                    className="inline-flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors hover:opacity-90"
                    style={{
                      backgroundColor: colors.primary[500],
                      color: colors.text.button.primary,
                    }}
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Tier</span>
                  </button>
                </div>

                {packagingTiers.length === 0 && (
                  <div
                    className="p-6 text-center rounded-lg border-2 border-dashed"
                    style={{
                      borderColor: isDark
                        ? colors.dark.border.secondary
                        : colors.border.secondary,
                      backgroundColor: isDark
                        ? colors.dark.background.accent
                        : colors.background.secondary,
                    }}
                  >
                    <Package
                      className="w-12 h-12 mx-auto mb-4 opacity-50"
                      style={{
                        color: isDark
                          ? colors.dark.text.muted
                          : colors.text.muted,
                      }}
                    />
                    <p
                      className="text-sm"
                      style={{
                        color: isDark
                          ? colors.dark.text.muted
                          : colors.text.muted,
                      }}
                    >
                      No packaging cost tiers configured. Add tiers to enable
                      dynamic pricing.
                    </p>
                  </div>
                )}

                {packagingTiers.map((tier, index) => (
                  <div
                    key={index}
                    className="p-4 rounded-lg border"
                    style={{
                      borderColor: isDark
                        ? colors.dark.border.primary
                        : colors.border.primary,
                      backgroundColor: isDark
                        ? colors.dark.background.accent
                        : colors.background.secondary,
                    }}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <h4
                        className="font-medium"
                        style={{
                          color: isDark
                            ? colors.dark.text.primary
                            : colors.text.primary,
                        }}
                      >
                        Tier {index + 1}
                      </h4>
                      {packagingTiers.length > 1 && (
                        <button
                          onClick={() => handleRemoveTier(index)}
                          className="p-1 rounded hover:bg-red-100 transition-colors"
                          style={{ color: colors.status.error }}
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label
                          className="block text-sm font-medium mb-2"
                          style={{
                            color: isDark
                              ? colors.dark.text.primary
                              : colors.text.primary,
                          }}
                        >
                          Min Amount (₹)
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={tier.minAmount}
                          onChange={(e) =>
                            handleUpdateTier(
                              index,
                              "minAmount",
                              parseFloat(e.target.value) || 0
                            )
                          }
                          className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-blue-500"
                          style={{
                            borderColor: isDark
                              ? colors.dark.border.primary
                              : colors.border.primary,
                            backgroundColor: isDark
                              ? colors.dark.background.primary
                              : colors.background.primary,
                            color: isDark
                              ? colors.dark.text.primary
                              : colors.text.primary,
                          }}
                        />
                      </div>

                      <div>
                        <label
                          className="block text-sm font-medium mb-2"
                          style={{
                            color: isDark
                              ? colors.dark.text.primary
                              : colors.text.primary,
                          }}
                        >
                          Max Amount (₹) - Leave empty for no limit
                        </label>
                        <input
                          type="number"
                          min={tier.minAmount + 1}
                          value={tier.maxAmount || ""}
                          onChange={(e) =>
                            handleUpdateTier(
                              index,
                              "maxAmount",
                              e.target.value ? parseFloat(e.target.value) : null
                            )
                          }
                          className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-blue-500"
                          style={{
                            borderColor: isDark
                              ? colors.dark.border.primary
                              : colors.border.primary,
                            backgroundColor: isDark
                              ? colors.dark.background.primary
                              : colors.background.primary,
                            color: isDark
                              ? colors.dark.text.primary
                              : colors.text.primary,
                          }}
                        />
                      </div>

                      <div>
                        <label
                          className="block text-sm font-medium mb-2"
                          style={{
                            color: isDark
                              ? colors.dark.text.primary
                              : colors.text.primary,
                          }}
                        >
                          Packaging Cost (₹)
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={tier.cost}
                          onChange={(e) =>
                            handleUpdateTier(
                              index,
                              "cost",
                              parseFloat(e.target.value) || 0
                            )
                          }
                          className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-blue-500"
                          style={{
                            borderColor: isDark
                              ? colors.dark.border.primary
                              : colors.border.primary,
                            backgroundColor: isDark
                              ? colors.dark.background.primary
                              : colors.background.primary,
                            color: isDark
                              ? colors.dark.text.primary
                              : colors.text.primary,
                          }}
                        />
                      </div>
                    </div>

                    <div className="mt-3">
                      <p
                        className="text-xs"
                        style={{
                          color: isDark
                            ? colors.dark.text.muted
                            : colors.text.muted,
                        }}
                      >
                        Orders from ₹{tier.minAmount.toLocaleString()} to{" "}
                        {tier.maxAmount
                          ? `₹${tier.maxAmount.toLocaleString()}`
                          : "unlimited"}{" "}
                        will have ₹{tier.cost} packaging cost
                      </p>
                    </div>
                  </div>
                ))}

                {packagingTiers.length > 0 && (
                  <div className="flex justify-end">
                    <button
                      onClick={handleSavePackagingTiers}
                      disabled={updatePackagingMutation.isPending}
                      className="inline-flex items-center space-x-2 px-6 py-3 rounded-lg transition-colors disabled:opacity-50 hover:opacity-90"
                      style={{
                        backgroundColor: colors.primary[900],
                        color: colors.text.button.primary,
                      }}
                    >
                      {updatePackagingMutation.isPending ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Package className="w-4 h-4" />
                      )}
                      <span>Save Packaging Tiers</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          
        </div>
      </div>
    </div>
  );
};
