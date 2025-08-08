import React from "react";
import { Calculator, DollarSign, Percent, TrendingUp } from "lucide-react";
import { colors } from "../theme/colors";

interface PricingFormSectionProps {
  basePrice: string;
  profitMarginPercentage: string;
  discountPercentage: string;
  profitMarginPrice: number;
  calculatedOriginalPrice: number;
  onBasepriceChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onProfitMarginChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onDiscountPercentageChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onProfitMarginPriceChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onCalculatedOriginalPriceChange: (
    e: React.ChangeEvent<HTMLInputElement>
  ) => void;
}

const PricingFormSection: React.FC<PricingFormSectionProps> = ({
  basePrice,
  profitMarginPercentage,
  discountPercentage,
  profitMarginPrice,
  calculatedOriginalPrice,
  onBasepriceChange,
  onProfitMarginChange,
  onDiscountPercentageChange,
  onProfitMarginPriceChange,
  onCalculatedOriginalPriceChange,
}) => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3
          className="text-lg font-medium  flex items-center gap-2"
          style={{ color: colors.text.primary }}
        >
          <Calculator className="w-5 h-5" />
          Pricing Configuration
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Base Price Input */}
        <div>
          <label
            className="block text-sm font-medium  mb-1"
            style={{ color: colors.text.secondary }}
          >
            <DollarSign className="w-4 h-4 inline mr-1" />
            Base Price
          </label>
          <input
            type="number"
            name="basePrice"
            value={basePrice}
            onChange={onBasepriceChange}
            placeholder="12.00"
            className="w-full px-3 py-2 border  rounded-md focus:outline-none focus:ring-2"
            style={{ borderColor: colors.border.secondary }}
            min="0"
            step="0.01"
          />
        </div>

        {/* Profit Margin Percentage */}
        <div>
          <label
            className="block text-sm font-medium  mb-1"
            style={{ color: colors.text.secondary }}
          >
            <Percent className="w-4 h-4 inline mr-1" />
            Profit Margin %
          </label>
          <input
            type="number"
            name="profitMarginPercentage"
            value={Math.round(parseFloat(profitMarginPercentage) || 0)}
            onChange={onProfitMarginChange}
            placeholder="65"
            className="w-full px-3 py-2 border  rounded-md focus:outline-none focus:ring-2"
            style={{ borderColor: colors.border.secondary }}
            min="0"
            max="1000"
            step="1"
          />
        </div>

        {/* Discount Percentage */}
        <div>
          <label
            className="block text-sm font-medium  mb-1"
            style={{ color: colors.text.secondary }}
          >
            <TrendingUp className="w-4 h-4 inline mr-1" />
            Discount %
          </label>
          <input
            type="number"
            name="discountPercentage"
            value={discountPercentage}
            onChange={onDiscountPercentageChange}
            placeholder="81"
            className="w-full px-3 py-2 border  rounded-md focus:outline-none focus:ring-2"
            style={{ borderColor: colors.border.secondary }}
            min="0"
            max="99.99"
            step="0.01"
          />
        </div>
      </div>

      {/* Calculated Prices - Now Editable */}
      <div
        className="rounded-lg p-4"
        style={{ backgroundColor: colors.background.secondary }}
      >
        <h4
          className="text-sm font-medium  mb-3"
          style={{ color: colors.text.primary }}
        >
          Calculated Prices
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Editable Profit Margin Price */}
          <div>
            <label
              className="block text-sm font-medium  mb-1"
              style={{ color: colors.text.secondary }}
            >
              <DollarSign className="w-4 h-4 inline mr-1" />
              Profit Margin Price
            </label>
            <input
              type="number"
              name="profitMarginPrice"
              value={profitMarginPrice || ""}
              onChange={onProfitMarginPriceChange}
              placeholder="20.52"
              className="w-full px-3 py-2 border  rounded-md focus:outline-none focus:ring-2"
              style={{ borderColor: colors.border.secondary }}
              min="0"
              step="0.01"
            />
          </div>

          {/* Editable Display Original Price */}
          <div>
            <label
              className="block text-sm font-medium  mb-1"
              style={{ color: colors.text.secondary }}
            >
              <TrendingUp className="w-4 h-4 inline mr-1" />
              Display Original Price
            </label>
            <input
              type="number"
              name="calculatedOriginalPrice"
              value={calculatedOriginalPrice || ""}
              onChange={onCalculatedOriginalPriceChange}
              placeholder="108.00"
              className="w-full px-3 py-2 border  rounded-md focus:outline-none focus:ring-2"
              style={{ borderColor: colors.border.secondary }}
              min="0"
              step="0.01"
            />
          </div>
        </div>

        {/* Pricing Preview */}
        <div
          className="mt-4 p-3 rounded-lg border"
          style={{
            backgroundColor: colors.primary[50],
            borderColor: colors.primary[200],
          }}
        >
          <div
            className="text-sm font-medium mb-2"
            style={{ color: colors.primary[900] }}
          >
            Customer will see:
          </div>
          <div className="flex items-center gap-2">
            <span
              className="text-lg  line-through"
              style={{ color: colors.text.muted }}
            >
              ₹{(parseFloat(calculatedOriginalPrice) || 0).toFixed(2)}
            </span>
            <span className="text-xl font-bold text-green-600">
              ₹{(parseFloat(profitMarginPrice) || 0).toFixed(2)}
            </span>
            <span className="bg-red-100 text-red-800 text-xs font-medium px-2 py-1 rounded">
              {discountPercentage}% OFF
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PricingFormSection;
