import { describe, it, expect, vi, beforeEach } from "vitest";
import type { DatabaseHealth } from "@repo/database";

// Mock database module before importing health
const mockHealthCheckAll = vi.fn();
vi.mock("../lib/database", () => ({
  connectionManager: {
    healthCheckAll: mockHealthCheckAll,
  },
}));

const { health } = await import("../health/health");

describe("health endpoint", () => {
  beforeEach(() => {
    // Default mock: all databases connected
    mockHealthCheckAll.mockResolvedValue([
      {
        name: "primary",
        type: "postgres",
        status: "connected",
        latency: 2,
        checkedAt: new Date(),
      } satisfies DatabaseHealth,
      {
        name: "cache",
        type: "redis",
        status: "connected",
        latency: 1,
        checkedAt: new Date(),
      } satisfies DatabaseHealth,
    ]);
  });

  it("should return status 200 when all databases are healthy", async () => {
    const result = await health();
    expect(result.status).toBe(200);
    expect(result.data.overall).toBe("healthy");
  });

  it("should return status 503 when all databases are down", async () => {
    mockHealthCheckAll.mockResolvedValue([
      {
        name: "primary",
        type: "postgres",
        status: "error",
        error: "Connection refused",
        checkedAt: new Date(),
      } satisfies DatabaseHealth,
      {
        name: "cache",
        type: "redis",
        status: "error",
        error: "Connection refused",
        checkedAt: new Date(),
      } satisfies DatabaseHealth,
    ]);

    const result = await health();
    expect(result.status).toBe(503);
    expect(result.data.overall).toBe("unhealthy");
  });

  it("should return status 200 when some databases are degraded", async () => {
    mockHealthCheckAll.mockResolvedValue([
      {
        name: "primary",
        type: "postgres",
        status: "connected",
        latency: 2,
        checkedAt: new Date(),
      } satisfies DatabaseHealth,
      {
        name: "cache",
        type: "redis",
        status: "error",
        error: "Connection refused",
        checkedAt: new Date(),
      } satisfies DatabaseHealth,
    ]);

    const result = await health();
    expect(result.status).toBe(200);
    expect(result.data.overall).toBe("degraded");
  });

  it("should return a non-null data object with uptime", async () => {
    const result = await health();
    expect(result.data).not.toBeNull();
    expect(result.data).toBeDefined();
    expect(typeof result.data.uptime).toBe("number");
  });

  it("should return the correct message", async () => {
    const result = await health();
    expect(result.message).toBe("Health check completed");
  });
});
