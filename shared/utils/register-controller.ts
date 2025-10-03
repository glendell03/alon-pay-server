import { Hono } from "hono";
import { Container } from "@shared/di";
import {
  controllerMetadataKey,
  RouteDefinition,
  routeMetadataKey,
} from "@shared/decorators";

export function registerController(
  app: Hono,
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
    // deno-lint-ignore no-explicit-any
    const handler = (controllerInstance[route.methodName] as any).bind(
      controllerInstance,
    );

    app[route.method](fullPath, handler);
    console.log(`Registered route: ${route.method.toUpperCase()} ${fullPath}`);
  });
}
