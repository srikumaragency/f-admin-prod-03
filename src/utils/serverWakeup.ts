import axios from "axios";
import { HEALTH_ENDPOINTS } from "../config/apiConfig";

export interface ServerStatus {
  isAwake: boolean;
  isWakingUp: boolean;
  lastChecked: number;
  wakeupStartTime?: number;
}

export class ServerWakeupManager {
  private static instance: ServerWakeupManager;
  private status: ServerStatus = {
    isAwake: false,
    isWakingUp: false,
    lastChecked: 0,
  };
  private wakeupTimeout: NodeJS.Timeout | null = null;
  private healthCheckInterval: NodeJS.Timeout | null = null;
  private listeners: ((status: ServerStatus) => void)[] = [];

  // Render free tier typically takes 30-90 seconds to wake up
  private readonly WAKEUP_TIMEOUT = 90000; // 90 seconds
  private readonly HEALTH_CHECK_INTERVAL = 2000; // 2 seconds
  private readonly FAST_HEALTH_TIMEOUT = 5000; // 5 seconds for health checks

  private constructor() {}

  public static getInstance(): ServerWakeupManager {
    if (!ServerWakeupManager.instance) {
      ServerWakeupManager.instance = new ServerWakeupManager();
    }
    return ServerWakeupManager.instance;
  }

  public subscribe(listener: (status: ServerStatus) => void): () => void {
    this.listeners.push(listener);
    // Immediately notify with current status
    listener(this.status);

    return () => {
      const index = this.listeners.indexOf(listener);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  private notifyListeners(): void {
    this.listeners.forEach((listener) => listener(this.status));
  }

  private updateStatus(updates: Partial<ServerStatus>): void {
    this.status = { ...this.status, ...updates, lastChecked: Date.now() };
    this.notifyListeners();
  }

  public async checkServerHealth(): Promise<boolean> {
    try {
      const response = await axios.get(HEALTH_ENDPOINTS.FAST_HEALTH, {
        timeout: this.FAST_HEALTH_TIMEOUT,
        headers: {
          "Cache-Control": "no-cache",
          Pragma: "no-cache",
        },
      });

      const isHealthy = response.status === 200;

      if (isHealthy && this.status.isWakingUp) {
        // Server is now awake!
        this.updateStatus({
          isAwake: true,
          isWakingUp: false,
          wakeupStartTime: undefined,
        });
        this.clearWakeupProcess();
      }

      return isHealthy;
    } catch (error) {
      // Server is not responding
      return false;
    }
  }

  public async initiateWakeup(): Promise<void> {
    if (this.status.isWakingUp) {
      return; // Already waking up
    }

    console.log("🚀 Initiating server wakeup process...");

    this.updateStatus({
      isAwake: false,
      isWakingUp: true,
      wakeupStartTime: Date.now(),
    });

    // Start health check polling
    this.startHealthCheckPolling();

    // Set maximum wakeup timeout
    this.wakeupTimeout = setTimeout(() => {
      console.log("⏰ Server wakeup timeout reached");
      this.updateStatus({
        isWakingUp: false,
        isAwake: false,
      });
      this.clearWakeupProcess();
    }, this.WAKEUP_TIMEOUT);

    // Make initial requests to wake up the server
    this.sendWakeupRequests();
  }

  private async sendWakeupRequests(): Promise<void> {
    const wakeupEndpoints = [
      HEALTH_ENDPOINTS.FAST_HEALTH,
      HEALTH_ENDPOINTS.ADMIN_API,
    ];

    // Send multiple requests to different endpoints to ensure wakeup
    const wakeupPromises = wakeupEndpoints.map(async (endpoint) => {
      try {
        await axios.get(endpoint, {
          timeout: this.FAST_HEALTH_TIMEOUT,
          headers: {
            "Cache-Control": "no-cache",
            Pragma: "no-cache",
          },
        });
      } catch (error) {
        // Expected during wakeup - ignore errors
        console.log(`Wakeup request to ${endpoint} - server still waking up`);
      }
    });

    await Promise.allSettled(wakeupPromises);
  }

  private startHealthCheckPolling(): void {
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
    }

    this.healthCheckInterval = setInterval(async () => {
      if (!this.status.isWakingUp) {
        this.clearHealthCheckPolling();
        return;
      }

      const isHealthy = await this.checkServerHealth();

      if (isHealthy) {
        console.log("✅ Server is now awake and healthy!");
        this.clearWakeupProcess();
      }
    }, this.HEALTH_CHECK_INTERVAL);
  }

  private clearHealthCheckPolling(): void {
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
      this.healthCheckInterval = null;
    }
  }

  private clearWakeupProcess(): void {
    this.clearHealthCheckPolling();

    if (this.wakeupTimeout) {
      clearTimeout(this.wakeupTimeout);
      this.wakeupTimeout = null;
    }
  }

  public getWakeupProgress(): number {
    if (!this.status.isWakingUp || !this.status.wakeupStartTime) {
      return 0;
    }

    const elapsed = Date.now() - this.status.wakeupStartTime;
    const progress = Math.min((elapsed / this.WAKEUP_TIMEOUT) * 100, 100);
    return Math.round(progress);
  }

  public getElapsedTime(): number {
    if (!this.status.wakeupStartTime) {
      return 0;
    }
    return Math.floor((Date.now() - this.status.wakeupStartTime) / 1000);
  }

  public reset(): void {
    this.clearWakeupProcess();
    this.updateStatus({
      isAwake: false,
      isWakingUp: false,
      wakeupStartTime: undefined,
    });
  }

  public cleanup(): void {
    this.clearWakeupProcess();
    this.listeners = [];
  }
}

// Export singleton instance
export const serverWakeupManager = ServerWakeupManager.getInstance();

// Utility function to check if error is likely due to server sleeping
export const isServerSleepError = (error: any): boolean => {
  // Network errors, timeouts, or 502/503 errors typically indicate sleeping server
  if (!error.response) {
    return true; // Network error
  }

  const status = error.response.status;
  return status === 502 || status === 503 || status === 504;
};

// Utility function to determine if we should show wakeup timer
export const shouldShowWakeupTimer = (error: any): boolean => {
  return isServerSleepError(error);
};
