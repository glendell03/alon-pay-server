export const controllerMetadataKey = Symbol("controller");
export const routeMetadataKey = Symbol("routes");

export interface RouteDefinition {
  path: string;
  method: "get" | "post" | "put" | "delete" | "patch";
  methodName: string | symbol;
}

// deno-lint-ignore no-explicit-any
type DecoratorTarget = new (...args: any[]) => any;

export function Controller(prefix: string = "") {
  return function (target: DecoratorTarget) {
    Reflect.defineMetadata(controllerMetadataKey, prefix, target);
    if (!Reflect.hasMetadata(routeMetadataKey, target)) {
      Reflect.defineMetadata(routeMetadataKey, [], target);
    }
  };
}

export function Get(path: string = "") {
  // deno-lint-ignore no-explicit-any
  return function (target: any, propertyKey: string) {
    const routes: RouteDefinition[] =
      Reflect.getMetadata(routeMetadataKey, target.constructor) || [];
    routes.push({
      path,
      method: "get",
      methodName: propertyKey,
    });
    Reflect.defineMetadata(routeMetadataKey, routes, target.constructor);
  };
}

export function Post(path: string = "") {
  // deno-lint-ignore no-explicit-any
  return function (target: any, propertyKey: string) {
    const routes: RouteDefinition[] =
      Reflect.getMetadata(routeMetadataKey, target.constructor) || [];
    routes.push({
      path,
      method: "post",
      methodName: propertyKey,
    });
    Reflect.defineMetadata(routeMetadataKey, routes, target.constructor);
  };
}

export function Put(path: string = "") {
  // deno-lint-ignore no-explicit-any
  return function (target: any, propertyKey: string) {
    const routes: RouteDefinition[] =
      Reflect.getMetadata(routeMetadataKey, target.constructor) || [];
    routes.push({
      path,
      method: "put",
      methodName: propertyKey,
    });
    Reflect.defineMetadata(routeMetadataKey, routes, target.constructor);
  };
}

export function Delete(path: string = "") {
  // deno-lint-ignore no-explicit-any
  return function (target: any, propertyKey: string) {
    const routes: RouteDefinition[] =
      Reflect.getMetadata(routeMetadataKey, target.constructor) || [];
    routes.push({
      path,
      method: "delete",
      methodName: propertyKey,
    });
    Reflect.defineMetadata(routeMetadataKey, routes, target.constructor);
  };
}

export function Patch(path: string = "") {
  // deno-lint-ignore no-explicit-any
  return function (target: any, propertyKey: string) {
    const routes: RouteDefinition[] =
      Reflect.getMetadata(routeMetadataKey, target.constructor) || [];
    routes.push({
      path,
      method: "patch",
      methodName: propertyKey,
    });
    Reflect.defineMetadata(routeMetadataKey, routes, target.constructor);
  };
}
