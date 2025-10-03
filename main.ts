import type { Context } from "hono";
import { apiReference } from "@scalar/hono-api-reference";
import { Container, containerMiddleware } from "@shared/di";
import { registerOpenAPIController } from "@shared/utils";
import { AppModule } from "./app.module.ts";
import { createMiddleware } from "@shared/middleware";
import { createOpenAPIApp, openAPIConfig } from "@shared/openapi";

const container = new Container();

container.registerModule(AppModule);

const app = createOpenAPIApp();

const builtInMiddleware = createMiddleware({
  prettyJSON: {
    space: 2,
  },
});

builtInMiddleware.forEach((middleware) => {
  app.use("*", middleware);
});

app.use("*", containerMiddleware(container));

const controllers = container.getControllers();
controllers.forEach((controller) => {
  registerOpenAPIController(app, container, controller);
});

app.get("/", (c: Context) =>
  c.json({
    message: "Hono with Simple DI, Decorators, and OpenAPI!",
    timestamp: new Date().toISOString(),
  }));

app.doc("/openapi.json", openAPIConfig);

app.get(
  "/docs",
  apiReference({
    spec: {
      url: "/openapi.json",
    },
    theme: "purple",
    layout: "modern",
    defaultHttpClient: {
      targetKey: "shell",
      clientKey: "fetch",
    },
  }),
);

export default app;
