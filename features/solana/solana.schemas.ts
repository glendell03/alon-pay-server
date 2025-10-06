import { z } from "zod";

export const BlinksQuerySchema = z.object({
  label: z.string().optional(),
  icon: z.string().url().optional(),
});

export const QRCodeQuerySchema = z.object({
  receiver: z.string().min(1, "Receiver address is required"),
  amount: z.string().regex(/^\d+(\.\d+)?$/, "Amount must be a valid number"),
  label: z.string().optional(),
  icon: z.string().url().optional(),
});

export const TransactionQuerySchema = z.object({
  receiver: z.string().min(1, "Receiver address is required"),
  amount: z.string().regex(/^\d+(\.\d+)?$/, "Amount must be a valid number"),
});

export const TransactionBodySchema = z.object({
  account: z.string().min(1, "Account address is required"),
});

export const BlinksResponseSchema = z.object({
  label: z.string().nullable(),
  icon: z.string().url().nullable(),
});

export const TransactionResponseSchema = z.object({
  transaction: z.string(),
  message: z.string().optional(),
});

export const QRCodeLinkResponseSchema = z.object({
  url: z.string(),
});

export type BlinksQuery = z.infer<typeof BlinksQuerySchema>;
export type TransactionQuery = z.infer<typeof TransactionQuerySchema>;
export type TransactionBody = z.infer<typeof TransactionBodySchema>;
export type BlinksResponse = z.infer<typeof BlinksResponseSchema>;
export type TransactionResponse = z.infer<typeof TransactionResponseSchema>;
export type QRCodeQuery = z.infer<typeof QRCodeQuerySchema>;
export type QRCodeLinkResponse = z.infer<typeof QRCodeLinkResponseSchema>;
