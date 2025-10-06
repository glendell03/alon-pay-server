export const ENV_CONFIG = {
  // Server Configuration
  NODE_ENV: Deno.env.get("NODE_ENV") || "development",
  DENO_ENV: Deno.env.get("DENO_ENV") || "development",
  BASE_URL: Deno.env.get("BASE_URL") || "http://localhost:8000",

  // Solana Configuration
  SOLANA_RPC_URL: Deno.env.get("SOLANA_RPC_URL"),
  SOLANA_NETWORK: Deno.env.get("SOLANA_NETWORK") as
    | "mainnet-beta"
    | "devnet"
    | "testnet"
    | undefined,
} as const;

export const isProduction = ENV_CONFIG.NODE_ENV === "production";
export const isTest = ENV_CONFIG.DENO_ENV === "test";
export const isDevelopment = ENV_CONFIG.NODE_ENV === "development";

export type EnvConfig = typeof ENV_CONFIG;
