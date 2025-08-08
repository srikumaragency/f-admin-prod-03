import React from "react";
import { useTheme } from "../hooks/useTheme";
import { colors, themeConfig } from "../theme/colors";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  children: React.ReactNode;
  loading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  variant = "primary",
  size = "md",
  children,
  loading = false,
  disabled,
  className = "",
  style = {},
  ...props
}) => {
  const { isDark } = useTheme();

  const getButtonStyles = () => {
    const baseStyles = {
      fontWeight: "500",
      transition: "all 0.2s",
      outline: "none",
      cursor: disabled || loading ? "not-allowed" : "pointer",
      border: "none",
      borderRadius: themeConfig.borderRadius,
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      opacity: disabled || loading ? 0.6 : 1,
    };

    // Size styles
    const sizeStyles = {
      sm: { padding: "0.375rem 0.75rem", fontSize: "0.875rem" },
      md: { padding: "0.5rem 1rem", fontSize: "1rem" },
      lg: { padding: "0.75rem 1.5rem", fontSize: "1.125rem" },
    };

    // Variant styles
    const variantStyles = {
      primary: {
        backgroundColor: isDark ? colors.primary[600] : colors.primary.medium,
        color: colors.text.inverse, // Always white text for primary buttons
        border: "none",
      },
      secondary: {
        backgroundColor: isDark ? colors.secondary[600] : colors.secondary[500],
        color: colors.text.inverse, // Always white text for secondary buttons
        border: "none",
      },
      outline: {
        backgroundColor: "transparent",
        color: isDark ? colors.dark.text.primary : colors.text.button.primary,
        border: `1px solid ${
          isDark ? colors.primary[600] : colors.border.secondary
        }`,
      },
      ghost: {
        backgroundColor: "transparent",
        color: isDark
          ? colors.dark.text.secondary
          : colors.text.button.secondary,
        border: "none",
      },
      danger: {
        backgroundColor: colors.status.error,
        color: colors.text.inverse,
        border: "none",
      },
    };

    return {
      ...baseStyles,
      ...sizeStyles[size],
      ...variantStyles[variant],
    };
  };

  const getHoverStyles = () => {
    if (disabled || loading) return {};

    switch (variant) {
      case "primary":
        return {
          ":hover": {
            backgroundColor: isDark ? colors.primary[700] : colors.hover.gray,
          },
        };
      case "secondary":
        return {
          ":hover": {
            backgroundColor: isDark ? colors.secondary[700] : colors.hover.gray,
          },
        };
      case "outline":
        return {
          ":hover": {
            backgroundColor: isDark
              ? colors.dark.hover.gray
              : colors.hover.gray,
          },
        };
      case "ghost":
        return {
          ":hover": {
            backgroundColor: isDark
              ? colors.dark.hover.gray
              : colors.hover.gray,
          },
        };
      case "danger":
        return {
          ":hover": {
            backgroundColor: "#dc2626",
          },
        };
      default:
        return {};
    }
  };

  return (
    <button
      {...props}
      disabled={disabled || loading}
      className={`${className}`}
      style={{
        ...getButtonStyles(),
        ...style,
      }}
      onMouseEnter={(e) => {
        if (!disabled && !loading) {
          const hoverStyles = getHoverStyles()[":hover"];
          if (hoverStyles) {
            Object.assign(e.currentTarget.style, hoverStyles);
          }
        }
        props.onMouseEnter?.(e);
      }}
      onMouseLeave={(e) => {
        if (!disabled && !loading) {
          const originalStyles = getButtonStyles();
          e.currentTarget.style.backgroundColor =
            originalStyles.backgroundColor as string;
        }
        props.onMouseLeave?.(e);
      }}
    >
      {loading && (
        <svg
          className="animate-spin -ml-1 mr-2 h-4 w-4"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          ></circle>
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          ></path>
        </svg>
      )}
      {children}
    </button>
  );
};

export default Button;
