import { createRoute, OpenAPIHono } from "@hono/zod-openapi";
import { z } from "zod";
import { Container } from "@shared/di";
import {
  controllerMetadataKey,
  RouteDefinition,
  routeMetadataKey,
} from "@shared/decorators";
import { openAPIConfigKey } from "@shared/decorators/openapi.decorator.ts";
import {
  ErrorResponseSchema,
  NotFoundErrorResponseSchema,
  ServerErrorResponseSchema,
  SuccessResponseSchema,
  ValidationErrorResponseSchema,
} from "@shared/schemas";
import type { OpenAPIRouteConfig } from "@shared/openapi";

const DEFAULT_ERROR_RESPONSES = {
  400: {
    description: "Validation error",
    schema: ValidationErrorResponseSchema,
  },
  404: {
    description: "Resource not found",
    schema: NotFoundErrorResponseSchema,
  },
  500: {
    description: "Internal server error",
    schema: ServerErrorResponseSchema,
  },
};

function mergeErrorResponses(config?: OpenAPIRouteConfig) {
  const includeDefaults = config?.includeDefaultErrors !== false;
  const customErrors = config?.errorResponses || [];

  if (!includeDefaults) {
    return customErrors;
  }

  const customStatusCodes = new Set(customErrors.map((e) => e.status));
  const defaultErrors = Object.entries(DEFAULT_ERROR_RESPONSES)
    .filter(([status]) => !customStatusCodes.has(Number(status)))
    .map(([status, config]) => ({
      status: Number(status),
      description: config.description,
      schema: config.schema,
    }));

  return [...customErrors, ...defaultErrors];
}

export function registerOpenAPIController(
  app: OpenAPIHono,
  container: Container,
  // deno-lint-ignore no-explicit-any
  ControllerClass: new (...args: any[]) => any,
) {
  const prefix: string =
    Reflect.getMetadata(controllerMetadataKey, ControllerClass) || "";
  const routes: RouteDefinition[] =
    Reflect.getMetadata(routeMetadataKey, ControllerClass) || [];

  const controllerInstance = container.resolve(ControllerClass);

  routes.forEach((route) => {
    const fullPath = `${prefix}${route.path}`;
    const config = Reflect.getMetadata(
      openAPIConfigKey,
      controllerInstance,
      route.methodName,
    );

    if (config) {
      const mergedErrors = mergeErrorResponses(config);
      const responseSchema = config.responseSchema
        ? SuccessResponseSchema(config.responseSchema)
        : z.object({ success: z.boolean() });

      const errorResponses = mergedErrors.reduce(
        (acc, err) => {
          acc[err.status] = {
            content: {
              "application/json": {
                schema: err.schema || ErrorResponseSchema,
              },
            },
            description: err.description,
          };
          return acc;
        },
        {} as Record<number, unknown>,
      );

      const routeConfig = createRoute({
        method: route.method,
        path: fullPath,
        summary: config.summary,
        description: config.description,
        tags: config.tags || [],
        request: {
          ...(config.requestSchema?.params && {
            params: config.requestSchema.params,
          }),
          ...(config.requestSchema?.query && {
            query: config.requestSchema.query,
          }),
          ...(config.requestSchema?.body && {
            body: {
              content: {
                "application/json": {
                  schema: config.requestSchema.body,
                },
              },
            },
          }),
        },
        responses: {
          200: {
            content: {
              "application/json": {
                schema: responseSchema,
              },
            },
            description: "Successful response",
          },
          ...errorResponses,
        },
      });

      // deno-lint-ignore no-explicit-any
      const handler = (c: any) => {
        return (controllerInstance[route.methodName] as any).call(
          controllerInstance,
          c,
        );
      };

      // Note: app.openapi() handles validation internally via the route config
      // No need to add manual validators
      app.openapi(routeConfig, handler);
      console.log(
        `Registered OpenAPI route: ${route.method.toUpperCase()} ${fullPath}`,
      );
    } else {
      // deno-lint-ignore no-explicit-any
      const handler = (c: any) => {
        return (controllerInstance[route.methodName] as any).call(
          controllerInstance,
          c,
        );
      };

      app[route.method](fullPath, handler);
      console.log(
        `Registered route: ${route.method.toUpperCase()} ${fullPath}`,
      );
    }
  });
}
