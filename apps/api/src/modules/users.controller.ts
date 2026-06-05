import { Body, Controller, Get, Param, Patch, Post } from "@nestjs/common";
import { LineService } from "../line/line.service";
import { UsersService } from "./users.service";

@Controller("users")
export class UsersController {
  constructor(
    private readonly users: UsersService,
    private readonly line: LineService
  ) {}

  @Get(":lineUserId")
  findByLineId(@Param("lineUserId") lineUserId: string) {
    return this.users.findByLineId(lineUserId);
  }

  @Post("line")
  upsertLineUser(
    @Body()
    body: {
      lineUserId: string;
      displayName: string;
      pictureUrl?: string;
    }
  ) {
    return this.users.upsertLineUser(body);
  }

  @Patch(":lineUserId/room")
  registerRoom(@Param("lineUserId") lineUserId: string, @Body() body: { roomNo: string }) {
    return this.users.registerRoom(lineUserId, body.roomNo);
  }

  @Post(":lineUserId/push-test")
  pushTest(@Param("lineUserId") lineUserId: string, @Body() body: { text?: string }) {
    return this.line.pushMessage(lineUserId, [
      {
        type: "text",
        text: body.text || "Community LIFF test message"
      }
    ]);
  }
}
