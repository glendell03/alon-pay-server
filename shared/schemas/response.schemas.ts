import { z } from "zod";

export const createSuccessResponseSchema = <T extends z.ZodType>(
  dataSchema: T,
) =>
  z.object({
    success: z.literal(true),
    data: dataSchema,
    timestamp: z.string().datetime().optional(),
  });

export const SuccessResponseSchema = createSuccessResponseSchema;

export const ErrorResponseSchema = z.object({
  success: z.literal(false),
  error: z.string(),
  message: z.string().optional(),
  details: z.any().optional(),
  timestamp: z.string().datetime().optional(),
});

export const ValidationErrorResponseSchema = z.object({
  success: z.literal(false),
  error: z.literal("Validation failed"),
  details: z.object({
    fieldErrors: z.record(z.array(z.string())).optional(),
    formErrors: z.array(z.string()).optional(),
  }),
  timestamp: z.string().datetime().optional(),
});

export const NotFoundErrorResponseSchema = z.object({
  success: z.literal(false),
  error: z.string(),
  message: z.string().optional(),
  timestamp: z.string().datetime().optional(),
});

export const ServerErrorResponseSchema = z.object({
  success: z.literal(false),
  error: z.literal("Internal server error"),
  message: z.string().optional(),
  timestamp: z.string().datetime().optional(),
});

export type SuccessResponse<T> = {
  success: true;
  data: T;
  timestamp?: string;
};

export type ErrorResponse = z.infer<typeof ErrorResponseSchema>;
export type ValidationErrorResponse = z.infer<
  typeof ValidationErrorResponseSchema
>;
export type NotFoundErrorResponse = z.infer<typeof NotFoundErrorResponseSchema>;
export type ServerErrorResponse = z.infer<typeof ServerErrorResponseSchema>;
