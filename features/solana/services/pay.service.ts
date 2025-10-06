import { Injectable } from "@shared/di";
import {
  PublicKey,
  TransactionMessage,
  VersionedTransaction,
} from "@solana/web3.js";
import { getConnection } from "../utils/get-connection.ts";
import { createSplTransferIx } from "../utils/create-spl-transfer-ix.ts";
import BigNumber from "bignumber.js";

@Injectable()
export class SolanaPayService {
  getBlinksData(label: string | null, icon: string | null) {
    return { label, icon };
  }

  private validatePaymentParams(receiver: string, amount: string) {
    try {
      new PublicKey(receiver);
    } catch (_error) {
      throw new Error("Invalid receiver account address");
    }

    const amountBN = new BigNumber(amount);
    if (amountBN.isNaN() || amountBN.lte(0)) {
      throw new Error("Amount must be a positive number");
    }
  }

  async createTransaction(
    account: string,
    receiverAccount: string,
    amount: string,
  ) {
    let sender: PublicKey;
    let receiver: PublicKey;

    try {
      sender = new PublicKey(account);
    } catch (_error) {
      throw new Error("Invalid sender account address");
    }

    try {
      receiver = new PublicKey(receiverAccount);
    } catch (_error) {
      throw new Error("Invalid receiver account address");
    }

    const amountBN = new BigNumber(amount);
    if (amountBN.isNaN() || amountBN.lte(0)) {
      throw new Error("Amount must be a positive number");
    }

    const connection = getConnection();

    const { instructions } = await createSplTransferIx(
      sender,
      receiver,
      amountBN,
      connection,
    );

    const { blockhash } = await connection.getLatestBlockhash("confirmed");

    const transaction = new VersionedTransaction(
      new TransactionMessage({
        payerKey: sender,
        recentBlockhash: blockhash,
        instructions,
      }).compileToV0Message(),
    );

    const serializedTransaction = transaction.serialize();
    const base64Transaction = btoa(
      String.fromCharCode(...serializedTransaction),
    );

    return {
      transaction: base64Transaction,
      message: "Thank you for your payment!",
    };
  }
}
