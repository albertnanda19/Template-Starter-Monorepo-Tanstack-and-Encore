import type { ApiResponse } from "@repo/api-types";
import type { DatabaseHealth } from "@repo/database";
import { connectionManager } from "../lib/database";
import { shutdownManager } from "../lib/shutdown";

type HealthData = {
  uptime: number;
  timestamp: string;
  isShuttingDown: boolean;
  databases: Array<{
    name: string;
    type: string;
    status: "connected" | "disconnected" | "error";
    latency?: number;
    error?: string;
  }>;
  overall: "healthy" | "degraded" | "unhealthy";
};

/**
 * GET /health
 * Returns the current health status of the service including database connectivity.
 */
export async function health(): Promise<ApiResponse<HealthData>> {
  // If shutting down, return 503 immediately
  if (shutdownManager.shuttingDown) {
    return {
      status: 503,
      message: "Service is shutting down",
      data: {
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
        isShuttingDown: true,
        databases: [],
        overall: "unhealthy",
      },
    };
  }

  const databases = await connectionManager.healthCheckAll();

  const dbStatuses = databases.map((db: DatabaseHealth) => ({
    name: db.name,
    type: db.type,
    status: db.status,
    latency: db.latency,
    error: db.error,
  }));

  const _connectedCount = dbStatuses.filter((db) => db.status === "connected").length;
  const errorCount = dbStatuses.filter((db) => db.status === "error").length;
  const totalCount = dbStatuses.length;

  let overall: HealthData["overall"];
  let statusCode: number;

  if (dbStatuses.length === 0 || errorCount === totalCount) {
    overall = "unhealthy";
    statusCode = 503;
  } else if (errorCount > 0) {
    overall = "degraded";
    statusCode = 200;
  } else {
    overall = "healthy";
    statusCode = 200;
  }

  return {
    status: statusCode,
    message: "Health check completed",
    data: {
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      isShuttingDown: shutdownManager.shuttingDown,
      databases: dbStatuses,
      overall,
    },
  };
}
