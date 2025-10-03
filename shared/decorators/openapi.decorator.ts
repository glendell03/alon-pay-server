import type { OpenAPIRouteConfig } from "@shared/openapi";
import type { z } from "zod";
import type {
  ErrorResponse as ErrorResponseType,
  InferResponseType,
} from "@shared/types/api-response.types";
import type { ValidatedContext } from "@shared/types/validated-context";

export const openAPIConfigKey = Symbol("openapiConfig");

export type InferApiResponse<TConfig extends OpenAPIRouteConfig> =
  TConfig["responseSchema"] extends z.ZodType
    ? InferResponseType<TConfig["responseSchema"]> | ErrorResponseType
    : never;

export type InferApiContext<TConfig extends OpenAPIRouteConfig> =
  ValidatedContext<{
    json: TConfig["requestSchema"] extends { body: z.ZodType }
      ? TConfig["requestSchema"]["body"]
      : undefined;
    param: TConfig["requestSchema"] extends { params: z.ZodType }
      ? TConfig["requestSchema"]["params"]
      : undefined;
    query: TConfig["requestSchema"] extends { query: z.ZodType }
      ? TConfig["requestSchema"]["query"]
      : undefined;
  }>;

export type ApiHandler<TConfig extends OpenAPIRouteConfig> = (
  c: InferApiContext<TConfig>,
) => Promise<InferApiResponse<TConfig>>;

export function OpenAPI<TConfig extends OpenAPIRouteConfig>(
  config: TConfig,
) {
  // deno-lint-ignore no-explicit-any
  return function (target: any, propertyKey: string) {
    Reflect.defineMetadata(openAPIConfigKey, config, target, propertyKey);
  };
}
