import { Injectable } from "@shared/di";
import {
  Controller,
  Get,
  type InferApiContext,
  OpenAPI,
  Post,
} from "@shared/decorators";
import { SolanaPayService } from "@features/solana/services/pay.service";
import { LoggerService } from "@shared/services";
import {
  BlinksQuerySchema,
  BlinksResponseSchema,
  TransactionBodySchema,
  TransactionQuerySchema,
  TransactionResponseSchema,
} from "@features/solana/solana.schemas";

@Injectable()
@Controller("/solana/pay")
export class SolanaPayController {
  constructor(
    private readonly solanaService: SolanaPayService,
    private readonly logger: LoggerService,
  ) {}

  @Get()
  @OpenAPI({
    summary: "Get Blinks metadata",
    description: "Retrieves label and icon for Solana Blinks",
    tags: ["Solana Pay"],
    requestSchema: {
      query: BlinksQuerySchema,
    },
    responseSchema: BlinksResponseSchema,
    successResponse: {
      status: 200,
      description: "Successfully retrieved blinks metadata",
    },
  })
  getBlinks(
    c: InferApiContext<{
      requestSchema: { query: typeof BlinksQuerySchema };
      responseSchema: typeof BlinksResponseSchema;
    }>,
  ) {
    const { label, icon } = c.req.valid("query");

    const data = this.solanaService.getBlinksData(
      label ?? null,
      icon ?? null,
    );
    return c.json(data);
  }

  @Post()
  @OpenAPI({
    summary: "Create Solana transaction",
    description: "Creates a Solana SPL token transfer transaction",
    tags: ["Solana Pay"],
    requestSchema: {
      body: TransactionBodySchema,
      query: TransactionQuerySchema,
    },
    responseSchema: TransactionResponseSchema,
    successResponse: {
      status: 200,
      description: "Successfully created transaction",
    },
    errorResponses: [
      {
        status: 400,
        description: "Invalid request parameters",
      },
    ],
  })
  async createTransaction(
    c: InferApiContext<{
      requestSchema: {
        body: typeof TransactionBodySchema;
        query: typeof TransactionQuerySchema;
      };
      responseSchema: typeof TransactionResponseSchema;
    }>,
  ) {
    try {
      const { account } = c.req.valid("json");
      const { receiver, amount } = c.req.valid("query");

      this.logger.log(
        `Creating transaction: ${account} -> ${receiver}, amount: ${amount}`,
      );

      const transaction = await this.solanaService.createTransaction(
        account,
        receiver,
        amount,
      );

      return c.json(transaction);
    } catch (error) {
      const errorMessage = error instanceof Error
        ? error.message
        : "Unknown error occurred";
      this.logger.log(`Transaction creation failed: ${errorMessage}`);
      return c.json({ message: errorMessage }, 400);
    }
  }
}
