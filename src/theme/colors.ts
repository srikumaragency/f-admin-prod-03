// Centralized color system for easy customization
export const colors = {
  // Primary brand colors (Admin theme - professional blue/teal)
  primary: {
    50: "#f0fdfa",
    100: "#ccfbf1",
    200: "#99f6e4",
    300: "#5eead4",
    400: "#2dd4bf",
    500: "#14b8a6", // Main teal
    600: "#0d9488", // Dark teal
    700: "#0f766e",
    800: "#115e59",
    900: "#134e4a",
    dark: "#0A0F0D",
    medium: "#2D4F4A",
    light: "#8DB1A4",
  },

  // Secondary colors (Blue for admin actions)
  secondary: {
    50: "#eff6ff",
    100: "#dbeafe",
    200: "#bfdbfe",
    300: "#93c5fd",
    400: "#60a5fa",
    500: "#3b82f6", // Main blue
    600: "#2563eb", // Dark blue
    700: "#1d4ed8",
    800: "#1e40af",
    900: "#1e3a8a",
  },

  // Neutral colors (grays) - same as customer for consistency
  neutral: {
    white: "#ffffff",
    black: "#000000",
    50: "#f9fafb",
    100: "#f3f4f6",
    200: "#e5e7eb",
    300: "#d1d5db",
    400: "#9ca3af",
    500: "#6b7280",
    600: "#4b5563",
    700: "#374151",
    800: "#1f2937",
    900: "#111827",
    // Legacy gray mappings
    gray: {
      50: "#f9fafb",
      100: "#f3f4f6",
      200: "#e5e7eb",
      300: "#d1d5db",
      400: "#9ca3af",
      500: "#6b7280",
      600: "#4b5563",
      700: "#374151",
      800: "#1f2937",
      900: "#111827",
    },
  },

  // Status colors
  status: {
    success: "#10b981", // Green
    warning: "#f59e0b", // Amber
    error: "#ef4444", // Red
    info: "#3b82f6", // Blue
  },

  // Background colors
  background: {
    primary: "#ffffff",
    secondary: "#f9fafb",
    accent: "#f0fdfa",
    muted: "#f3f4f6",
    dark: "#1f2937",
  },

  // Text colors
  text: {
    primary: "#111827",
    secondary: "#6b7280",
    muted: "#9ca3af",
    inverse: "#ffffff",
    accent: "#14b8a6",
    // Light theme button text
    button: {
      primary: "#ffffff", // White text for light theme buttons (changed from black)
      secondary: "#374151", // Dark gray for secondary buttons
    },
  },

  // Border colors
  border: {
    primary: "#e5e7eb",
    secondary: "#d1d5db",
    muted: "#f3f4f6",
    accent: "#99f6e4",
  },

  // Fill colors
  fill: {
    white: "#ffffff",
    black: "#000000",
    primary: "#14b8a6",
    secondary: "#3b82f6",
  },

  // Hover states
  hover: {
    primary: "#0d9488",
    secondary: "#2563eb",
    muted: "#f3f4f6",
    gray: "#f9fafb",
  },

  // Focus states
  focus: {
    ring: "#14b8a6",
    border: "#0d9488",
  },

  // Dark mode colors
  dark: {
    background: {
      primary: "#1f2937",
      secondary: "#111827",
      accent: "#374151",
      muted: "#4b5563",
    },
    text: {
      primary: "#f9fafb",
      secondary: "#d1d5db",
      muted: "#9ca3af",
      inverse: "#111827",
      accent: "#14b8a6",
    },
    border: {
      primary: "#374151",
      secondary: "#4b5563",
      muted: "#6b7280",
      accent: "#14b8a6",
    },
    hover: {
      primary: "#0d9488",
      secondary: "#2563eb",
      muted: "#4b5563",
      gray: "#374151",
    },
  },
};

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
