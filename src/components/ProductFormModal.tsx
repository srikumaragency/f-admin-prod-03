import { useState, useRef, useEffect } from "react";
import {
  X,
  AlertCircle,
  CheckCircle,
  Image as ImageIcon,
  Shield,
  ShieldCheck,
  Loader2,
} from "lucide-react";
import { toast } from "react-toastify";
import { Category, Subcategory } from "../types";
import { colors, themeConfig } from "../theme/colors";
import { useProductCodeValidation } from "../hooks/useProductCodeValidation";
import PricingFormSection from "./PricingFormSection";

interface ProductImage {
  file?: File;
  preview: string;
  name: string;
  size: number;
  isValid: boolean;
  errorMessage?: string;
}

interface ProductFormData {
  productCode: string;
  name: string;
  description: string;
  // Legacy price fields
  price: string;
  offerPrice: string;
  // New pricing fields
  basePrice: string;
  profitMarginPercentage: string;
  profitMarginPrice: number;
  discountPercentage: string;
  calculatedOriginalPrice: number;
  categoryId: string;
  subcategoryId: string;
  inStock: boolean;
  bestSeller: boolean;
  featured: boolean;
  tags: string;
  images: ProductImage[];
  // New fields
  isActive: boolean;
  youtubeLink: string;
  stockQuantity: string;
  // New inventory fields
  receivedDate: string;
  caseQuantity: string;
  receivedCase: string;
  brandName: string;
  totalAvailableQuantity: number;
  // Supplier fields
  supplierName: string;
  supplierPhone: string;
  // Customer quantity limit
  maxQuantityPerCustomer: string;
}

interface ProductFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (formData: FormData) => void;
  initialData?: ProductFormData;
  categories?: Category[];
  subcategories?: Subcategory[];
  isSubmitting: boolean;
  isEditing: boolean;
  categoriesLoading?: boolean;
  subcategoriesLoading?: boolean;
  onRetryCategories?: () => void;
  onRetrySubcategories?: () => void;
}

const MAX_FILE_SIZE = 1 * 1024 * 1024; // 1MB
const ALLOWED_FILE_TYPES = ["image/jpeg", "image/jpg", "image/png"];

export const ProductFormModal = ({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  categories = [],
  subcategories = [],
  isSubmitting,
  isEditing,
  categoriesLoading = false,
  subcategoriesLoading = false,
  onRetryCategories,
  onRetrySubcategories,
}: ProductFormModalProps) => {
  const [formData, setFormData] = useState<ProductFormData>({
    productCode: "",
    name: "",
    description:
      "Premium-quality firecrackers, specially for you from suncrackers.com",
    // Legacy price fields
    price: "",
    offerPrice: "",
    // New pricing fields
    basePrice: "",
    profitMarginPercentage: "70",
    profitMarginPrice: 0,
    discountPercentage: "80",
    calculatedOriginalPrice: 0,
    categoryId: "",
    subcategoryId: "",
    inStock: true,
    bestSeller: false,
    featured: false,
    tags: "",
    images: [],
    // Initialize new fields
    isActive: true,
    youtubeLink: "https://www.youtube.com/channel/UC1Lr_DokfuWOJ7mw0SCCCNA",
    stockQuantity: "100", // Default stock quantity
    // Initialize new inventory fields with defaults
    receivedDate: new Date().toISOString().split("T")[0], // Auto-fill today's date
    caseQuantity: "100", // Default case quantity is 100
    receivedCase: "1", // Default received cases is 1
    brandName: "", // No default brand name
    totalAvailableQuantity: 100, // Default total quantity is 100 (auto-synced with stock quantity)
    // Supplier fields
    supplierName: "",
    supplierPhone: "",
    // Customer quantity limit
    maxQuantityPerCustomer: "",
  });

  // State to track if default image should be used
  const [useDefaultImage, setUseDefaultImage] = useState(true);
  // State to track if we're loading the default image
  const [isLoadingDefaultImage, setIsLoadingDefaultImage] = useState(false);
  // State to track images that should be removed from server (for editing)
  const [imagesToRemove, setImagesToRemove] = useState<string[]>([]);
  // State to track if form is currently being submitted to prevent unwanted resets
  const [isFormSubmitting, setIsFormSubmitting] = useState(false);

  // Remove pricing mode - keep it simple

  // Track if totalAvailableQuantity is manually set
  const [isQuantityManuallySet, setIsQuantityManuallySet] = useState(false);

  // Store EXACT user input for database storage (no calculations applied)
  const [rawUserInput, setRawUserInput] = useState({
    basePrice: "",
    profitMarginPercentage: "70",
    profitMarginPrice: "",
    discountPercentage: "80",
    calculatedOriginalPrice: "",
    price: "",
    offerPrice: "",
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  // Product code validation
  const productCodeValidation = useProductCodeValidation(
    formData.productCode,
    isEditing
  );

  // Initialize form data when editing - only when modal opens or initialData changes
  useEffect(() => {
    // Only initialize when modal is opening (not during submission or other state changes)
    if (!isOpen || isFormSubmitting || isSubmitting) return;

    if (initialData) {
      // Debug: Log the initial data to see what we're receiving
      console.log("ProductFormModal: Initial data received:", initialData);
      console.log("CategoryId:", initialData.categoryId);
      console.log("SubcategoryId:", initialData.subcategoryId);

      // Merge initialData with default values to ensure all fields are populated
      const formDataWithDefaults: ProductFormData = {
        productCode: initialData.productCode || "",
        name: initialData.name || "",
        description:
          initialData.description ||
          "Premium-quality firecrackers, specially for you from suncrackers.com",
        // Legacy price fields - Apply precision fixes
        price: initialData.price
          ? parseFloat(
              parseFloat(initialData.price.toString()).toFixed(2)
            ).toString()
          : "",
        offerPrice: initialData.offerPrice
          ? parseFloat(
              parseFloat(initialData.offerPrice.toString()).toFixed(2)
            ).toString()
          : "",
        // New pricing fields - Apply precision fixes and auto-adjust base price for round percentages
        ...(() => {
          const profitMarginPrice = initialData.profitMarginPrice
            ? parseFloat(
                parseFloat(initialData.profitMarginPrice.toString()).toFixed(2)
              )
            : 0;
          const currentBasePrice = parseFloat(initialData.basePrice || "0");

          // Auto-adjust base price for round profit margin percentage
          const adjustedBasePrice =
            profitMarginPrice > 0 && currentBasePrice > 0
              ? calculateBasePriceForRoundPercentage(
                  profitMarginPrice,
                  currentBasePrice
                )
              : currentBasePrice;

          // Calculate the exact percentage with adjusted base price and ROUND to whole number
          const exactPercentage =
            adjustedBasePrice > 0 && profitMarginPrice > 0
              ? Math.round(
                  ((profitMarginPrice - adjustedBasePrice) /
                    adjustedBasePrice) *
                    100
                )
              : Math.round(
                  parseFloat(initialData.profitMarginPercentage || "70")
                );

          return {
            basePrice:
              adjustedBasePrice > 0
                ? adjustedBasePrice.toString()
                : initialData.basePrice || "",
            profitMarginPercentage: exactPercentage.toString(), // Store as whole number string
            profitMarginPrice: profitMarginPrice,
          };
        })(),
        discountPercentage: initialData.discountPercentage || "80",
        calculatedOriginalPrice: initialData.calculatedOriginalPrice
          ? parseFloat(
              parseFloat(
                initialData.calculatedOriginalPrice.toString()
              ).toFixed(2)
            )
          : 0,
        categoryId: initialData.categoryId || "",
        subcategoryId: initialData.subcategoryId || "",
        inStock: initialData.inStock !== undefined ? initialData.inStock : true,
        bestSeller:
          initialData.bestSeller !== undefined ? initialData.bestSeller : false,
        featured:
          initialData.featured !== undefined ? initialData.featured : false,
        tags: initialData.tags || "",
        images: initialData.images
          ? initialData.images.map((img: any) => ({
              preview: img.url,
              name: img.publicId
                ? img.publicId.split("/").pop() || "existing-image"
                : "existing-image",
              size: 0, // Unknown size for existing images
              isValid: true,
              // Store original data for removal tracking
              ...img,
            }))
          : [],
        isActive:
          initialData.isActive !== undefined ? initialData.isActive : true,
        youtubeLink: initialData.youtubeLink || "",
        stockQuantity:
          initialData.stockQuantity ||
          initialData.totalAvailableQuantity?.toString() ||
          "",
        // New inventory fields
        receivedDate: (() => {
          if (initialData.receivedDate) {
            // Convert DD-MM-YYYY to YYYY-MM-DD for date input
            const [day, month, year] = initialData.receivedDate.split("-");
            return `${year}-${month}-${day}`;
          }
          return new Date().toISOString().split("T")[0]; // Auto-fill today's date if empty
        })(),
        caseQuantity: initialData.caseQuantity || "",
        receivedCase: initialData.receivedCase || "",
        brandName: initialData.brandName || "",
        totalAvailableQuantity: initialData.totalAvailableQuantity || 0,
        // Supplier fields
        supplierName: initialData.supplierName || "",
        supplierPhone: initialData.supplierPhone || "",
        // Customer quantity limit
        maxQuantityPerCustomer:
          initialData.maxQuantityPerCustomer?.toString() || "",
      };

      console.log("Setting form data with defaults:", formDataWithDefaults);
      console.log("FormData categoryId:", formDataWithDefaults.categoryId);
      console.log(
        "FormData subcategoryId:",
        formDataWithDefaults.subcategoryId
      );

      setFormData(formDataWithDefaults);

      // Initialize rawUserInput with EXACT database values for editing
      setRawUserInput({
        basePrice: initialData.basePrice || "",
        profitMarginPercentage: initialData.profitMarginPercentage || "70",
        profitMarginPrice: initialData.profitMarginPrice
          ? initialData.profitMarginPrice.toString()
          : "",
        discountPercentage: initialData.discountPercentage || "80",
        calculatedOriginalPrice: initialData.calculatedOriginalPrice
          ? initialData.calculatedOriginalPrice.toString()
          : "",
        price: initialData.price ? initialData.price.toString() : "",
        offerPrice: initialData.offerPrice
          ? initialData.offerPrice.toString()
          : "",
      });

      // If editing and has images, don't use default image
      setUseDefaultImage(
        !initialData.images || initialData.images.length === 0
      );
      // Reset images to remove when editing
      setImagesToRemove([]);
    } else {
      // For new products, start with default image enabled
      setUseDefaultImage(true);
      // Reset images to remove for new products
      setImagesToRemove([]);
    }
  }, [initialData]); // Removed isOpen from dependencies to prevent reset during submission

  // Reset form state when modal closes to ensure clean state on next open
  useEffect(() => {
    if (!isOpen) {
      // Reset form to default state when modal closes
      setFormData({
        productCode: "",
        name: "",
        description:
          "Premium-quality firecrackers, specially for you from suncrackers.com",
        // Legacy price fields
        price: "",
        offerPrice: "",
        // New pricing fields
        basePrice: "",
        profitMarginPercentage: "70",
        profitMarginPrice: 0,
        discountPercentage: "80",
        calculatedOriginalPrice: 0,
        categoryId: "",
        subcategoryId: "",
        inStock: true,
        bestSeller: false,
        featured: false,
        tags: "",
        images: [],
        // Initialize new fields
        isActive: true,
        youtubeLink: "https://www.youtube.com/channel/UC1Lr_DokfuWOJ7mw0SCCCNA",
        stockQuantity: "100", // Default stock quantity
        // Initialize new inventory fields with defaults
        receivedDate: new Date().toISOString().split("T")[0], // Auto-fill today's date
        caseQuantity: "100", // Default case quantity is 100
        receivedCase: "1", // Default received cases is 1
        brandName: "", // No default brand name
        totalAvailableQuantity: 100, // Default total quantity is 100 (auto-synced with stock quantity)
        // Supplier fields
        supplierName: "",
        supplierPhone: "",
        // Customer quantity limit
        maxQuantityPerCustomer: "",
      });
      setImagesToRemove([]);
      setUseDefaultImage(true);
    }
  }, [isOpen]);

  // Reset internal submission flag when external submission completes
  useEffect(() => {
    if (!isSubmitting && isFormSubmitting) {
      setIsFormSubmitting(false);
    }
  }, [isSubmitting, isFormSubmitting]);

  // Silent data fetch only if absolutely necessary
  useEffect(() => {
    if (isOpen) {
      // Only refresh silently if no data is available at all
      if ((!categories || categories.length === 0) && onRetryCategories) {
        onRetryCategories();
      }
      if (
        (!subcategories || subcategories.length === 0) &&
        onRetrySubcategories
      ) {
        onRetrySubcategories();
      }
    }
  }, [isOpen]); // Remove dependencies to prevent constant refreshing

  // Auto-sync Total Available Quantity with Stock Quantity
  useEffect(() => {
    if (formData.stockQuantity) {
      const stockQty = parseInt(formData.stockQuantity);
      if (!isNaN(stockQty) && stockQty >= 0) {
        setFormData((prev) => ({
          ...prev,
          totalAvailableQuantity: stockQty,
        }));
      }
    }
  }, [formData.stockQuantity]);

  // Remove excessive logging

  // Filter subcategories based on selected category
  const filteredSubcategories = subcategories.filter((sub) => {
    // If no category is selected, don't filter subcategories
    if (!formData.categoryId) return true;

    try {
      // Handle both string and object categoryId
      if (typeof sub.categoryId === "string") {
        return sub.categoryId === formData.categoryId;
      } else if (sub.categoryId && typeof sub.categoryId === "object") {
        // Make sure the object has an _id property
        if ("_id" in sub.categoryId) {
          return sub.categoryId._id === formData.categoryId;
        }
      }
      return false;
    } catch (error) {
      return false;
    }
  });

  // Function to calculate total available quantity
  const calculateTotalQuantity = (
    caseQuantity: string,
    receivedCase: string
  ): number => {
    if (!caseQuantity || !receivedCase) return 0;

    // Extract numeric value from caseQuantity (e.g., "qty:100 box" -> 100)
    const qtyMatch = caseQuantity.match(/(\d+)/);
    if (qtyMatch) {
      const qty = parseInt(qtyMatch[1]);
      const cases = parseInt(receivedCase) || 0;
      return cases * qty;
    }
    return 0;
  };

  // Function to calculate pricing from base price and percentages
  const calculatePricing = (
    basePrice: string,
    profitMarginPercentage: string,
    discountPercentage: string
  ) => {
    const base = parseFloat(basePrice) || 0;
    const profitMargin = parseFloat(profitMarginPercentage) || 70;
    const discount = parseFloat(discountPercentage) || 80;

    if (base <= 0) return { profitMarginPrice: 0, calculatedOriginalPrice: 0 };

    // Fix floating-point precision by rounding intermediate calculations
    const profitMarginPrice = parseFloat(
      (base + base * (profitMargin / 100)).toFixed(6)
    );
    const calculatedOriginalPrice = parseFloat(
      (profitMarginPrice / (1 - discount / 100)).toFixed(6)
    );

    return {
      profitMarginPrice: parseFloat(profitMarginPrice.toFixed(2)),
      calculatedOriginalPrice: parseFloat(calculatedOriginalPrice.toFixed(2)),
    };
  };

  // Function to calculate profit margin percentage when profit margin price is edited
  const calculateProfitMarginPercentage = (
    basePrice: string,
    profitMarginPrice: string
  ) => {
    const base = parseFloat(basePrice) || 0;
    const profit = parseFloat(profitMarginPrice) || 0;

    if (base <= 0 || profit <= 0) return 65; // Default

    const profitMarginPercentage = parseFloat(
      (((profit - base) / base) * 100).toFixed(6)
    );
    return Math.max(0, profitMarginPercentage); // Ensure non-negative
  };

  // Function to calculate discount percentage when display original price is edited
  const calculateDiscountPercentage = (
    profitMarginPrice: string,
    calculatedOriginalPrice: string
  ) => {
    const profit = parseFloat(profitMarginPrice) || 0;
    const original = parseFloat(calculatedOriginalPrice) || 0;

    if (profit <= 0 || original <= 0 || profit >= original) return 80; // Default

    const discountPercentage = parseFloat(
      (((original - profit) / original) * 100).toFixed(6)
    );
    return Math.max(0, Math.min(99, discountPercentage)); // Ensure 0-99%
  };

  // Function to calculate base price needed for a round profit margin percentage
  const calculateBasePriceForRoundPercentage = (
    profitMarginPrice: number,
    currentBasePrice: number
  ) => {
    if (profitMarginPrice <= 0) return currentBasePrice;

    // Calculate current exact percentage
    const currentPercentage =
      currentBasePrice > 0
        ? ((profitMarginPrice - currentBasePrice) / currentBasePrice) * 100
        : 65;

    // Round to nearest whole number
    const roundedPercentage = Math.round(currentPercentage);

    // If already round, return current base price
    if (Math.abs(currentPercentage - roundedPercentage) < 0.01) {
      return currentBasePrice;
    }

    // Calculate new base price for rounded percentage
    // Formula: basePrice = profitMarginPrice / (1 + roundedPercentage/100)
    const newBasePrice = profitMarginPrice / (1 + roundedPercentage / 100);

    return parseFloat(newBasePrice.toFixed(2));
  };

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    // Handle manual totalAvailableQuantity change (but it will be overridden by stockQuantity sync)
    if (name === "totalAvailableQuantity") {
      setIsQuantityManuallySet(true);
      setFormData((prev) => ({ ...prev, [name]: parseInt(value) || 0 }));
    }
    // Handle profit margin percentage change - STORE EXACT USER INPUT
    else if (name === "profitMarginPercentage") {
      // Store EXACT user input
      setRawUserInput((prev) => ({ ...prev, [name]: value }));

      const newProfitMarginPercentage = parseFloat(value) || 65;
      const currentProfitMarginPrice =
        parseFloat(formData.profitMarginPrice) || 0;
      const discountPercentage = parseFloat(formData.discountPercentage) || 80;

      // Calculate new base price to achieve the desired profit margin percentage
      // Formula: basePrice = profitMarginPrice / (1 + profitMarginPercentage/100)
      const newBasePrice =
        currentProfitMarginPrice > 0
          ? parseFloat(
              (
                currentProfitMarginPrice /
                (1 + newProfitMarginPercentage / 100)
              ).toFixed(2)
            )
          : parseFloat(formData.basePrice) || 0;

      // Keep profit margin price the same, recalculate display original price
      const { calculatedOriginalPrice } = calculatePricing(
        newBasePrice.toString(),
        value,
        formData.discountPercentage
      );

      // Update rawUserInput with calculated base price (since it's auto-adjusted)
      setRawUserInput((prev) => ({
        ...prev,
        basePrice: newBasePrice.toString(),
      }));

      setFormData((prev) => ({
        ...prev,
        profitMarginPercentage: value,
        basePrice: newBasePrice.toString(), // AUTO-ADJUST BASE PRICE
        calculatedOriginalPrice,
        price: calculatedOriginalPrice.toFixed(2),
        offerPrice: formData.profitMarginPrice.toString(), // KEEP SAME
      }));
    }
    // Handle ALL pricing field changes with bidirectional auto-calculation
    else if (
      name === "basePrice" ||
      name === "profitMarginPrice" ||
      name === "calculatedOriginalPrice" ||
      name === "discountPercentage" ||
      name === "profitMarginPercentage"
    ) {
      // Store EXACT user input
      setRawUserInput((prev) => ({ ...prev, [name]: value }));

      let newFormData = { ...formData, [name]: value };

      // Get current values
      const inputValue = parseFloat(value) || 0;
      const currentBasePrice =
        parseFloat(name === "basePrice" ? value : formData.basePrice) || 0;
      const currentProfitMarginPrice =
        parseFloat(
          name === "profitMarginPrice" ? value : formData.profitMarginPrice
        ) || 0;
      const currentOriginalPrice =
        parseFloat(
          name === "calculatedOriginalPrice"
            ? value
            : formData.calculatedOriginalPrice
        ) || 0;
      const currentProfitMargin =
        parseFloat(
          name === "profitMarginPercentage"
            ? value
            : formData.profitMarginPercentage
        ) || 70;
      const currentDiscount =
        parseFloat(
          name === "discountPercentage" ? value : formData.discountPercentage
        ) || 80;

      // AUTO-CALCULATION LOGIC based on which field was changed
      if (name === "basePrice" && inputValue > 0) {
        // Base Price changed → Calculate Profit Margin Price & Original Price
        const profitMarginPrice = inputValue * (1 + currentProfitMargin / 100);
        const calculatedOriginalPrice =
          profitMarginPrice / (1 - currentDiscount / 100);

        newFormData = {
          ...newFormData,
          profitMarginPrice: parseFloat(profitMarginPrice.toFixed(2)),
          calculatedOriginalPrice: parseFloat(
            calculatedOriginalPrice.toFixed(2)
          ),
        };
      } else if (name === "profitMarginPrice" && inputValue > 0) {
        // Profit Margin Price changed → Calculate Base Price & Original Price
        const basePrice = inputValue / (1 + currentProfitMargin / 100);
        const calculatedOriginalPrice =
          inputValue / (1 - currentDiscount / 100);

        newFormData = {
          ...newFormData,
          basePrice: basePrice.toFixed(2),
          calculatedOriginalPrice: parseFloat(
            calculatedOriginalPrice.toFixed(2)
          ),
        };
      } else if (name === "calculatedOriginalPrice" && inputValue > 0) {
        // Original Price changed → Calculate Profit Margin Price & Base Price
        const profitMarginPrice = inputValue * (1 - currentDiscount / 100);
        const basePrice = profitMarginPrice / (1 + currentProfitMargin / 100);

        newFormData = {
          ...newFormData,
          profitMarginPrice: parseFloat(profitMarginPrice.toFixed(2)),
          basePrice: basePrice.toFixed(2),
        };
      } else if (name === "profitMarginPercentage" && currentBasePrice > 0) {
        // Profit Margin % changed → Recalculate Profit Margin Price & Original Price
        const profitMarginPrice = currentBasePrice * (1 + inputValue / 100);
        const calculatedOriginalPrice =
          profitMarginPrice / (1 - currentDiscount / 100);

        newFormData = {
          ...newFormData,
          profitMarginPrice: parseFloat(profitMarginPrice.toFixed(2)),
          calculatedOriginalPrice: parseFloat(
            calculatedOriginalPrice.toFixed(2)
          ),
        };
      } else if (
        name === "discountPercentage" &&
        currentProfitMarginPrice > 0
      ) {
        // Discount % changed → Recalculate Original Price
        const calculatedOriginalPrice =
          currentProfitMarginPrice / (1 - inputValue / 100);

        newFormData = {
          ...newFormData,
          calculatedOriginalPrice: parseFloat(
            calculatedOriginalPrice.toFixed(2)
          ),
        };
      }

      // Update legacy price fields for compatibility
      const finalProfitMarginPrice =
        parseFloat(newFormData.profitMarginPrice) || 0;
      const finalCalculatedOriginalPrice =
        parseFloat(newFormData.calculatedOriginalPrice) || 0;

      newFormData.price = finalCalculatedOriginalPrice.toFixed(2);
      newFormData.offerPrice = finalProfitMarginPrice.toString();

      // Store calculated values in rawUserInput for database
      // IMPORTANT: Only update fields that weren't directly changed by user
      setRawUserInput((prev) => {
        const updatedRawInput = { ...prev };

        // Only update basePrice in rawUserInput if it wasn't the field being changed
        if (name !== "basePrice") {
          updatedRawInput.basePrice = newFormData.basePrice;
        }

        // Only update profitMarginPrice in rawUserInput if it wasn't the field being changed
        if (name !== "profitMarginPrice") {
          updatedRawInput.profitMarginPrice = finalProfitMarginPrice.toFixed(2);
        }

        // Only update calculatedOriginalPrice in rawUserInput if it wasn't the field being changed
        if (name !== "calculatedOriginalPrice") {
          updatedRawInput.calculatedOriginalPrice =
            finalCalculatedOriginalPrice.toFixed(2);
          updatedRawInput.price = finalCalculatedOriginalPrice.toFixed(2);
        }

        // Update offerPrice only if profitMarginPrice wasn't directly changed
        if (name !== "profitMarginPrice") {
          updatedRawInput.offerPrice = finalProfitMarginPrice.toFixed(2);
        }

        return updatedRawInput;
      });

      setFormData(newFormData);
    }
    // Handle inventory fields with auto-calculation (only if not manually set)
    else if (
      (name === "caseQuantity" || name === "receivedCase") &&
      !isQuantityManuallySet
    ) {
      const newFormData = { ...formData, [name]: value };
      const totalQuantity = calculateTotalQuantity(
        name === "caseQuantity" ? value : formData.caseQuantity,
        name === "receivedCase" ? value : formData.receivedCase
      );
      setFormData((prev) => ({
        ...prev,
        [name]: value,
        totalAvailableQuantity: totalQuantity,
        stockQuantity: totalQuantity.toString(),
      }));
    }
    // Handle legacy price fields - STORE EXACT USER INPUT
    else if (name === "price" || name === "offerPrice") {
      // Store EXACT user input
      setRawUserInput((prev) => ({ ...prev, [name]: value }));
      setFormData((prev) => ({ ...prev, [name]: value }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;

    // Handle mutual exclusivity between bestSeller and featured
    if (name === "bestSeller") {
      if (checked) {
        // If checking bestSeller, uncheck featured
        setFormData((prev) => ({ ...prev, bestSeller: true, featured: false }));
      } else {
        // If unchecking bestSeller, just uncheck it (no featured change)
        setFormData((prev) => ({ ...prev, bestSeller: false }));
      }
    } else if (name === "featured") {
      if (checked) {
        // If checking featured, uncheck bestSeller
        setFormData((prev) => ({ ...prev, featured: true, bestSeller: false }));
      } else {
        // If unchecking featured, just uncheck it (no bestSeller change)
        setFormData((prev) => ({ ...prev, featured: false }));
      }
    } else {
      // Handle other checkboxes normally
      setFormData((prev) => ({ ...prev, [name]: checked }));
    }
  };

  const validateFile = (
    file: File
  ): { isValid: boolean; errorMessage?: string } => {
    // Check file type
    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      return {
        isValid: false,
        errorMessage: "Invalid file type. Only JPG, JPEG, and PNG are allowed.",
      };
    }

    // Check file size
    if (file.size > MAX_FILE_SIZE) {
      const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
      return {
        isValid: false,
        errorMessage: `File too large (${sizeMB}MB). Maximum size is 1MB.`,
      };
    }

    return { isValid: true };
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    // Check if adding these files would exceed the 3 image limit
    const remainingSlots = 3 - formData.images.length;
    if (files.length > remainingSlots) {
      alert(
        `You can only add ${remainingSlots} more image${
          remainingSlots !== 1 ? "s" : ""
        }. You currently have ${formData.images.length} image${
          formData.images.length !== 1 ? "s" : ""
        }. Please select fewer files or remove some existing images first.`
      );
      // Reset the file input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      return;
    }

    const newImages: ProductImage[] = [];
    let hasInvalidFiles = false;

    Array.from(files).forEach((file) => {
      const validation = validateFile(file);

      if (!validation.isValid) {
        hasInvalidFiles = true;
      }

      // Create a preview URL for the image
      const preview = URL.createObjectURL(file);

      newImages.push({
        file,
        preview,
        name: file.name,
        size: file.size,
        isValid: validation.isValid,
        errorMessage: validation.errorMessage,
      });
    });

    if (hasInvalidFiles) {
      // Show a warning but still add the images to the form so user can see the errors
      toast.warning(
        "Some files have validation errors. Please check and remove them before submitting."
      );
    }

    setFormData((prev) => {
      // Add new images to existing ones (don't replace, just add)
      const updatedImages = [...prev.images, ...newImages].slice(0, 3); // Limit to 3 images total

      return {
        ...prev,
        images: updatedImages,
      };
    });

    // Disable default image when user adds their own images
    if (newImages.length > 0) {
      setUseDefaultImage(false);
    }

    // Reset the file input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const removeImage = (index: number) => {
    const imageToRemove = formData.images[index];

    // If it's an invalid image, remove without confirmation
    if (!imageToRemove.isValid) {
      const newImages = formData.images.filter((_, i) => i !== index);
      setFormData((prev) => ({
        ...prev,
        images: newImages,
      }));
      // Re-enable default image if no images left and not editing
      if (newImages.length === 0 && !isEditing) {
        setUseDefaultImage(true);
      }
      return;
    }

    // For valid images, ask for confirmation
    if (window.confirm(`Are you sure you want to remove this image?`)) {
      const newImages = formData.images.filter((_, i) => i !== index);

      // If this is an existing image (has publicId) and we're editing, track it for removal
      if (isEditing && (imageToRemove as any).publicId) {
        setImagesToRemove((prev) => [...prev, (imageToRemove as any).publicId]);
      }

      setFormData((prev) => ({
        ...prev,
        images: newImages,
      }));

      // Re-enable default image if no images left and not editing
      if (newImages.length === 0 && !isEditing) {
        setUseDefaultImage(true);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Set submission flag to prevent form resets during submission
    setIsFormSubmitting(true);

    // Check product code validation for new products
    if (!isEditing) {
      if (!formData.productCode) {
        toast.error("Please enter a product code.");
        setIsFormSubmitting(false);
        return;
      }

      // Auto-verify the product code if it hasn't been checked yet
      if (
        !productCodeValidation.hasChecked &&
        formData.productCode.length >= 3
      ) {
        productCodeValidation.verifyProductCode();
        toast.info("Verifying product code...");
        setIsFormSubmitting(false);
        return;
      }

      if (
        productCodeValidation.hasChecked &&
        !productCodeValidation.isAvailable
      ) {
        toast.error(
          "Product code is not available. Please choose a different code."
        );
        setIsFormSubmitting(false);
        return;
      }
    }

    // Check if there are any invalid images
    const hasInvalidImages = formData.images.some((img) => !img.isValid);
    if (hasInvalidImages) {
      toast.error("Please remove invalid images before submitting.");
      setIsFormSubmitting(false);
      return;
    }

    // For new products, we always have an image (either user uploaded or default)
    // For editing, check if at least one image is provided
    if (isEditing && formData.images.length === 0) {
      toast.error("Please upload at least one image.");
      setIsFormSubmitting(false);
      return;
    }

    // Check if base price is provided
    if (!formData.basePrice || parseFloat(formData.basePrice) <= 0) {
      toast.error("Please enter a valid base price.");
      setIsFormSubmitting(false);
      return;
    }

    // Validate supplier phone format only if provided
    if (formData.supplierPhone && formData.supplierPhone.trim()) {
      const phoneRegex = /^[0-9]{10}$/;
      if (!phoneRegex.test(formData.supplierPhone)) {
        toast.error("Please enter a valid 10-digit phone number.");
        setIsFormSubmitting(false);
        return;
      }
    }

    // Check if categories are available
    if (categories.length === 0) {
      toast.error(
        "Categories are not available. Please refresh and try again."
      );
      setIsFormSubmitting(false);
      return;
    }

    // Check if a category is selected
    if (!formData.categoryId) {
      toast.error("Please select a category.");
      setIsFormSubmitting(false);
      return;
    }

    // Check if subcategories are available for the selected category
    if (filteredSubcategories.length === 0) {
      toast.error(
        "No subcategories available for the selected category. Please select a different category or refresh subcategories."
      );
      setIsFormSubmitting(false);
      return;
    }

    // Check if a subcategory is selected
    if (!formData.subcategoryId) {
      toast.error("Please select a subcategory.");
      setIsFormSubmitting(false);
      return;
    }

    // Check if either base price OR profit margin price is provided and valid
    const hasValidBasePrice =
      formData.basePrice && parseFloat(formData.basePrice) > 0;
    const hasValidProfitMarginPrice =
      formData.profitMarginPrice &&
      parseFloat(formData.profitMarginPrice.toString()) > 0;

    if (!hasValidBasePrice && !hasValidProfitMarginPrice) {
      toast.error(
        "Please enter either a valid Base Price OR Profit Margin Price greater than 0."
      );
      setIsFormSubmitting(false);
      return;
    }

    // Create FormData object for multipart/form-data submission
    const submitData = new FormData();
    if (!isEditing) {
      submitData.append("productCode", formData.productCode);
    }
    submitData.append("name", formData.name);
    submitData.append("description", formData.description);

    // New pricing fields - USE EXACT USER INPUT FROM rawUserInput
    console.log("🔥 SUBMITTING EXACT USER INPUT:", rawUserInput);
    console.log("📊 FormData (calculated values):", {
      basePrice: formData.basePrice,
      profitMarginPercentage: formData.profitMarginPercentage,
      profitMarginPrice: formData.profitMarginPrice,
      discountPercentage: formData.discountPercentage,
      calculatedOriginalPrice: formData.calculatedOriginalPrice,
    });

    submitData.append(
      "basePrice",
      rawUserInput.basePrice || formData.basePrice
    );
    submitData.append(
      "profitMarginPercentage",
      rawUserInput.profitMarginPercentage || formData.profitMarginPercentage
    );
    submitData.append(
      "discountPercentage",
      rawUserInput.discountPercentage || formData.discountPercentage
    );

    // Add calculated pricing fields - USE EXACT VALUES FROM rawUserInput
    if (rawUserInput.profitMarginPrice) {
      submitData.append("profitMarginPrice", rawUserInput.profitMarginPrice);
    }
    if (rawUserInput.calculatedOriginalPrice) {
      submitData.append(
        "calculatedOriginalPrice",
        rawUserInput.calculatedOriginalPrice
      );
    }

    // Legacy price fields - USE EXACT USER INPUT FROM rawUserInput
    submitData.append("price", rawUserInput.price || formData.price);
    if (rawUserInput.offerPrice || formData.offerPrice) {
      submitData.append(
        "offerPrice",
        rawUserInput.offerPrice || formData.offerPrice
      );
    }

    submitData.append("categoryId", formData.categoryId);
    submitData.append("subcategoryId", formData.subcategoryId);
    submitData.append("inStock", formData.inStock ? "true" : "false");
    submitData.append("bestSeller", formData.bestSeller ? "true" : "false");
    submitData.append("featured", formData.featured ? "true" : "false");

    // Add new fields
    submitData.append("isActive", String(formData.isActive));

    if (formData.youtubeLink) {
      submitData.append("youtubeLink", formData.youtubeLink);
    }

    // Stock quantity should match total available quantity
    const finalStockQuantity = formData.totalAvailableQuantity || 0;
    submitData.append("stockQuantity", finalStockQuantity.toString());

    if (formData.tags) {
      submitData.append("tags", formData.tags);
    }

    // New inventory fields - always send these fields
    // Convert date from YYYY-MM-DD to DD-MM-YYYY format for backend
    const convertDateFormat = (dateStr: string) => {
      if (!dateStr) return "";
      const [year, month, day] = dateStr.split("-");
      return `${day}-${month}-${year}`;
    };
    submitData.append(
      "receivedDate",
      convertDateFormat(formData.receivedDate) || ""
    );
    submitData.append("caseQuantity", formData.caseQuantity || "");
    submitData.append("receivedCase", formData.receivedCase || "");
    submitData.append("brandName", formData.brandName || "");
    submitData.append(
      "totalAvailableQuantity",
      formData.totalAvailableQuantity
        ? formData.totalAvailableQuantity.toString()
        : "0"
    );

    // Supplier fields - always send these fields
    submitData.append("supplierName", formData.supplierName || "");
    submitData.append("supplierPhone", formData.supplierPhone || "");

    // Customer quantity limit
    submitData.append(
      "maxQuantityPerCustomer",
      formData.maxQuantityPerCustomer || ""
    );

    // Add images to remove (for editing)
    if (isEditing && imagesToRemove.length > 0) {
      submitData.append("removeImages", imagesToRemove.join(","));
    }

    // Append image files and existing image data
    if (formData.images.length > 0) {
      // Send new image files
      formData.images.forEach((img) => {
        if (img.file) {
          submitData.append("images", img.file);
        }
      });

      // For editing: send existing images that should be kept
      if (isEditing) {
        const existingImagesToKeep = formData.images
          .filter((img) => !img.file && (img as any).publicId) // Existing images without file
          .map((img) => ({
            url: (img as any).url,
            publicId: (img as any).publicId,
          }));

        if (existingImagesToKeep.length > 0) {
          submitData.append("keepImages", JSON.stringify(existingImagesToKeep));
        }
      }
    } else if (!isEditing && useDefaultImage) {
      // No user images and creating new product, fetch and append default image
      setIsLoadingDefaultImage(true);
      try {
        const response = await fetch("/defaultimage.jpg");
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const blob = await response.blob();
        const defaultImageFile = new File([blob], "defaultimage.jpg", {
          type: blob.type || "image/jpeg",
        });
        submitData.append("images", defaultImageFile);
      } catch (error) {
        console.error("Failed to load default image:", error);
        toast.error(
          "Failed to load default image. Please upload an image manually."
        );
        setIsLoadingDefaultImage(false);
        setIsFormSubmitting(false);
        return;
      } finally {
        setIsLoadingDefaultImage(false);
      }
    }

    // Debug: Log form data before submission
    console.log("Form submission data:");
    console.log("Images in form:", formData.images.length);
    console.log("Images to remove:", imagesToRemove);
    for (let [key, value] of submitData.entries()) {
      if (key === "keepImages") {
        console.log(`${key}:`, JSON.parse(value as string));
      } else {
        console.log(`${key}:`, value);
      }
    }

    try {
      onSubmit(submitData);
    } catch (error) {
      // Reset submission flag if there's an error
      setIsFormSubmitting(false);
      throw error;
    }
  };

  if (!isOpen) return null;

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-2 sm:p-4 overflow-y-auto">
      <div
        ref={modalRef}
        className="rounded-lg sm:rounded-xl p-3 sm:p-6 max-w-2xl w-full my-4 sm:my-8 max-h-[95vh] sm:max-h-[90vh] overflow-y-auto shadow-2xl border"
        style={{
          backgroundColor: colors.background.primary,
          borderRadius: themeConfig.borderRadius,
          borderColor: colors.border.primary,
        }}
      >
        <div
          className="flex items-center justify-between mb-4 sm:mb-6 sticky top-0 z-10 py-2 border-b"
          style={{
            backgroundColor: colors.background.primary,
            borderColor: colors.border.primary,
          }}
        >
          <div className="flex items-center min-w-0 flex-1">
            <h3
              className="text-base sm:text-lg font-semibold truncate"
              style={{ color: colors.text.primary }}
            >
              {isEditing ? "Edit Product" : "Create Product"}
            </h3>
            {process.env.NODE_ENV === "development" && (
              <button
                type="button"
                onClick={() => {
                  // Debug info (development only)
                  console.log("Current form state:", formData);
                  console.log("Categories:", categories);
                  console.log("Subcategories:", subcategories);
                  console.log("Filtered subcategories:", filteredSubcategories);
                }}
                className="ml-2 sm:ml-3 text-xs  hover:text-gray-700  px-1.5 sm:px-2 py-1 rounded hidden sm:block"
                style={{ color: colors.text.muted }}
                style={{ backgroundColor: colors.neutral.gray[100] }}
              >
                Debug
              </button>
            )}
          </div>
          <button
            onClick={onClose}
            className="hover:text-gray-600 p-1 flex-shrink-0"
            style={{ color: colors.text.muted }}
          >
            <X size={20} className="sm:w-6 sm:h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            {/* Product Code */}
            <div className="sm:col-span-2">
              <label
                className="block text-sm font-medium  dark:text-gray-300 mb-1 sm:mb-2"
                style={{ color: colors.text.secondary }}
              >
                Product Code*
              </label>
              <div className="relative">
                <input
                  type="text"
                  name="productCode"
                  value={formData.productCode}
                  onChange={(e) => {
                    // Only allow alphanumeric characters and convert to uppercase
                    const value = e.target.value
                      .replace(/[^A-Za-z0-9]/g, "")
                      .toUpperCase();
                    setFormData((prev) => ({
                      ...prev,
                      productCode: value,
                    }));
                  }}
                  className={`w-full px-3 py-2 sm:py-2.5 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm sm:text-base focus:ring-2 transition-all ${
                    productCodeValidation.isChecking
                      ? "border-yellow-300 focus:ring-yellow-500 focus:border-yellow-500"
                      : productCodeValidation.hasChecked
                      ? productCodeValidation.isAvailable
                        ? "border-green-300 focus:ring-green-500 focus:border-green-500"
                        : "border-red-300 focus:ring-red-500 focus:border-red-500"
                      : "border-gray-300 dark:border-gray-600 focus:ring-blue-500 focus:border-blue-500"
                  } ${isEditing ? "bg-gray-100 dark:bg-gray-600" : ""}`}
                  style={{ borderRadius: themeConfig.borderRadius }}
                  placeholder="e.g., ABC123"
                  required
                  disabled={isEditing}
                  maxLength={20}
                />

                {/* Validation Icon */}
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex items-center space-x-1">
                  {productCodeValidation.isChecking && (
                    <Loader2 className="w-4 h-4 text-yellow-500 animate-spin" />
                  )}
                  {productCodeValidation.hasChecked &&
                    !productCodeValidation.isChecking && (
                      <>
                        {productCodeValidation.isAvailable ? (
                          <ShieldCheck className="w-4 h-4 text-green-500" />
                        ) : (
                          <Shield className="w-4 h-4 text-red-500" />
                        )}
                      </>
                    )}
                  {!isEditing &&
                    formData.productCode.length >= 3 &&
                    !productCodeValidation.isChecking &&
                    !productCodeValidation.hasChecked && (
                      <button
                        type="button"
                        onClick={productCodeValidation.verifyProductCode}
                        className="text-xs   px-2 py-1 rounded hover:bg-blue-600 transition-colors"
                        style={{ backgroundColor: colors.secondary[500] }}
                        style={{ color: colors.text.inverse }}
                      >
                        Verify
                      </button>
                    )}
                  {!isEditing &&
                    formData.productCode.length > 0 &&
                    formData.productCode.length < 3 && (
                      <span
                        className="text-xs"
                        style={{ color: colors.text.muted }}
                      >
                        Min 3 chars
                      </span>
                    )}
                </div>
              </div>

              {/* Validation Message */}
              {productCodeValidation.message && (
                <p
                  className={`text-xs mt-1 ${
                    productCodeValidation.isChecking
                      ? "text-yellow-600"
                      : productCodeValidation.isAvailable
                      ? "text-green-600"
                      : "text-red-600"
                  }`}
                >
                  {productCodeValidation.message}
                </p>
              )}

              {!isEditing && (
                <p
                  className="text-xs  mt-1"
                  style={{ color: colors.text.muted }}
                >
                  Alphanumeric characters only (A-Z, 0-9). Code will be
                  converted to uppercase.
                </p>
              )}
            </div>

            {/* Product Name */}
            <div className="sm:col-span-2">
              <label
                className="block text-sm font-medium  dark:text-gray-300 mb-1 sm:mb-2"
                style={{ color: colors.text.secondary }}
              >
                Product Name*
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className="w-full px-3 py-2 sm:py-2.5 border rounded-lg text-sm sm:text-base focus:ring-2 focus:border-blue-500 transition-all"
                style={{
                  borderColor: colors.border.secondary,
                  color: colors.text.primary,
                  backgroundColor: colors.background.primary,
                  borderRadius: themeConfig.borderRadius,
                }}
                required
              />
            </div>

            {/* Pricing Section */}
            <div className="sm:col-span-2">
              <PricingFormSection
                basePrice={rawUserInput.basePrice || formData.basePrice}
                profitMarginPercentage={
                  rawUserInput.profitMarginPercentage ||
                  formData.profitMarginPercentage
                }
                discountPercentage={
                  rawUserInput.discountPercentage || formData.discountPercentage
                }
                profitMarginPrice={
                  rawUserInput.profitMarginPrice
                    ? parseFloat(rawUserInput.profitMarginPrice)
                    : formData.profitMarginPrice
                }
                calculatedOriginalPrice={
                  rawUserInput.calculatedOriginalPrice
                    ? parseFloat(rawUserInput.calculatedOriginalPrice)
                    : formData.calculatedOriginalPrice
                }
                onBasepriceChange={handleInputChange}
                onProfitMarginChange={handleInputChange}
                onDiscountPercentageChange={handleInputChange}
                onProfitMarginPriceChange={handleInputChange}
                onCalculatedOriginalPriceChange={handleInputChange}
              />
            </div>

            {/* Category */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label
                  className="block text-sm font-medium  dark:text-gray-300"
                  style={{ color: colors.text.secondary }}
                >
                  Category*
                </label>
                {onRetryCategories && (
                  <button
                    type="button"
                    onClick={onRetryCategories}
                    className="text-xs transition-colors"
                    style={{ color: colors.primary.medium }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = colors.hover.primary;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = colors.primary.medium;
                    }}
                  >
                    Refresh Categories
                  </button>
                )}
              </div>

              <div className="relative">
                {categoriesLoading && (
                  <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                    <div
                      className="w-4 h-4 border-t-2  rounded-full animate-spin"
                      style={{ borderColor: colors.secondary[500] }}
                    ></div>
                  </div>
                )}

                <select
                  name="categoryId"
                  value={formData.categoryId}
                  onChange={(e) => {
                    handleInputChange(e);
                    setFormData((prev) => ({ ...prev, subcategoryId: "" }));
                  }}
                  className={`w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                    categoriesLoading ? "pr-10" : ""
                  }`}
                  style={{ borderRadius: themeConfig.borderRadius }}
                  required
                  disabled={categoriesLoading}
                >
                  <option value="">Select Category</option>
                  {categories.map((category) => (
                    <option key={category._id} value={category._id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              {categories.length === 0 && !categoriesLoading && (
                <p className="text-xs text-red-500 mt-1">
                  No categories available. Please refresh.
                </p>
              )}
            </div>

            {/* Subcategory */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label
                  className="block text-sm font-medium  dark:text-gray-300"
                  style={{ color: colors.text.secondary }}
                >
                  Subcategory*
                </label>
                {onRetrySubcategories && (
                  <button
                    type="button"
                    onClick={onRetrySubcategories}
                    className="text-xs transition-colors"
                    style={{ color: colors.primary.medium }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = colors.hover.primary;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = colors.primary.medium;
                    }}
                  >
                    Refresh Subcategories
                  </button>
                )}
              </div>

              <div className="relative">
                {subcategoriesLoading && (
                  <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                    <div
                      className="w-4 h-4 border-t-2  rounded-full animate-spin"
                      style={{ borderColor: colors.secondary[500] }}
                    ></div>
                  </div>
                )}

                <select
                  name="subcategoryId"
                  value={formData.subcategoryId}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                    subcategoriesLoading ? "pr-10" : ""
                  }`}
                  style={{ borderRadius: themeConfig.borderRadius }}
                  disabled={!formData.categoryId || subcategoriesLoading}
                  required
                >
                  <option value="">Select Subcategory</option>
                  {filteredSubcategories.map((subcategory) => (
                    <option key={subcategory._id} value={subcategory._id}>
                      {subcategory.name}
                    </option>
                  ))}
                </select>
              </div>

              {formData.categoryId &&
                filteredSubcategories.length === 0 &&
                !subcategoriesLoading && (
                  <p className="text-xs text-red-500 mt-1">
                    No subcategories available for this category. Please refresh
                    or select a different category.
                  </p>
                )}
            </div>

            {/* Tags */}
            <div className="md:col-span-2">
              <label
                className="block text-sm font-medium  dark:text-gray-300 mb-2"
                style={{ color: colors.text.secondary }}
              >
                Tags (comma-separated)
              </label>
              <input
                type="text"
                name="tags"
                value={formData.tags}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border  dark:border-gray-600 rounded-lg  dark:bg-gray-700  dark:text-white"
                style={{ borderColor: colors.border.secondary }}
                style={{ color: colors.text.primary }}
                style={{ backgroundColor: colors.background.primary }}
                style={{ borderRadius: themeConfig.borderRadius }}
                placeholder="e.g., spicy, bestseller, premium"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label
              className="block text-sm font-medium  dark:text-gray-300 mb-2"
              style={{ color: colors.text.secondary }}
            >
              Description*
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={3}
              className="w-full px-3 py-2 border  dark:border-gray-600 rounded-lg  dark:bg-gray-700  dark:text-white"
              style={{ borderColor: colors.border.secondary }}
              style={{ color: colors.text.primary }}
              style={{ backgroundColor: colors.background.primary }}
              style={{ borderRadius: themeConfig.borderRadius }}
              placeholder="Premium-quality firecrackers, specially for you from suncrackers.com"
              required
            />
          </div>

          {/* Image Upload */}
          <div>
            <label
              className="block text-sm font-medium  dark:text-gray-300 mb-2"
              style={{ color: colors.text.secondary }}
            >
              Product Images {isEditing ? "*" : ""} (Max 3 images, 1MB each,
              JPG/PNG only)
              {!isEditing && (
                <span
                  className="block text-xs font-normal mt-1"
                  style={{ color: colors.primary.medium }}
                >
                  Default image will be used if no images are uploaded
                </span>
              )}
            </label>

            <div
              className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2  border-dashed rounded-lg"
              style={{ borderColor: colors.border.secondary }}
              onDragOver={(e) => {
                e.preventDefault();
                e.stopPropagation();
                e.currentTarget.classList.add("border-blue-500");
              }}
              onDragLeave={(e) => {
                e.preventDefault();
                e.stopPropagation();
                e.currentTarget.classList.remove("border-blue-500");
              }}
              onDrop={(e) => {
                e.preventDefault();
                e.stopPropagation();
                e.currentTarget.classList.remove("border-blue-500");

                if (formData.images.length >= 3) {
                  toast.warning("Maximum number of images (3) reached");
                  return;
                }

                const droppedFiles = Array.from(e.dataTransfer.files).filter(
                  (file) => file.type.startsWith("image/")
                );

                if (droppedFiles.length === 0) {
                  toast.error("Please drop image files only");
                  return;
                }

                // Create a synthetic event object to reuse our existing handler
                const syntheticEvent = {
                  target: {
                    files: droppedFiles,
                  },
                } as React.ChangeEvent<HTMLInputElement>;

                handleFileChange(syntheticEvent);
              }}
            >
              <div className="space-y-1 text-center">
                <ImageIcon
                  className="mx-auto h-12 w-12"
                  style={{ color: colors.text.muted }}
                />
                <div
                  className="flex text-sm"
                  style={{ color: colors.text.secondary }}
                >
                  <label
                    htmlFor="file-upload"
                    className="relative cursor-pointer  rounded-md font-medium focus-within:outline-none transition-colors"
                    style={{ color: colors.primary.medium }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = colors.hover.primary;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = colors.primary.medium;
                    }}
                    style={{ backgroundColor: colors.background.primary }}
                  >
                    <span>Upload images</span>
                    <input
                      id="file-upload"
                      name="file-upload"
                      type="file"
                      className="sr-only"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      accept=".jpg,.jpeg,.png"
                      multiple={formData.images.length < 3}
                      disabled={formData.images.length >= 3}
                    />
                  </label>
                  <p className="pl-1">or drag and drop</p>
                </div>
                <p className="text-xs" style={{ color: colors.text.muted }}>
                  PNG, JPG, JPEG up to 1MB
                </p>
                {formData.images.length >= 3 && (
                  <p className="text-xs text-yellow-500">
                    Maximum number of images (3) reached
                  </p>
                )}
                <p className="text-xs" style={{ color: colors.text.muted }}>
                  {3 - formData.images.length} of 3 image slots available
                </p>
                {isEditing && formData.images.length > 0 && (
                  <p
                    className="text-xs mt-1"
                    style={{ color: colors.primary.medium }}
                  >
                    💡 Click the ✕ button on any image to remove it permanently
                  </p>
                )}
              </div>
            </div>

            {/* Image Previews */}
            {(formData.images.length > 0 ||
              (!isEditing && useDefaultImage)) && (
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Show default image if no user images and not editing */}
                {!isEditing &&
                  useDefaultImage &&
                  formData.images.length === 0 && (
                    <div
                      className="relative border rounded-lg overflow-hidden"
                      style={{ borderColor: colors.primary[300] }}
                    >
                      <img
                        src="/defaultimage.jpg"
                        alt="Default product image"
                        className="w-full h-32 object-cover"
                      />
                      <div
                        className="p-2  dark:bg-gray-700 text-xs"
                        style={{ backgroundColor: colors.background.primary }}
                      >
                        <div
                          className="truncate font-medium"
                          style={{ color: colors.primary.medium }}
                        >
                          Default Image
                        </div>
                        <div className="flex items-center justify-between mt-1">
                          <span style={{ color: colors.primary.medium }}>
                            Will be used automatically
                          </span>
                          <CheckCircle
                            size={16}
                            style={{ color: colors.secondary[500] }}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                {/* Show user uploaded images */}
                {formData.images.map((image, index) => (
                  <div
                    key={index}
                    className={`relative border rounded-lg overflow-hidden ${
                      image.isValid ? "border-green-300" : "border-red-300"
                    }`}
                  >
                    <img
                      src={image.preview}
                      alt={`Preview ${index}`}
                      className="w-full h-32 object-cover"
                    />
                    <div className="absolute top-2 right-2">
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="bg-red-500  rounded-full p-1 hover:bg-red-600"
                        style={{ color: colors.text.inverse }}
                      >
                        <X size={16} />
                      </button>
                    </div>
                    <div
                      className="p-2  dark:bg-gray-700 text-xs"
                      style={{ backgroundColor: colors.background.primary }}
                    >
                      <div className="flex items-center justify-between">
                        <div className="truncate">{image.name}</div>
                        {/* Show indicator for existing vs new images */}
                        {(image as any).publicId && !image.file ? (
                          <span
                            className="text-xs px-1 rounded"
                            style={{
                              color: colors.primary[500],
                              backgroundColor: colors.primary[100],
                            }}
                          >
                            Existing
                          </span>
                        ) : (
                          <span className="text-green-500 text-xs bg-green-100 px-1 rounded">
                            New
                          </span>
                        )}
                      </div>
                      <div className="flex items-center justify-between mt-1">
                        <span>
                          {image.size > 0
                            ? formatFileSize(image.size)
                            : "Unknown size"}
                        </span>
                        {image.isValid ? (
                          <CheckCircle size={16} className="text-green-500" />
                        ) : (
                          <div className="flex items-center text-red-500">
                            <AlertCircle size={16} className="mr-1" />
                            <span className="truncate">
                              {image.errorMessage}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Toggles */}
          <div className="flex flex-wrap gap-4 sm:gap-6">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                name="inStock"
                checked={formData.inStock}
                onChange={handleCheckboxChange}
                className="rounded"
              />
              <span
                className="text-sm  dark:text-gray-300"
                style={{ color: colors.text.secondary }}
              >
                In Stock
              </span>
            </label>

            {/* Best Seller and Featured Product - Mutually Exclusive */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4
                  className="text-sm font-medium  dark:text-gray-300"
                  style={{ color: colors.text.secondary }}
                >
                  Product Highlights
                </h4>
                <div
                  className="flex items-center space-x-1 text-xs"
                  style={{ color: colors.primary.medium }}
                >
                  <AlertCircle size={14} />
                  <span>Optional - Choose one or none</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label
                  className={`flex items-center space-x-2 p-3 rounded-lg border-2 transition-all cursor-pointer ${
                    formData.bestSeller
                      ? "border-yellow-400 bg-yellow-50 dark:bg-yellow-900/20 dark:border-yellow-500"
                      : formData.featured
                      ? "border-gray-200 bg-gray-50 dark:bg-gray-800 dark:border-gray-600 opacity-60 cursor-not-allowed"
                      : "border-gray-200 bg-white dark:bg-gray-700 dark:border-gray-600 hover:border-yellow-300 hover:bg-yellow-50 dark:hover:bg-yellow-900/10"
                  }`}
                >
                  <input
                    type="checkbox"
                    name="bestSeller"
                    checked={formData.bestSeller}
                    onChange={handleCheckboxChange}
                    disabled={formData.featured}
                    className="rounded text-yellow-600 focus:ring-yellow-500 disabled:opacity-50"
                  />
                  <div className="flex items-center space-x-2">
                    <div className="flex items-center justify-center w-6 h-6 rounded-full bg-yellow-100 dark:bg-yellow-900/30">
                      <svg
                        className="w-3 h-3 text-yellow-600 dark:text-yellow-400"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    </div>
                    <span
                      className="text-sm font-medium  dark:text-gray-300"
                      style={{ color: colors.text.secondary }}
                    >
                      Best Seller
                    </span>
                  </div>
                </label>

                <label
                  className={`flex items-center space-x-2 p-3 rounded-lg border-2 transition-all cursor-pointer ${
                    formData.featured
                      ? "border-purple-400 bg-purple-50 dark:bg-purple-900/20 dark:border-purple-500"
                      : formData.bestSeller
                      ? "border-gray-200 bg-gray-50 dark:bg-gray-800 dark:border-gray-600 opacity-60 cursor-not-allowed"
                      : "border-gray-200 bg-white dark:bg-gray-700 dark:border-gray-600 hover:border-purple-300 hover:bg-purple-50 dark:hover:bg-purple-900/10"
                  }`}
                >
                  <input
                    type="checkbox"
                    name="featured"
                    checked={formData.featured}
                    onChange={handleCheckboxChange}
                    disabled={formData.bestSeller}
                    className="rounded text-purple-600 focus:ring-purple-500 disabled:opacity-50"
                  />
                  <div className="flex items-center space-x-2">
                    <div className="flex items-center justify-center w-6 h-6 rounded-full bg-purple-100 dark:bg-purple-900/30">
                      <svg
                        className="w-3 h-3 text-purple-600 dark:text-purple-400"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                    <span
                      className="text-sm font-medium  dark:text-gray-300"
                      style={{ color: colors.text.secondary }}
                    >
                      Featured
                    </span>
                  </div>
                </label>
              </div>

              <div
                className="flex items-start space-x-2 p-3  dark:bg-gray-800/50 rounded-lg border  dark:border-gray-700"
                style={{ borderColor: colors.border.primary }}
                style={{ backgroundColor: colors.background.secondary }}
              >
                <div className="flex-shrink-0 mt-0.5">
                  <svg
                    className="w-4 h-4  dark:text-gray-400"
                    style={{ color: colors.text.secondary }}
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <div
                  className="text-xs  dark:text-gray-300"
                  style={{ color: colors.text.secondary }}
                >
                  <p className="font-medium">
                    {formData.bestSeller
                      ? "Best Seller Selected"
                      : formData.featured
                      ? "Featured Product Selected"
                      : "Regular Product"}
                  </p>
                  <p className="mt-1">
                    {formData.bestSeller || formData.featured
                      ? `This product will be highlighted as ${
                          formData.bestSeller
                            ? "a best seller"
                            : "a featured item"
                        } in the store. You can uncheck to make it a regular product.`
                      : "This is a regular product with no special highlighting. You can optionally mark it as Featured or Best Seller."}
                  </p>
                </div>
              </div>
            </div>

            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                name="isActive"
                checked={formData.isActive}
                onChange={handleCheckboxChange}
                className="rounded"
              />
              <span
                className="text-sm  dark:text-gray-300"
                style={{ color: colors.text.secondary }}
              >
                Active
              </span>
            </label>
          </div>

          {/* Inventory Management Section */}
          <div className="sm:col-span-2">
            <h3
              className="text-lg font-medium  dark:text-white mb-4 flex items-center gap-2"
              style={{ color: colors.text.primary }}
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"
                />
              </svg>
              Inventory Management
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Brand Name */}
              <div>
                <label
                  className="block text-sm font-medium  dark:text-gray-300 mb-1 sm:mb-2"
                  style={{ color: colors.text.secondary }}
                >
                  Brand Name
                </label>
                <input
                  type="text"
                  name="brandName"
                  value={formData.brandName}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 sm:py-2.5 border  dark:border-gray-600 rounded-lg  dark:bg-gray-700  dark:text-white text-sm sm:text-base focus:ring-2  focus:border-blue-500 transition-all"
                  focus:style={{
                    boxShadow: `0 0 0 3px ${colors.focus.ring}40`,
                  }}
                  style={{ borderColor: colors.border.secondary }}
                  style={{ color: colors.text.primary }}
                  style={{ backgroundColor: colors.background.primary }}
                  style={{ borderRadius: themeConfig.borderRadius }}
                  placeholder="e.g., Nike, Adidas"
                />
              </div>

              {/* Received Date */}
              <div>
                <label
                  className="block text-sm font-medium  dark:text-gray-300 mb-1 sm:mb-2"
                  style={{ color: colors.text.secondary }}
                >
                  Received Date
                </label>
                <input
                  type="date"
                  name="receivedDate"
                  value={formData.receivedDate}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 sm:py-2.5 border  dark:border-gray-600 rounded-lg  dark:bg-gray-700  dark:text-white text-sm sm:text-base focus:ring-2  focus:border-blue-500 transition-all"
                  focus:style={{
                    boxShadow: `0 0 0 3px ${colors.focus.ring}40`,
                  }}
                  style={{ borderColor: colors.border.secondary }}
                  style={{ color: colors.text.primary }}
                  style={{ backgroundColor: colors.background.primary }}
                  style={{ borderRadius: themeConfig.borderRadius }}
                />
                <p
                  className="text-xs  mt-1"
                  style={{ color: colors.text.muted }}
                >
                  Default: Today's date. Click to choose a different date.
                </p>
              </div>

              {/* Case Quantity */}
              <div>
                <label
                  className="block text-sm font-medium  dark:text-gray-300 mb-1 sm:mb-2"
                  style={{ color: colors.text.secondary }}
                >
                  Case Quantity
                </label>
                <input
                  type="text"
                  name="caseQuantity"
                  value={formData.caseQuantity}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 sm:py-2.5 border  dark:border-gray-600 rounded-lg  dark:bg-gray-700  dark:text-white text-sm sm:text-base focus:ring-2  focus:border-blue-500 transition-all"
                  focus:style={{
                    boxShadow: `0 0 0 3px ${colors.focus.ring}40`,
                  }}
                  style={{ borderColor: colors.border.secondary }}
                  style={{ color: colors.text.primary }}
                  style={{ backgroundColor: colors.background.primary }}
                  style={{ borderRadius: themeConfig.borderRadius }}
                  placeholder="e.g., qty:100 box, qty:50 pack"
                />
              </div>

              {/* Received Cases */}
              <div>
                <label
                  className="block text-sm font-medium  dark:text-gray-300 mb-1 sm:mb-2"
                  style={{ color: colors.text.secondary }}
                >
                  Received Cases
                </label>
                <input
                  type="number"
                  name="receivedCase"
                  value={formData.receivedCase}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 sm:py-2.5 border  dark:border-gray-600 rounded-lg  dark:bg-gray-700  dark:text-white text-sm sm:text-base focus:ring-2  focus:border-blue-500 transition-all"
                  focus:style={{
                    boxShadow: `0 0 0 3px ${colors.focus.ring}40`,
                  }}
                  style={{ borderColor: colors.border.secondary }}
                  style={{ color: colors.text.primary }}
                  style={{ backgroundColor: colors.background.primary }}
                  style={{ borderRadius: themeConfig.borderRadius }}
                  placeholder="Number of cases received"
                  min="0"
                />
              </div>

              {/* Stock Quantity (Main input field) */}
              <div>
                <label
                  className="block text-sm font-medium  dark:text-gray-300 mb-1 sm:mb-2"
                  style={{ color: colors.text.secondary }}
                >
                  Stock Quantity
                </label>
                <input
                  type="number"
                  name="stockQuantity"
                  value={formData.stockQuantity}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 sm:py-2.5 border  dark:border-gray-600 rounded-lg  dark:bg-gray-700  dark:text-white text-sm sm:text-base focus:ring-2  focus:border-blue-500 transition-all"
                  focus:style={{
                    boxShadow: `0 0 0 3px ${colors.focus.ring}40`,
                  }}
                  style={{ borderColor: colors.border.secondary }}
                  style={{ color: colors.text.primary }}
                  style={{ backgroundColor: colors.background.primary }}
                  style={{ borderRadius: themeConfig.borderRadius }}
                  placeholder="Enter stock quantity"
                  min="0"
                />
                <p
                  className="text-xs  mt-1"
                  style={{ color: colors.text.muted }}
                >
                  Enter the stock quantity - Total Available Quantity will
                  auto-sync
                </p>
              </div>

              {/* Total Available Quantity (Auto-synced with Stock Quantity) */}
              <div>
                <label
                  className="block text-sm font-medium  dark:text-gray-300 mb-1 sm:mb-2"
                  style={{ color: colors.text.secondary }}
                >
                  Total Available Quantity (Display)
                </label>
                <input
                  type="number"
                  name="totalAvailableQuantity"
                  value={formData.totalAvailableQuantity}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 sm:py-2.5 border  dark:border-gray-600 rounded-lg  dark:bg-gray-600  dark:text-white text-sm sm:text-base focus:ring-2  focus:border-blue-500 transition-all"
                  focus:style={{
                    boxShadow: `0 0 0 3px ${colors.focus.ring}40`,
                  }}
                  style={{ borderColor: colors.border.secondary }}
                  style={{ color: colors.text.primary }}
                  style={{ backgroundColor: colors.neutral.gray[100] }}
                  style={{ borderRadius: themeConfig.borderRadius }}
                  min="0"
                  readOnly
                />
                <p
                  className="text-xs  mt-1"
                  style={{ color: colors.text.muted }}
                >
                  Auto-synced with Stock Quantity
                </p>
              </div>
            </div>
          </div>

          {/* Supplier Information Section */}
          <div className="sm:col-span-2">
            <h3
              className="text-lg font-medium  dark:text-white mb-4 flex items-center gap-2"
              style={{ color: colors.text.primary }}
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                />
              </svg>
              Supplier Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Supplier Name */}
              <div>
                <label
                  className="block text-sm font-medium  dark:text-gray-300 mb-1 sm:mb-2"
                  style={{ color: colors.text.secondary }}
                >
                  Supplier Name (Optional)
                </label>
                <input
                  type="text"
                  name="supplierName"
                  value={formData.supplierName}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 sm:py-2.5 border  dark:border-gray-600 rounded-lg  dark:bg-gray-700  dark:text-white text-sm sm:text-base focus:ring-2  focus:border-blue-500 transition-all"
                  focus:style={{
                    boxShadow: `0 0 0 3px ${colors.focus.ring}40`,
                  }}
                  style={{ borderColor: colors.border.secondary }}
                  style={{ color: colors.text.primary }}
                  style={{ backgroundColor: colors.background.primary }}
                  style={{ borderRadius: themeConfig.borderRadius }}
                  placeholder="Supplier company name"
                />
              </div>

              {/* Supplier Phone */}
              <div>
                <label
                  className="block text-sm font-medium  dark:text-gray-300 mb-1 sm:mb-2"
                  style={{ color: colors.text.secondary }}
                >
                  Supplier Phone (Optional)
                </label>
                <input
                  type="tel"
                  name="supplierPhone"
                  value={formData.supplierPhone}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 sm:py-2.5 border  dark:border-gray-600 rounded-lg  dark:bg-gray-700  dark:text-white text-sm sm:text-base focus:ring-2  focus:border-blue-500 transition-all"
                  focus:style={{
                    boxShadow: `0 0 0 3px ${colors.focus.ring}40`,
                  }}
                  style={{ borderColor: colors.border.secondary }}
                  style={{ color: colors.text.primary }}
                  style={{ backgroundColor: colors.background.primary }}
                  style={{ borderRadius: themeConfig.borderRadius }}
                  placeholder="10-digit phone number"
                  pattern="[0-9]{10}"
                  maxLength="10"
                />
              </div>
            </div>
          </div>

          {/* Customer Quantity Limit Section */}
          <div className="bg-orange-50 dark:bg-orange-900/20 p-4 sm:p-6 rounded-lg border border-orange-200 dark:border-orange-800">
            <h3 className="text-lg font-semibold text-orange-800 dark:text-orange-200 mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5" />
              Customer Purchase Limits
            </h3>

            <div className="grid grid-cols-1 gap-4">
              {/* Max Quantity Per Customer */}
              <div>
                <label
                  className="block text-sm font-medium  dark:text-gray-300 mb-1 sm:mb-2"
                  style={{ color: colors.text.secondary }}
                >
                  Max Quantity Per Customer (Optional)
                </label>
                <input
                  type="number"
                  name="maxQuantityPerCustomer"
                  value={formData.maxQuantityPerCustomer}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 sm:py-2.5 border  dark:border-gray-600 rounded-lg  dark:bg-gray-700  dark:text-white text-sm sm:text-base focus:ring-2  focus:border-blue-500 transition-all"
                  focus:style={{
                    boxShadow: `0 0 0 3px ${colors.focus.ring}40`,
                  }}
                  style={{ borderColor: colors.border.secondary }}
                  style={{ color: colors.text.primary }}
                  style={{ backgroundColor: colors.background.primary }}
                  style={{ borderRadius: themeConfig.borderRadius }}
                  placeholder="e.g., 10 (leave empty for no limit)"
                  min="1"
                />
                <p
                  className="text-xs  dark:text-gray-400 mt-1"
                  style={{ color: colors.text.muted }}
                >
                  Set maximum quantity each customer can add to cart. Leave
                  empty for no limit.
                </p>
              </div>
            </div>
          </div>

          {/* YouTube Link */}
          <div>
            <label
              className="block text-sm font-medium  dark:text-gray-300 mb-1 sm:mb-2"
              style={{ color: colors.text.secondary }}
            >
              YouTube Link (Optional)
            </label>
            <input
              type="text"
              name="youtubeLink"
              value={formData.youtubeLink}
              onChange={handleInputChange}
              className="w-full px-3 py-2 sm:py-2.5 border  dark:border-gray-600 rounded-lg  dark:bg-gray-700  dark:text-white text-sm sm:text-base focus:ring-2  focus:border-blue-500 transition-all"
              focus:style={{ boxShadow: `0 0 0 3px ${colors.focus.ring}40` }}
              style={{ borderColor: colors.border.secondary }}
              style={{ color: colors.text.primary }}
              style={{ backgroundColor: colors.background.primary }}
              style={{ borderRadius: themeConfig.borderRadius }}
              placeholder="e.g., https://www.youtube.com/watch?v=example"
            />
          </div>

          {/* Submit Buttons */}
          <div
            className="flex space-x-3 pt-6 sticky bottom-0  dark:bg-gray-800 py-4 z-10"
            style={{ backgroundColor: colors.background.primary }}
          >
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border  dark:border-gray-600 rounded-lg  dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              style={{ borderColor: colors.border.secondary }}
              style={{ color: colors.text.secondary }}
              style={{ borderRadius: themeConfig.borderRadius }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={
                isSubmitting ||
                isLoadingDefaultImage ||
                formData.images.some((img) => !img.isValid) ||
                (!isEditing &&
                  (!productCodeValidation.isAvailable ||
                    !productCodeValidation.hasChecked)) ||
                productCodeValidation.isChecking
              }
              className="flex-1 px-4 py-2 rounded-lg  font-medium disabled:opacity-50 transition-all"
              style={{ color: colors.text.inverse }}
              style={{
                backgroundColor: colors.primary.medium,
                borderRadius: themeConfig.borderRadius,
              }}
            >
              {isSubmitting
                ? "Saving..."
                : isLoadingDefaultImage
                ? "Loading default image..."
                : isEditing
                ? "Update Product"
                : "Create Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductFormModal;
