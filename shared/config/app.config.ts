export const APP_CONFIG = {
  version: "1.0.0",
  name: "Alon Pay Server",
  description: "API documentation for Alon Pay Server",
} as const;

export type AppConfig = typeof APP_CONFIG;
