import { Injectable } from "@nestjs/common";

type LineProfile = {
  userId: string;
  displayName: string;
  pictureUrl?: string;
};

@Injectable()
export class LineService {
  async verifyIdToken(idToken: string): Promise<LineProfile | null> {
    if (!idToken) return null;

    const channelId = process.env.LINE_LOGIN_CHANNEL_ID || "";
    if (!channelId) return null;

    const form = new URLSearchParams();
    form.set("id_token", idToken);
    form.set("client_id", channelId);

    const response = await fetch("https://api.line.me/oauth2/v2.1/verify", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body: form
    });

    if (!response.ok) return null;
    const data = (await response.json()) as {
      sub: string;
      name?: string;
      picture?: string;
    };

    return {
      userId: data.sub,
      displayName: data.name || "LINE user",
      pictureUrl: data.picture || ""
    };
  }

  async pushMessage(to: string, messages: Array<Record<string, unknown>>) {
    const token = process.env.LINE_CHANNEL_ACCESS_TOKEN || "";
    if (!token) {
      return { demo: true, to, messages };
    }

    const response = await fetch("https://api.line.me/v2/bot/message/push", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ to, messages })
    });

    if (!response.ok) {
      throw new Error(await response.text());
    }

    return { ok: true };
  }
}
