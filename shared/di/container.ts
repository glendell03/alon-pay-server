import "reflect-metadata";
import type { Context, Next } from "hono";
import { type ModuleMetadata, moduleMetadataKey } from "./module.decorator.ts";

export function Injectable() {
  // deno-lint-ignore no-explicit-any
  return function (target: new (...args: any[]) => any) {
    Reflect.defineMetadata("injectable", true, target);
  };
}

// deno-lint-ignore no-explicit-any
export function Inject(_token?: new (...args: any[]) => any) {
  return function (
    // deno-lint-ignore no-explicit-any
    _target: new (...args: any[]) => any,
    _propertyKey: string | symbol,
    _parameterIndex: number,
  ) {
    const existingInjections =
      Reflect.getOwnMetadata("design:paramtypes", _target) || [];
    Reflect.defineMetadata("design:paramtypes", existingInjections, _target);
  };
}

export class Container {
  // deno-lint-ignore no-explicit-any
  private services = new Map<any, any>();
  // deno-lint-ignore no-explicit-any
  private instances = new Map<any, any>();
  // deno-lint-ignore no-explicit-any
  private controllers: any[] = [];

  // deno-lint-ignore no-explicit-any
  register<T>(serviceClass: new (...args: any[]) => T): void {
    this.services.set(serviceClass, serviceClass);
  }

  // deno-lint-ignore no-explicit-any
  registerModule(moduleClass: new (...args: any[]) => any): void {
    const metadata: ModuleMetadata = Reflect.getMetadata(
      moduleMetadataKey,
      moduleClass,
    );

    if (!metadata) {
      throw new Error(
        `${moduleClass.name} is not decorated with @Module()`,
      );
    }

    // Register imported modules first
    if (metadata.imports) {
      metadata.imports.forEach((importedModule) => {
        this.registerModule(importedModule);
      });
    }

    // Register providers (services)
    if (metadata.providers) {
      metadata.providers.forEach((provider) => {
        this.register(provider);
      });
    }

    // Register controllers
    if (metadata.controllers) {
      metadata.controllers.forEach((controller) => {
        this.register(controller);
        this.controllers.push(controller);
      });
    }
  }

  getControllers() {
    return this.controllers;
  }

  // deno-lint-ignore no-explicit-any
  resolve<T>(serviceClass: new (...args: any[]) => T): T {
    if (this.instances.has(serviceClass)) {
      return this.instances.get(serviceClass) as T;
    }

    // deno-lint-ignore no-explicit-any
    const paramTypes: any[] =
      Reflect.getMetadata("design:paramtypes", serviceClass) || [];
    const dependencies = paramTypes.map((paramType) => this.resolve(paramType));

    const instance = new serviceClass(...dependencies);
    this.instances.set(serviceClass, instance);

    return instance;
  }
}

export function containerMiddleware(container: Container) {
  return async (c: Context, next: Next) => {
    c.set("container", container);
    await next();
  };
}
