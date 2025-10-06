export const featureDocsMetadataKey = Symbol("featureDocs");

export interface FeatureDocsMetadata {
  name: string;
  description: string;
  version?: string;
  basePath?: string;
  tags?: string[];
}

export function FeatureDocs(metadata: FeatureDocsMetadata) {
  return function (target: any) {
    Reflect.defineMetadata(featureDocsMetadataKey, metadata, target);
  };
}
