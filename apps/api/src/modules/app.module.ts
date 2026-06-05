import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { AuthController } from "./auth.controller";
import { HealthController } from "./health.controller";
import { UsersController } from "./users.controller";
import { UsersService } from "./users.service";
import { LineService } from "../line/line.service";

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true })],
  controllers: [HealthController, UsersController, AuthController],
  providers: [UsersService, LineService]
})
export class AppModule {}
