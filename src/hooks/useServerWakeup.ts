import { useState, useEffect, useCallback } from "react";
import {
  serverWakeupManager,
  ServerStatus,
  shouldShowWakeupTimer,
} from "../utils/serverWakeup";

export interface UseServerWakeupReturn {
  serverStatus: ServerStatus;
  isWakingUp: boolean;
  isAwake: boolean;
  progress: number;
  elapsedTime: number;
  initiateWakeup: () => Promise<void>;
  checkHealth: () => Promise<boolean>;
  shouldShowTimer: (error?: any) => boolean;
  reset: () => void;
}

export const useServerWakeup = (): UseServerWakeupReturn => {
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
    });

    // Update progress and elapsed time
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
  }, [serverStatus.isWakingUp]);

  const initiateWakeup = useCallback(async () => {
    await serverWakeupManager.initiateWakeup();
  }, []);

  const checkHealth = useCallback(async () => {
    return await serverWakeupManager.checkServerHealth();
  }, []);

  const shouldShowTimer = useCallback(
    (error?: any) => {
      if (serverStatus.isWakingUp) {
        return true;
      }

      if (error) {
        return shouldShowWakeupTimer(error);
      }

      return false;
    },
    [serverStatus.isWakingUp]
  );

  const reset = useCallback(() => {
    serverWakeupManager.reset();
  }, []);

  return {
    serverStatus,
    isWakingUp: serverStatus.isWakingUp,
    isAwake: serverStatus.isAwake,
    progress,
    elapsedTime,
    initiateWakeup,
    checkHealth,
    shouldShowTimer,
    reset,
  };
};

export default useServerWakeup;
