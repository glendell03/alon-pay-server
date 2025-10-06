import { Module } from "@shared/di";
import { SharedModule } from "@shared/services";
import { MiddlewareModule } from "@shared/middleware";
import { SolanaModule } from "@features/solana";

@Module({
  imports: [
    SharedModule,
    MiddlewareModule,
    SolanaModule,
  ],
})
export class AppModule {}
