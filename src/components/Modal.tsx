import React from "react";
import { X } from "lucide-react";
import { useTheme } from "../hooks/useTheme";
import { colors, themeConfig } from "../theme/colors";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
  showCloseButton?: boolean;
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  size = "md",
  showCloseButton = true,
}) => {
  const { isDark } = useTheme();

  if (!isOpen) return null;

  const getSizeStyles = () => {
    switch (size) {
      case "sm":
        return { maxWidth: "24rem", width: "100%" };
      case "md":
        return { maxWidth: "32rem", width: "100%" };
      case "lg":
        return { maxWidth: "48rem", width: "100%" };
      case "xl":
        return { maxWidth: "64rem", width: "100%" };
      default:
        return { maxWidth: "32rem", width: "100%" };
    }
  };

  const overlayStyles = {
    position: "fixed" as const,
    inset: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)", // Semi-transparent overlay
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 50,
    padding: "1rem",
  };

  const modalStyles = {
    backgroundColor: isDark
      ? colors.dark.background.primary
      : colors.background.primary, // White card for light theme
    borderRadius: themeConfig.borderRadius,
    border: `1px solid ${
      isDark ? colors.dark.border.primary : colors.border.primary
    }`,
    boxShadow: themeConfig.shadows.xl,
    ...getSizeStyles(),
    maxHeight: "90vh",
    overflowY: "auto" as const,
  };

  const headerStyles = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "1.5rem 1.5rem 0 1.5rem",
    marginBottom: title ? "1.5rem" : "0",
  };

  const titleStyles = {
    fontSize: "1.125rem",
    fontWeight: "600",
    color: isDark ? colors.dark.text.primary : colors.text.primary,
  };

  const closeButtonStyles = {
    color: isDark ? colors.dark.text.muted : colors.text.muted,
    cursor: "pointer",
    padding: "0.25rem",
    borderRadius: "0.25rem",
    transition: "color 0.2s",
  };

  const contentStyles = {
    padding: title ? "0 1.5rem 1.5rem 1.5rem" : "1.5rem",
  };

  return (
    <div
      style={overlayStyles}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div style={modalStyles} onClick={(e) => e.stopPropagation()}>
        {(title || showCloseButton) && (
          <div style={headerStyles}>
            {title && <h3 style={titleStyles}>{title}</h3>}
            {showCloseButton && (
              <button
                onClick={onClose}
                style={closeButtonStyles}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = isDark
                    ? colors.dark.text.secondary
                    : colors.text.secondary;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = isDark
                    ? colors.dark.text.muted
                    : colors.text.muted;
                }}
              >
                <X size={24} />
              </button>
            )}
          </div>
        )}
        <div style={contentStyles}>{children}</div>
      </div>
    </div>
  );
};

export default Modal;
