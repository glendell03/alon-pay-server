import type { Context } from "hono";
import { apiReference } from "@scalar/hono-api-reference";
import { Container, containerMiddleware } from "@shared/di";
import { registerOpenAPIController } from "@shared/utils";
import { AppModule } from "./app.module.ts";
import { createMiddleware } from "@shared/middleware";
import { createOpenAPIApp, openAPIConfig } from "@shared/openapi";
import { FeatureDocsService } from "@shared/services";
import { SolanaModule } from "@features/solana";

const container = new Container();
container.registerModule(AppModule);

const app = createOpenAPIApp();
const featureDocsService = new FeatureDocsService();

const builtInMiddleware = createMiddleware();
builtInMiddleware.forEach((middleware) => {
  app.use("*", middleware);
});

app.use("*", containerMiddleware(container));

const controllers = container.getControllers();
controllers.forEach((controller) => {
  registerOpenAPIController(app, container, controller);
});

// Auto-register feature documentation
const featureModules = [SolanaModule];
featureModules.forEach((moduleClass) => {
  const featureContainer = new Container();
  featureContainer.registerModule(moduleClass);
  
  const result = featureDocsService.registerFeatureDocs(
    moduleClass,
    featureContainer
  );
  
  if (result) {
    const { config, openAPIDocument } = result;
    
    app.doc(config.openapiPath, openAPIDocument);
    
    app.get(
      config.docsPath,
      apiReference({
        spec: {
          url: config.openapiPath,
        },
        theme: "purple",
        layout: "modern",
        defaultHttpClient: {
          targetKey: "shell",
          clientKey: "fetch",
        },
      }),
    );
  }
});

app.get("/", (c: Context) =>
  c.json({
    message: "Hono with Simple DI, Decorators, and OpenAPI!",
    timestamp: new Date().toISOString(),
  }));

// Main API documentation
app.doc("/openapi.json", openAPIConfig);

export default app;
