import { Module } from "@shared/di/index.ts";
import { LoggerService } from "./logger.service.ts";

@Module({
  providers: [LoggerService],
})
export class SharedModule {}
