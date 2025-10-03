import type { Context as HonoContext } from "hono";
import type { z } from "zod";

export interface ValidationTypes {
  json?: z.ZodType;
  param?: z.ZodType;
  query?: z.ZodType;
  form?: z.ZodType;
}

type InferValidation<T extends ValidationTypes> = {
  json: T["json"] extends z.ZodType ? z.infer<T["json"]> : never;
  param: T["param"] extends z.ZodType ? z.infer<T["param"]> : never;
  query: T["query"] extends z.ZodType ? z.infer<T["query"]> : never;
  form: T["form"] extends z.ZodType ? z.infer<T["form"]> : never;
};

export type ValidatedContext<T extends ValidationTypes = ValidationTypes> =
  & HonoContext
  & {
    req: HonoContext["req"] & {
      valid<K extends keyof InferValidation<T>>(
        target: K,
      ): InferValidation<T>[K];
    };
  };
