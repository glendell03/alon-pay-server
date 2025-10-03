export const moduleMetadataKey = Symbol("module");

// deno-lint-ignore no-explicit-any
type Constructor = new (...args: any[]) => any;

export interface ModuleMetadata {
  providers?: Constructor[];
  controllers?: Constructor[];
  imports?: Constructor[];
  exports?: Constructor[];
}

export function Module(metadata: ModuleMetadata) {
  return function (target: Constructor) {
    Reflect.defineMetadata(moduleMetadataKey, metadata, target);
  };
}
