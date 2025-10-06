import { Container } from "@shared/di";
import { FeatureDocsService } from "@shared/services";

export interface FeatureModule {
  moduleClass: any;
  basePath: string;
}

export class FeatureRegistry {
  private features: FeatureModule[] = [];

  registerFeature(moduleClass: any, basePath: string): void {
    this.features.push({ moduleClass, basePath });
  }

  getFeatures(): FeatureModule[] {
    return this.features;
  }

  async autoDiscoverFeatures(): Promise<void> {
    // This could be extended to automatically discover features from the filesystem
    // For now, we'll keep it manual but structured
  }
}
