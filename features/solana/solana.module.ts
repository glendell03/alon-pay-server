import { Module } from "@shared/di";
import { SolanaController } from "./solana.controller.ts";
import { SolanaService } from "./solana.service.ts";

@Module({
  providers: [SolanaService],
  controllers: [SolanaController],
})
export class SolanaModule {}
