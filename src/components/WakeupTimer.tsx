import React, { useState, useEffect } from "react";
import { Loader2, Server, Clock, Zap } from "lucide-react";
import { serverWakeupManager, ServerStatus } from "../utils/serverWakeup";
import { colors, themeConfig } from "../theme/colors";

interface WakeupTimerProps {
  onServerReady?: () => void;
  className?: string;
}

export const WakeupTimer: React.FC<WakeupTimerProps> = ({
  onServerReady,
  className = "",
}) => {
  const [serverStatus, setServerStatus] = useState<ServerStatus>({
    isAwake: false,
    isWakingUp: false,
    lastChecked: 0,
  });
  const [progress, setProgress] = useState(0);
  const [elapsedTime, setElapsedTime] = useState(0);

  useEffect(() => {
    // Subscribe to server status updates
    const unsubscribe = serverWakeupManager.subscribe((status) => {
      setServerStatus(status);

      if (status.isAwake && onServerReady) {
        onServerReady();
      }
    });

    // Update progress and elapsed time every second
    const progressInterval = setInterval(() => {
      if (serverStatus.isWakingUp) {
        setProgress(serverWakeupManager.getWakeupProgress());
        setElapsedTime(serverWakeupManager.getElapsedTime());
      }
    }, 1000);

    return () => {
      unsubscribe();
      clearInterval(progressInterval);
    };
  }, [serverStatus.isWakingUp, onServerReady]);

  if (!serverStatus.isWakingUp) {
    return null;
  }

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const getProgressColor = (): string => {
    if (progress < 30) return "#3b82f6"; // Blue
    if (progress < 70) return "#f59e0b"; // Yellow
    return "#10b981"; // Green
  };

  const getStatusMessage = (): string => {
    if (progress < 20) return "Waking up server...";
    if (progress < 50) return "Starting services...";
    if (progress < 80) return "Almost ready...";
    return "Finalizing startup...";
  };

  return (
    <div
      className={`p-6 rounded-lg border-l-4 ${className}`}
      style={{
        backgroundColor: "#f0f9ff",
        borderLeftColor: colors.primary.medium,
        borderRadius: themeConfig.borderRadius,
      }}
    >
      {/* Header */}
      <div className="flex items-center space-x-3 mb-4">
        <div
          className="p-2 rounded-full"
          style={{ backgroundColor: colors.primary.light }}
        >
          <Server size={20} style={{ color: colors.primary.medium }} />
        </div>
        <div>
          <h3
            className="font-semibold text-lg"
            style={{ color: colors.text.primary }}
          >
            Server is Waking Up
          </h3>
          <p className="text-sm" style={{ color: colors.text.secondary }}>
            Please wait while we start the server for you
          </p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-4">
        <div className="flex justify-between items-center mb-2">
          <span
            className="text-sm font-medium"
            style={{ color: colors.text.secondary }}
          >
            {getStatusMessage()}
          </span>
          <span
            className="text-sm font-mono"
            style={{ color: colors.text.muted }}
          >
            {progress}%
          </span>
        </div>
        <div
          className="w-full bg-gray-200 rounded-full h-2"
          style={{ backgroundColor: colors.background.secondary }}
        >
          <div
            className="h-2 rounded-full transition-all duration-1000 ease-out"
            style={{
              width: `${progress}%`,
              backgroundColor: getProgressColor(),
            }}
          />
        </div>
      </div>

      {/* Status Info */}
      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center space-x-2">
          <Loader2
            size={16}
            className="animate-spin"
            style={{ color: colors.primary.medium }}
          />
          <span style={{ color: colors.text.secondary }}>Starting up...</span>
        </div>

        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1">
            <Clock size={14} style={{ color: colors.text.muted }} />
            <span className="font-mono" style={{ color: colors.text.muted }}>
              {formatTime(elapsedTime)}
            </span>
          </div>

          <div className="flex items-center space-x-1">
            <Zap size={14} style={{ color: colors.text.muted }} />
            <span style={{ color: colors.text.muted }}>~90s max</span>
          </div>
        </div>
      </div>

      {/* Helpful Message */}
      <div
        className="mt-4 p-3 rounded-lg text-sm"
        style={{
          backgroundColor: colors.background.primary,
          color: colors.text.secondary,
        }}
      >
        <p className="mb-1">
          <strong>Why is this happening?</strong>
        </p>
        <p>
          Our server goes to sleep after 15 minutes of inactivity to save
          resources. It typically takes 30-90 seconds to wake up. Thank you for
          your patience! 🚀
        </p>
      </div>
    </div>
  );
};

export default WakeupTimer;
