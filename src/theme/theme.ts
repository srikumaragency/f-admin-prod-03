import { colors } from "./colors";

// Theme configuration and utilities
export const themeConfig = {
  sizing: "95%", // Configurable sizing - can be changed to 100% if needed
  borderRadius: "8px",
  shadows: {
    sm: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
    md: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
    lg: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
    xl: "0 20px 25px -5px rgba(0, 0, 0, 0.1)",
  },
  spacing: {
    xs: "0.25rem",
    sm: "0.5rem",
    md: "1rem",
    lg: "1.5rem",
    xl: "2rem",
    "2xl": "3rem",
  },
  fontSize: {
    xs: "0.75rem",
    sm: "0.875rem",
    base: "1rem",
    lg: "1.125rem",
    xl: "1.25rem",
    "2xl": "1.5rem",
    "3xl": "1.875rem",
    "4xl": "2.25rem",
  },
};

// Utility functions for consistent styling
export const getButtonStyles = (
  variant: "primary" | "secondary" | "outline" | "ghost" | "danger" = "primary",
  darkMode: boolean = false
) => {
  const baseStyles = {
    padding: "0.5rem 1rem",
    borderRadius: themeConfig.borderRadius,
    fontWeight: "500",
    transition: "all 0.2s",
    outline: "none",
    cursor: "pointer",
    border: "none",
  };

  switch (variant) {
    case "primary":
      return {
        ...baseStyles,
        backgroundColor: darkMode
          ? colors.primary[600]
          : colors.background.primary,
        color: darkMode ? colors.text.inverse : colors.text.button.primary,
        border: darkMode ? "none" : `1px solid ${colors.border.primary}`,
        "&:hover": {
          backgroundColor: darkMode ? colors.primary[700] : colors.hover.gray,
        },
        "&:focus": { boxShadow: `0 0 0 3px ${colors.primary[500]}40` },
      };
    case "secondary":
      return {
        ...baseStyles,
        backgroundColor: darkMode
          ? colors.secondary[600]
          : colors.background.primary,
        color: darkMode ? colors.text.inverse : colors.text.button.primary,
        border: darkMode ? "none" : `1px solid ${colors.border.primary}`,
        "&:hover": {
          backgroundColor: darkMode ? colors.secondary[700] : colors.hover.gray,
        },
        "&:focus": { boxShadow: `0 0 0 3px ${colors.secondary[500]}40` },
      };
    case "outline":
      return {
        ...baseStyles,
        backgroundColor: "transparent",
        color: darkMode ? colors.dark.text.primary : colors.text.button.primary,
        border: `2px solid ${
          darkMode ? colors.primary[600] : colors.border.secondary
        }`,
        "&:hover": {
          backgroundColor: darkMode
            ? colors.dark.hover.gray
            : colors.hover.gray,
        },
        "&:focus": { boxShadow: `0 0 0 3px ${colors.primary[500]}40` },
      };
    case "ghost":
      return {
        ...baseStyles,
        backgroundColor: "transparent",
        color: darkMode
          ? colors.dark.text.secondary
          : colors.text.button.secondary,
        "&:hover": {
          backgroundColor: darkMode
            ? colors.dark.hover.gray
            : colors.hover.gray,
        },
        "&:focus": { boxShadow: `0 0 0 3px ${colors.neutral.gray[500]}40` },
      };
    case "danger":
      return {
        ...baseStyles,
        backgroundColor: colors.status.error,
        color: colors.text.inverse,
        "&:hover": { backgroundColor: "#dc2626" },
        "&:focus": { boxShadow: `0 0 0 3px ${colors.status.error}40` },
      };
    default:
      return baseStyles;
  }
};

export const getInputStyles = (
  hasError: boolean = false,
  darkMode: boolean = false
) => {
  const baseStyles = {
    width: "100%",
    padding: "0.5rem 0.75rem",
    borderRadius: themeConfig.borderRadius,
    outline: "none",
    transition: "all 0.2s",
    fontSize: themeConfig.fontSize.base,
  };

  if (hasError) {
    return {
      ...baseStyles,
      backgroundColor: darkMode
        ? colors.dark.background.primary
        : colors.background.primary,
      color: darkMode ? colors.dark.text.primary : colors.text.primary,
      border: `1px solid ${colors.status.error}`,
      "&:focus": {
        borderColor: colors.status.error,
        boxShadow: `0 0 0 3px ${colors.status.error}40`,
      },
    };
  }

  return {
    ...baseStyles,
    backgroundColor: darkMode
      ? colors.dark.background.accent
      : colors.background.primary,
    color: darkMode ? colors.dark.text.primary : colors.text.primary,
    border: `1px solid ${
      darkMode ? colors.dark.border.secondary : colors.border.secondary
    }`,
    "&:focus": {
      borderColor: colors.focus.border,
      boxShadow: `0 0 0 3px ${colors.focus.ring}40`,
    },
  };
};

export const getCardStyles = (
  interactive: boolean = false,
  darkMode: boolean = false
) => {
  const baseStyles = {
    backgroundColor: darkMode
      ? colors.dark.background.primary
      : colors.background.primary,
    borderRadius: "0.75rem", // rounded-xl
    boxShadow: themeConfig.shadows.sm,
    border: `1px solid ${
      darkMode ? colors.dark.border.primary : colors.border.primary
    }`,
  };

  if (interactive) {
    return {
      ...baseStyles,
      cursor: "pointer",
      transition: "all 0.3s",
      "&:hover": {
        boxShadow: themeConfig.shadows.lg,
        transform: "translateY(-0.25rem)",
      },
    };
  }

  return baseStyles;
};

export const getSidebarStyles = (darkMode: boolean = false) => {
  return {
    backgroundColor: darkMode
      ? colors.dark.background.primary
      : colors.background.primary,
    borderColor: darkMode ? colors.dark.border.primary : colors.border.primary,
  };
};

export const getTableStyles = (darkMode: boolean = false) => {
  return {
    backgroundColor: darkMode
      ? colors.dark.background.primary
      : colors.background.primary,
    borderColor: darkMode ? colors.dark.border.primary : colors.border.primary,
  };
};

export const getModalStyles = (darkMode: boolean = false) => {
  return {
    overlay: {
      backgroundColor: "rgba(0, 0, 0, 0.5)", // Semi-transparent overlay
    },
    content: {
      backgroundColor: darkMode
        ? colors.dark.background.primary
        : colors.background.primary, // White card for light theme
      borderRadius: themeConfig.borderRadius,
      border: `1px solid ${
        darkMode ? colors.dark.border.primary : colors.border.primary
      }`,
      boxShadow: themeConfig.shadows.xl,
    },
  };
};

// Color utility functions
export const getStatusColor = (
  status: "success" | "warning" | "error" | "info"
) => {
  return colors.status[status];
};

export const getTextColor = (
  variant: "primary" | "secondary" | "muted" | "inverse" | "accent" = "primary",
  darkMode: boolean = false
) => {
  if (darkMode) {
    return (
      colors.dark.text[variant as keyof typeof colors.dark.text] ||
      colors.text[variant]
    );
  }
  return colors.text[variant];
};

export const getBorderColor = (
  variant: "primary" | "secondary" | "muted" | "accent" = "primary",
  darkMode: boolean = false
) => {
  if (darkMode) {
    return (
      colors.dark.border[variant as keyof typeof colors.dark.border] ||
      colors.border[variant]
    );
  }
  return colors.border[variant];
};

export const getBackgroundColor = (
  variant: "primary" | "secondary" | "accent" | "muted" | "dark" = "primary",
  darkMode: boolean = false
) => {
  if (darkMode) {
    return (
      colors.dark.background[variant as keyof typeof colors.dark.background] ||
      colors.background[variant]
    );
  }
  return colors.background[variant];
};

// Tailwind class generators (for dynamic classes)
export const getTailwindBgClass = (
  color: string,
  shade: number = 500,
  darkMode: boolean = false
) => {
  return darkMode ? `dark:bg-${color}-${shade}` : `bg-${color}-${shade}`;
};

export const getTailwindTextClass = (
  color: string,
  shade: number = 500,
  darkMode: boolean = false
) => {
  return darkMode ? `dark:text-${color}-${shade}` : `text-${color}-${shade}`;
};

export const getTailwindBorderClass = (
  color: string,
  shade: number = 500,
  darkMode: boolean = false
) => {
  return darkMode
    ? `dark:border-${color}-${shade}`
    : `border-${color}-${shade}`;
};

// Export colors for easy access
export { colors };
