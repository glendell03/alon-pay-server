import { clusterApiUrl, type Commitment, Connection } from "@solana/web3.js";
import type { SolanaNetwork } from "./constants.ts";
import { ENV_CONFIG } from "@shared/constants";

export interface ConnectionConfig {
  network: SolanaNetwork;
  commitment: Commitment;
  confirmTransactionInitialTimeout?: number;
  disableRetryOnRateLimit?: boolean;
}

const DEFAULT_CONFIG: ConnectionConfig = {
  network: "devnet",
  commitment: "confirmed",
  confirmTransactionInitialTimeout: 60000,
  disableRetryOnRateLimit: false,
};

const getRpcEndpoint = (network: SolanaNetwork): string => {
  const customRpcUrl = ENV_CONFIG.SOLANA_RPC_URL;
  if (customRpcUrl) {
    return customRpcUrl;
  }

  switch (network) {
    case "mainnet-beta":
      return clusterApiUrl("mainnet-beta");
    case "devnet":
      return clusterApiUrl("devnet");
    case "testnet":
      return clusterApiUrl("testnet");
    default:
      return clusterApiUrl("devnet");
  }
};

export const createConnection = (
  config: Partial<ConnectionConfig> = {},
): Connection => {
  const finalConfig = { ...DEFAULT_CONFIG, ...config };
  const endpoint = getRpcEndpoint(finalConfig.network);

  return new Connection(endpoint, {
    commitment: finalConfig.commitment,
    confirmTransactionInitialTimeout:
      finalConfig.confirmTransactionInitialTimeout,
    disableRetryOnRateLimit: finalConfig.disableRetryOnRateLimit,
  });
};

let cachedConnection: Connection | null = null;

export const getConnection = (): Connection => {
  if (!cachedConnection) {
    cachedConnection = createConnection();
  }
  return cachedConnection;
};

export const getMainnetConnection = (): Connection => {
  return createConnection({ network: "mainnet-beta" });
};

export const getDevnetConnection = (): Connection => {
  return createConnection({ network: "devnet" });
};

export const getTestnetConnection = (): Connection => {
  return createConnection({ network: "testnet" });
};
