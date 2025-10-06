import { OpenAPIHono } from "@hono/zod-openapi";
import { APP_CONFIG } from "@shared/config/app.config.ts";
import { isProduction } from "@shared/constants";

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

export const openAPIConfig = {
  openapi: "3.1.0",
  info: {
    title: `${APP_CONFIG.name} API`,
    version: APP_CONFIG.version,
    description: APP_CONFIG.description,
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

export function createFeatureOpenAPIConfig(
  featureName: string,
  description: string,
) {
  return {
    openapi: "3.1.0",
    info: {
      title: `${
        featureName.charAt(0).toUpperCase() + featureName.slice(1)
      } API`,
      version: APP_CONFIG.version,
      description: description,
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
}
