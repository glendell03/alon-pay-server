import { Module } from "@shared/di";
import { MiddlewareService } from "./middleware.service.ts";

@Module({
  providers: [MiddlewareService],
  exports: [MiddlewareService],
})
export class MiddlewareModule {}
