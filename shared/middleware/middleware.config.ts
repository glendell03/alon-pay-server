import { compress } from "hono/compress";
import { cors } from "hono/cors";
import { csrf } from "hono/csrf";
import { logger } from "hono/logger";
import { prettyJSON } from "hono/pretty-json";
import { secureHeaders } from "hono/secure-headers";
import { timing } from "hono/timing";
import type { MiddlewareHandler } from "hono";

export interface MiddlewareConfig {
  compress?: {
    encoding?: "gzip" | "deflate";
    threshold?: number;
  };
  csrf?: {
    origin?: string | string[] | ((origin: string) => boolean);
  };
  prettyJSON?: {
    space?: number;
    query?: string;
  };
}

export const createMiddleware = (
  config?: MiddlewareConfig,
): MiddlewareHandler[] => {
  const middleware: MiddlewareHandler[] = [];

  // Only enable logger if not in test mode
  if (Deno.env.get("DENO_ENV") !== "test") {
    middleware.push(logger());
  }

  middleware.push(timing());

  middleware.push(secureHeaders());

  if (config?.compress !== null) {
    middleware.push(compress(config?.compress));
  }

  middleware.push(cors({
    origin: "*",
    allowMethods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  }));

  if (config?.csrf) {
    middleware.push(csrf(config.csrf));
  }

  if (config?.prettyJSON) {
    middleware.push(prettyJSON(config.prettyJSON));
  } else {
    middleware.push(prettyJSON({ space: 2 }));
  }

  return middleware;
};
