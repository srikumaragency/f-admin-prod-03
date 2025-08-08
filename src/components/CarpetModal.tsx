import React, { useState } from "react";
import { X, Upload, Image as ImageIcon } from "lucide-react";
import { colors } from "../theme/colors";
import { useTheme } from "../hooks/useTheme";

interface CarpetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (carpetData: CarpetData) => void;
}

interface CarpetData {
  name: string;
  description: string;
  price: number;
  category: string;
  image: File | null;
  dimensions: {
    length: number;
    width: number;
  };
  material: string;
  color: string;
  pattern: string;
}

export const CarpetModal: React.FC<CarpetModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
}) => {
  const { isDark } = useTheme();
  const [formData, setFormData] = useState<CarpetData>({
    name: "",
    description: "",
    price: 0,
    category: "",
    image: null,
    dimensions: {
      length: 0,
      width: 0,
    },
    material: "",
    color: "",
    pattern: "",
  });

  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    if (name === "length" || name === "width") {
      setFormData((prev) => ({
        ...prev,
        dimensions: {
          ...prev.dimensions,
          [name]: parseFloat(value) || 0,
        },
      }));
    } else if (name === "price") {
      setFormData((prev) => ({
        ...prev,
        [name]: parseFloat(value) || 0,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData((prev) => ({ ...prev, image: file }));

      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
    onClose();
    // Reset form
    setFormData({
      name: "",
      description: "",
      price: 0,
      category: "",
      image: null,
      dimensions: { length: 0, width: 0 },
      material: "",
      color: "",
      pattern: "",
    });
    setImagePreview(null);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-lg shadow-xl"
        style={{
          backgroundColor: isDark
            ? colors.dark.background.primary
            : colors.background.primary,
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between p-6 border-b"
          style={{
            borderColor: isDark
              ? colors.dark.border.primary
              : colors.border.primary,
          }}
        >
          <h2
            className="text-xl font-semibold"
            style={{
              color: isDark ? colors.dark.text.primary : colors.text.primary,
            }}
          >
            Add New Carpet
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            style={{
              color: isDark
                ? colors.dark.text.secondary
                : colors.text.secondary,
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Image Upload */}
          <div>
            <label
              className="block text-sm font-medium mb-2"
              style={{
                color: isDark ? colors.dark.text.primary : colors.text.primary,
              }}
            >
              Carpet Image
            </label>
            <div
              className="border-2 border-dashed rounded-lg p-6 text-center"
              style={{
                borderColor: isDark
                  ? colors.dark.border.secondary
                  : colors.border.secondary,
              }}
            >
              {imagePreview ? (
                <div className="space-y-4">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="mx-auto max-h-48 rounded-lg object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setImagePreview(null);
                      setFormData((prev) => ({ ...prev, image: null }));
                    }}
                    className="text-sm text-red-600 hover:text-red-800"
                  >
                    Remove Image
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <ImageIcon
                    size={48}
                    className="mx-auto"
                    style={{
                      color: isDark
                        ? colors.dark.text.muted
                        : colors.text.muted,
                    }}
                  />
                  <div>
                    <label
                      htmlFor="carpet-image"
                      className="cursor-pointer inline-flex items-center px-4 py-2 rounded-md text-white font-medium"
                      style={{ backgroundColor: colors.primary[600] }}
                    >
                      <Upload size={16} className="mr-2" />
                      Upload Image
                    </label>
                    <input
                      id="carpet-image"
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </div>
                  <p
                    className="text-sm"
                    style={{
                      color: isDark
                        ? colors.dark.text.muted
                        : colors.text.muted,
                    }}
                  >
                    PNG, JPG, GIF up to 10MB
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label
                className="block text-sm font-medium mb-2"
                style={{
                  color: isDark
                    ? colors.dark.text.primary
                    : colors.text.primary,
                }}
              >
                Carpet Name *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2"
                style={{
                  backgroundColor: isDark
                    ? colors.dark.background.accent
                    : colors.background.primary,
                  borderColor: isDark
                    ? colors.dark.border.secondary
                    : colors.border.secondary,
                  color: isDark
                    ? colors.dark.text.primary
                    : colors.text.primary,
                  focusRingColor: colors.primary[500],
                }}
                placeholder="Enter carpet name"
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
                Category *
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2"
                style={{
                  backgroundColor: isDark
                    ? colors.dark.background.accent
                    : colors.background.primary,
                  borderColor: isDark
                    ? colors.dark.border.secondary
                    : colors.border.secondary,
                  color: isDark
                    ? colors.dark.text.primary
                    : colors.text.primary,
                }}
              >
                <option value="">Select Category</option>
                <option value="persian">Persian Carpets</option>
                <option value="modern">Modern Carpets</option>
                <option value="traditional">Traditional Carpets</option>
                <option value="vintage">Vintage Carpets</option>
                <option value="handmade">Handmade Carpets</option>
              </select>
            </div>
          </div>

          {/* Price and Dimensions */}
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
                Price ($) *
              </label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleInputChange}
                required
                min="0"
                step="0.01"
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2"
                style={{
                  backgroundColor: isDark
                    ? colors.dark.background.accent
                    : colors.background.primary,
                  borderColor: isDark
                    ? colors.dark.border.secondary
                    : colors.border.secondary,
                  color: isDark
                    ? colors.dark.text.primary
                    : colors.text.primary,
                }}
                placeholder="0.00"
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
                Length (ft)
              </label>
              <input
                type="number"
                name="length"
                value={formData.dimensions.length}
                onChange={handleInputChange}
                min="0"
                step="0.1"
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2"
                style={{
                  backgroundColor: isDark
                    ? colors.dark.background.accent
                    : colors.background.primary,
                  borderColor: isDark
                    ? colors.dark.border.secondary
                    : colors.border.secondary,
                  color: isDark
                    ? colors.dark.text.primary
                    : colors.text.primary,
                }}
                placeholder="0.0"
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
                Width (ft)
              </label>
              <input
                type="number"
                name="width"
                value={formData.dimensions.width}
                onChange={handleInputChange}
                min="0"
                step="0.1"
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2"
                style={{
                  backgroundColor: isDark
                    ? colors.dark.background.accent
                    : colors.background.primary,
                  borderColor: isDark
                    ? colors.dark.border.secondary
                    : colors.border.secondary,
                  color: isDark
                    ? colors.dark.text.primary
                    : colors.text.primary,
                }}
                placeholder="0.0"
              />
            </div>
          </div>

          {/* Material, Color, Pattern */}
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
                Material
              </label>
              <input
                type="text"
                name="material"
                value={formData.material}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2"
                style={{
                  backgroundColor: isDark
                    ? colors.dark.background.accent
                    : colors.background.primary,
                  borderColor: isDark
                    ? colors.dark.border.secondary
                    : colors.border.secondary,
                  color: isDark
                    ? colors.dark.text.primary
                    : colors.text.primary,
                }}
                placeholder="e.g., Wool, Silk, Cotton"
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
                Primary Color
              </label>
              <input
                type="text"
                name="color"
                value={formData.color}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2"
                style={{
                  backgroundColor: isDark
                    ? colors.dark.background.accent
                    : colors.background.primary,
                  borderColor: isDark
                    ? colors.dark.border.secondary
                    : colors.border.secondary,
                  color: isDark
                    ? colors.dark.text.primary
                    : colors.text.primary,
                }}
                placeholder="e.g., Red, Blue, Beige"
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
                Pattern
              </label>
              <input
                type="text"
                name="pattern"
                value={formData.pattern}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2"
                style={{
                  backgroundColor: isDark
                    ? colors.dark.background.accent
                    : colors.background.primary,
                  borderColor: isDark
                    ? colors.dark.border.secondary
                    : colors.border.secondary,
                  color: isDark
                    ? colors.dark.text.primary
                    : colors.text.primary,
                }}
                placeholder="e.g., Floral, Geometric, Abstract"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label
              className="block text-sm font-medium mb-2"
              style={{
                color: isDark ? colors.dark.text.primary : colors.text.primary,
              }}
            >
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={4}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 resize-none"
              style={{
                backgroundColor: isDark
                  ? colors.dark.background.accent
                  : colors.background.primary,
                borderColor: isDark
                  ? colors.dark.border.secondary
                  : colors.border.secondary,
                color: isDark ? colors.dark.text.primary : colors.text.primary,
              }}
              placeholder="Enter carpet description, features, and details..."
            />
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-4 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 border rounded-lg font-medium transition-colors hover:bg-gray-50 dark:hover:bg-gray-700"
              style={{
                borderColor: isDark
                  ? colors.dark.border.secondary
                  : colors.border.secondary,
                color: isDark
                  ? colors.dark.text.secondary
                  : colors.text.secondary,
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 rounded-lg font-medium text-white transition-colors hover:opacity-90"
              style={{
                backgroundColor: colors.primary[600],
              }}
            >
              Add Carpet
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
