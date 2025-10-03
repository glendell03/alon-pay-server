import { Module } from "@shared/di";
import { SharedModule } from "@shared/services";
import { MiddlewareModule } from "@shared/middleware";
import { UserModule } from "@features/user";
import { SolanaModule } from "@features/solana";

@Module({
  imports: [SharedModule, MiddlewareModule, UserModule, SolanaModule],
})
export class AppModule {}
