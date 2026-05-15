import type { ApiError, ApiSuccess } from "@repo/api-types";

export function createSuccessResponse<T>(
  data: T,
  message = "ok",
  status: 200 | 201 | 204 = 200,
): ApiSuccess<T> {
  return { status, message, data };
}

export function createErrorResponse(
  message = "Internal server error",
  status: 400 | 401 | 403 | 404 | 422 | 500 = 500,
): ApiError {
  return { status, message, data: null };
}
