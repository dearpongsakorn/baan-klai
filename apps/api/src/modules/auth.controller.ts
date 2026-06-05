import { Body, Controller, Post } from "@nestjs/common";
import { LineService } from "../line/line.service";
import { UsersService } from "./users.service";

@Controller("auth")
export class AuthController {
  constructor(
    private readonly users: UsersService,
    private readonly line: LineService
  ) {}

  @Post("line")
  upsertLineUser(
    @Body()
    body: {
      idToken?: string;
      lineUserId?: string;
      displayName?: string;
      pictureUrl?: string;
      roomNo?: string;
    }
  ) {
    return this.line.verifyIdToken(body.idToken || "").then((profile) =>
      this.users.upsertLineUser({
        lineUserId: profile?.userId || body.lineUserId || "demo-user-001",
        displayName: profile?.displayName || body.displayName || "LINE user",
        pictureUrl: profile?.pictureUrl || body.pictureUrl || "",
        roomNo: body.roomNo || ""
      })
    );
  }
}
