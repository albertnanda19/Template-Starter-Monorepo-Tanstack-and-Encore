import type { ApiResponse } from "@repo/api-types";

export function createApiClient(baseUrl: string) {
  async function request<T>(endpoint: string, options?: RequestInit): Promise<ApiResponse<T>> {
    const response = await fetch(`${baseUrl}${endpoint}`, {
      headers: {
        "Content-Type": "application/json",
      },
      ...options,
    });

    const data = (await response.json()) as ApiResponse<T>;

    if (!response.ok) {
      throw data;
    }

    return data;
  }

  return {
    get<T>(endpoint: string) {
      return request<T>(endpoint, { method: "GET" });
    },
    post<T>(endpoint: string, body?: unknown) {
      return request<T>(endpoint, {
        method: "POST",
        body: body ? JSON.stringify(body) : undefined,
      });
    },
    put<T>(endpoint: string, body?: unknown) {
      return request<T>(endpoint, {
        method: "PUT",
        body: body ? JSON.stringify(body) : undefined,
      });
    },
    delete<T>(endpoint: string) {
      return request<T>(endpoint, { method: "DELETE" });
    },
    health: {
      check() {
        return request<{ uptime: number }>("/v1/health");
      },
    },
  };
}
