import type { Context } from "hono";
import type { ContentfulStatusCode } from "hono/utils/http-status";
import type {
  ErrorResponse,
  SuccessResponse,
} from "@shared/types/api-response.types";

export function successResponse<T>(
  c: Context,
  data: T,
  status?: ContentfulStatusCode,
) {
  const response: SuccessResponse<T> = {
    success: true,
    data,
    timestamp: new Date().toISOString(),
  };

  if (status) {
    return c.json(response, status) as unknown as SuccessResponse<T>;
  }
  return c.json(response) as unknown as SuccessResponse<T>;
}

export function errorResponse(
  c: Context,
  error: string,
  status?: ContentfulStatusCode,
  options?: {
    message?: string;
    details?: unknown;
  },
) {
  const body: ErrorResponse = {
    success: false,
    error,
    message: options?.message,
    details: options?.details,
    timestamp: new Date().toISOString(),
  };

  if (status) {
    return c.json(body, status) as unknown as ErrorResponse;
  }
  return c.json(body, 500) as unknown as ErrorResponse;
}

export function notFoundResponse(
  c: Context,
  resource: string,
  identifier?: string | number,
) {
  const message = identifier
    ? `${resource} with identifier '${identifier}' not found`
    : `${resource} not found`;

  const body: ErrorResponse = {
    success: false,
    error: "Resource not found",
    message,
    timestamp: new Date().toISOString(),
  };

  return c.json(body, 404) as unknown as ErrorResponse;
}

export function validationErrorResponse(
  c: Context,
  details: unknown,
) {
  const body: ErrorResponse = {
    success: false,
    error: "Validation failed",
    details,
    timestamp: new Date().toISOString(),
  };

  return c.json(body, 400) as unknown as ErrorResponse;
}
