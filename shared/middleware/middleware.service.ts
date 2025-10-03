import { Injectable } from "@shared/di";
import type { MiddlewareHandler } from "hono";
import {
  createMiddleware,
  type MiddlewareConfig,
} from "./middleware.config.ts";

@Injectable()
export class MiddlewareService {
  private middlewareStack: MiddlewareHandler[] = [];

  initialize(config?: MiddlewareConfig): void {
    this.middlewareStack = createMiddleware(config);
  }

  getMiddleware(): MiddlewareHandler[] {
    return this.middlewareStack;
  }

  addCustomMiddleware(middleware: MiddlewareHandler): void {
    this.middlewareStack.push(middleware);
  }
}
