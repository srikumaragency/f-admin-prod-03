import React, { Component, ErrorInfo, ReactNode } from "react";
import { toast } from "react-toastify";
import { colors } from "../theme/colors";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

class PDFErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("PDF Error Boundary caught an error:", error, errorInfo);

    // Show user-friendly error message
    if (error.message.includes("PDF") || error.message.includes("invoice")) {
      toast.error(
        "PDF generation failed. Please try again or contact support."
      );
    } else {
      toast.error(
        "Something went wrong. Please refresh the page and try again."
      );
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback || (
          <div className="p-4 border border-red-300 rounded-lg bg-red-50">
            <h3 className="text-red-800 font-medium">Something went wrong</h3>
            <p className="text-red-600 text-sm mt-1">
              Failed to load PDF functionality. Please refresh the page and try
              again.
            </p>
            <button
              onClick={() =>
                this.setState({ hasError: false, error: undefined })
              }
              className="mt-2 px-3 py-1 bg-red-600  text-sm rounded hover:bg-red-700"
              style={{ color: colors.text.inverse }}
            >
              Try Again
            </button>
          </div>
        )
      );
    }

    return this.props.children;
  }
}

export default PDFErrorBoundary;
