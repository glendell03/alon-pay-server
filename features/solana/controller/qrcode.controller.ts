import { Injectable } from "@shared/di";
import {
  Controller,
  Get,
  type InferApiContext,
  OpenAPI,
} from "@shared/decorators";
import { QRCodeService } from "@features/solana/services/qrcode.service.ts";
import { LoggerService } from "@shared/services";
import {
  QRCodeLinkResponseSchema,
  QRCodeQuerySchema,
} from "@features/solana/solana.schemas";

@Injectable()
@Controller("/solana/qrcode")
export class SolanaQRCodeController {
  constructor(
    private readonly qrCodeService: QRCodeService,
    private readonly logger: LoggerService,
  ) {}

  @Get("/link")
  @OpenAPI({
    summary: "Get QR Code Link",
    description:
      "Returns the Solana Pay URL (solana: protocol) used for QR codes",
    tags: ["QR Code"],
    requestSchema: {
      query: QRCodeQuerySchema,
    },
    responseSchema: QRCodeLinkResponseSchema,
    successResponse: {
      status: 200,
      description: "Successfully generated QR code link",
    },
    errorResponses: [
      {
        status: 400,
        description: "Invalid request parameters",
      },
    ],
  })
  getQRCodeLink(
    c: InferApiContext<{
      requestSchema: { query: typeof QRCodeQuerySchema };
      responseSchema: typeof QRCodeLinkResponseSchema;
    }>,
  ) {
    try {
      const { receiver, amount, label, icon } = c.req.valid("query");

      this.logger.log(
        `Generating QR code link for receiver: ${receiver}, amount: ${amount}`,
      );

      const solanaPayUrl = this.qrCodeService.generateSolanaPayUrl(
        receiver,
        amount,
        label,
        icon,
      );

      return c.json({ url: solanaPayUrl });
    } catch (error) {
      const errorMessage = error instanceof Error
        ? error.message
        : "Unknown error occurred";
      this.logger.log(`QR code link generation failed: ${errorMessage}`);
      return c.json({ message: errorMessage }, 400);
    }
  }

  @Get()
  @OpenAPI({
    summary: "Get QR Code Image",
    description:
      "Returns a QR code image (SVG) containing the Solana Pay URL with custom styling options",
    tags: ["QR Code"],
    requestSchema: {
      query: QRCodeQuerySchema,
    },
    successResponse: {
      status: 200,
      description: "Successfully generated QR code image",
      content: {
        "image/svg+xml": {
          schema: {
            type: "string",
            format: "binary",
          },
        },
      },
    },
    errorResponses: [
      {
        status: 400,
        description: "Invalid request parameters",
      },
    ],
  })
  async getQRCode(
    c: InferApiContext<{
      requestSchema: { query: typeof QRCodeQuerySchema };
    }>,
  ) {
    try {
      const { receiver, amount, label, icon } = c.req.valid("query") as {
        receiver: string;
        amount: string;
        label?: string;
        icon?: string;
      };

      this.logger.log(
        `Generating QR code for receiver: ${receiver}, amount: ${amount}`,
      );

      const qrCodeBuffer = await this.qrCodeService.generateQRCode(
        receiver,
        amount,
        label,
        icon,
      );

      c.header("Content-Type", "image/svg+xml");
      c.header("Content-Length", qrCodeBuffer.length.toString());

      return c.body(new Uint8Array(qrCodeBuffer));
    } catch (error) {
      const errorMessage = error instanceof Error
        ? error.message
        : "Unknown error occurred";
      this.logger.log(`QR code generation failed: ${errorMessage}`);
      return c.json({ message: errorMessage }, 400);
    }
  }
}
