import { Container } from "@shared/di";
import { createFeatureOpenAPIConfig, createOpenAPIApp } from "@shared/openapi";
import { registerOpenAPIController } from "@shared/utils";
import {
  FeatureDocsMetadata,
  featureDocsMetadataKey,
} from "@shared/decorators";
import { APP_CONFIG } from "@shared/config/app.config.ts";

export interface FeatureDocsConfig {
  name: string;
  description: string;
  version?: string;
  basePath: string;
  openapiPath: string;
  docsPath: string;
  tags?: string[];
}

export class FeatureDocsService {
  private featureConfigs: Map<string, FeatureDocsConfig> = new Map();

  registerFeatureDocs(
    moduleClass: any,
    container: Container,
  ): { config: FeatureDocsConfig; openAPIDocument: any } | null {
    const metadata = Reflect.getMetadata(featureDocsMetadataKey, moduleClass) as
      | FeatureDocsMetadata
      | undefined;

    if (!metadata) {
      return null;
    }

    const featureApp = createOpenAPIApp();
    const controllers = container.getControllers();

    controllers.forEach((controller) => {
      registerOpenAPIController(featureApp, container, controller);
    });

    const basePath = metadata.basePath || `/${metadata.name}`;
    
    const config: FeatureDocsConfig = {
      name: metadata.name,
      description: metadata.description,
      version: metadata.version || APP_CONFIG.version,
      basePath,
      openapiPath: `${basePath}/openapi.json`,
      docsPath: `${basePath}/docs`,
      tags: metadata.tags,
    };

    this.featureConfigs.set(config.name, config);

    const openAPIConfig = this.generateOpenAPIConfig(config);
    const openAPIDocument = {
      ...openAPIConfig,
      ...featureApp.getOpenAPIDocument(openAPIConfig),
    };

    return { config, openAPIDocument };
  }

  getFeatureConfigs(): FeatureDocsConfig[] {
    return Array.from(this.featureConfigs.values());
  }

  getFeatureConfig(name: string): FeatureDocsConfig | undefined {
    return this.featureConfigs.get(name);
  }

  generateOpenAPIConfig(config: FeatureDocsConfig) {
    return createFeatureOpenAPIConfig(config.name, config.description);
  }
}
