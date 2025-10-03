import { PublicKey } from "@solana/web3.js";

export const USDC_MAINNET = new PublicKey(
  "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
);

export const USDC_DEVNET = new PublicKey(
  "4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU",
);

export type SolanaNetwork = "mainnet-beta" | "devnet" | "testnet";

export const getCurrentNetwork = (): SolanaNetwork => {
  const customRpcUrl = Deno.env.get("SOLANA_RPC_URL");
  const network = Deno.env.get("SOLANA_NETWORK") as SolanaNetwork;

  if (network) {
    return network;
  }

  if (customRpcUrl?.includes("mainnet")) {
    return "mainnet-beta";
  }

  if (customRpcUrl?.includes("testnet")) {
    return "testnet";
  }

  return "devnet";
};

export const getUsdcToken = (network: SolanaNetwork): PublicKey => {
  return network === "mainnet-beta" ? USDC_MAINNET : USDC_DEVNET;
};
