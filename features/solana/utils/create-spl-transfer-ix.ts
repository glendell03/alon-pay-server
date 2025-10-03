import {
  type Connection,
  Keypair,
  PublicKey,
  type TransactionInstruction,
} from "@solana/web3.js";
import {
  createAssociatedTokenAccountInstruction,
  createTransferCheckedInstruction,
  getAccount,
  getAssociatedTokenAddress,
  getMint,
  TOKEN_PROGRAM_ID,
} from "@solana/spl-token";
import BigNumber from "bignumber.js";
import { getCurrentNetwork, getUsdcToken } from "./constants.ts";

export interface TransferResult {
  instructions: TransactionInstruction[];
  references: string[];
}

export async function createSplTransferIx(
  sender: PublicKey,
  receiver: PublicKey,
  amount: BigNumber,
  connection: Connection,
): Promise<TransferResult> {
  const network = getCurrentNetwork();
  const usdcToken = getUsdcToken(network);

  const senderInfo = await connection.getAccountInfo(sender);
  if (!senderInfo) {
    throw new Error("Sender account not found on the blockchain");
  }

  const senderATA = await getAssociatedTokenAddress(
    usdcToken,
    sender,
    false,
    TOKEN_PROGRAM_ID,
  );

  let senderAccount;
  try {
    senderAccount = await getAccount(
      connection,
      senderATA,
      "confirmed",
      TOKEN_PROGRAM_ID,
    );
  } catch (_error) {
    throw new Error(
      "Sender does not have a USDC token account. Please initialize your USDC account first.",
    );
  }

  if (senderAccount.isFrozen) {
    throw new Error("Sender token account is frozen");
  }

  const receiverATA = await getAssociatedTokenAddress(
    usdcToken,
    receiver,
    false,
    TOKEN_PROGRAM_ID,
  );

  const instructions: TransactionInstruction[] = [];

  let receiverAccountExists = false;
  try {
    await getAccount(connection, receiverATA, "confirmed", TOKEN_PROGRAM_ID);
    receiverAccountExists = true;
  } catch (_error) {
    receiverAccountExists = false;
  }

  if (!receiverAccountExists) {
    const createATAInstruction = createAssociatedTokenAccountInstruction(
      sender,
      receiverATA,
      receiver,
      usdcToken,
      TOKEN_PROGRAM_ID,
    );
    instructions.push(createATAInstruction);
  }

  const mint = await getMint(connection, usdcToken, "confirmed");

  const tokenAmount = amount
    .times(Math.pow(10, mint.decimals))
    .integerValue(BigNumber.ROUND_FLOOR);

  const tokens = BigInt(tokenAmount.toString());

  if (tokens > senderAccount.amount) {
    const required = tokenAmount.dividedBy(Math.pow(10, mint.decimals));
    const available = new BigNumber(senderAccount.amount.toString())
      .dividedBy(Math.pow(10, mint.decimals));

    throw new Error(
      `Insufficient balance. Required: ${required.toString()} USDC, Available: ${available.toString()} USDC`,
    );
  }

  if (tokens <= 0) {
    throw new Error("Transfer amount must be greater than 0");
  }

  const reference = Keypair.generate().publicKey;

  const transferInstruction = createTransferCheckedInstruction(
    senderATA,
    usdcToken,
    receiverATA,
    sender,
    tokens,
    mint.decimals,
    [],
    TOKEN_PROGRAM_ID,
  );

  transferInstruction.keys.push({
    pubkey: reference,
    isSigner: false,
    isWritable: false,
  });

  instructions.push(transferInstruction);

  return {
    instructions,
    references: [reference.toBase58()],
  };
}
