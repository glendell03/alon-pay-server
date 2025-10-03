import type { z } from "zod";

export type SuccessResponse<T> = {
  success: true;
  data: T;
  timestamp: string;
};

export type ErrorResponse = {
  success: false;
  error: string;
  message?: string;
  details?: unknown;
  timestamp: string;
};

export type ApiResponse<T> = SuccessResponse<T> | ErrorResponse;

export type InferResponseType<T extends z.ZodType> = SuccessResponse<
  z.infer<T>
>;
