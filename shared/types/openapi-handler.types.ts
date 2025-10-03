import type { z } from "zod";
import type { ValidatedContext } from "./validated-context";

type InferSchema<T extends z.ZodType | undefined> = T extends z.ZodType
  ? z.infer<T>
  : never;

export type OpenAPIHandler<
  TRequest extends {
    body?: z.ZodType;
    params?: z.ZodType;
    query?: z.ZodType;
  } = Record<string, never>,
  TResponse extends z.ZodType = z.ZodAny,
> = (
  c: ValidatedContext<{
    json: TRequest["body"];
    param: TRequest["params"];
    query: TRequest["query"];
  }>,
) => Promise<
  | Response
  | {
    success: true;
    data: InferSchema<TResponse>;
    timestamp: string;
  }
>;
