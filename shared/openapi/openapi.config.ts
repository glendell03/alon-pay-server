import { OpenAPIHono } from "@hono/zod-openapi";

export function createOpenAPIApp() {
  return new OpenAPIHono({
    defaultHook: (result, c) => {
      if (!result.success) {
        return c.json(
          {
            success: false,
            error: "Validation failed",
            details: result.error.flatten(),
            timestamp: new Date().toISOString(),
          },
          400,
        );
      }
    },
  });
}

const isProduction = Deno.env.get("NODE_ENV") === "production";

export const openAPIConfig = {
  openapi: "3.1.0",
  info: {
    title: "Alon Pay Server API",
    version: "1.0.0",
    description: "API documentation for Alon Pay Server",
  },
  servers: isProduction
    ? [
      {
        url: "https://api-v1.alon-pay.deno.net",
        description: "Production server",
      },
    ]
    : [
      {
        url: "http://localhost:8000",
        description: "Development server",
      },
    ],
};
