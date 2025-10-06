import { Module } from "@shared/di";
import { FeatureDocs } from "@shared/decorators";
import { SolanaPayController } from "./controller/pay.controller.ts";
import { SolanaPayService } from "./services/pay.service.ts";
import { QRCodeService } from "./services/qrcode.service.ts";
import { SolanaQRCodeController } from "./controller/qrcode.controller.ts";

@FeatureDocs({
  name: "solana",
  description: "Solana Pay API for creating transactions and QR codes",
  basePath: "/solana",
})
@Module({
  providers: [SolanaPayService, QRCodeService],
  controllers: [SolanaPayController, SolanaQRCodeController],
  exports: [SolanaPayService, QRCodeService],
})
export class SolanaModule {}
