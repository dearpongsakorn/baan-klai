import { Injectable } from "@nestjs/common";
import { db } from "@baan-klai/db";

@Injectable()
export class UsersService {
  findByLineId(lineUserId: string) {
    return db.user.findUnique({
      where: { lineUserId }
    });
  }

  upsertLineUser(input: {
    lineUserId: string;
    displayName: string;
    pictureUrl?: string;
    roomNo?: string;
  }) {
    return db.user.upsert({
      where: { lineUserId: input.lineUserId },
      create: {
        lineUserId: input.lineUserId,
        displayName: input.displayName,
        pictureUrl: input.pictureUrl || "",
        roomNo: input.roomNo || "",
        status: "INCOMPLETE"
      },
      update: {
        displayName: input.displayName,
        pictureUrl: input.pictureUrl || "",
        ...(input.roomNo ? { roomNo: input.roomNo } : {})
      }
    });
  }

  registerRoom(lineUserId: string, roomNo: string) {
    return db.user.update({
      where: { lineUserId },
      data: {
        roomNo,
        status: "PENDING"
      }
    });
  }
}
