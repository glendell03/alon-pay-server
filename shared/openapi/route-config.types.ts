import type { z } from "zod";

export interface OpenAPIRouteConfig {
  summary?: string;
  description?: string;
  tags?: string[];
  requestSchema?: {
    body?: z.ZodType;
    params?: z.ZodType;
    query?: z.ZodType;
  };
  responseSchema?: z.ZodType;
  errorResponses?: Array<{
    status: number;
    description: string;
    schema?: z.ZodType;
  }>;
  includeDefaultErrors?: boolean;
}
