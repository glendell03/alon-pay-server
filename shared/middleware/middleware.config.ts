import { compress } from "hono/compress";
import { cors } from "hono/cors";
import { csrf } from "hono/csrf";
import { logger } from "hono/logger";
import { prettyJSON } from "hono/pretty-json";
import { secureHeaders } from "hono/secure-headers";
import { timing } from "hono/timing";
import type { MiddlewareHandler } from "hono";
import { isTest } from "@shared/constants";

export const createMiddleware = (): MiddlewareHandler[] => {
  const middleware: MiddlewareHandler[] = [];

  // Only enable logger if not in test mode
  if (!isTest) {
    middleware.push(logger());
  }

  middleware.push(timing());

  middleware.push(secureHeaders());

  middleware.push(compress());

  middleware.push(cors({
    origin: "*",
    allowMethods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  }));

  middleware.push(csrf());

  middleware.push(prettyJSON({ space: 2 }));

  return middleware;
};
