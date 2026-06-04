const config = require("../config");

const LINE_VERIFY_ID_TOKEN_URL = "https://api.line.me/oauth2/v2.1/verify";
const LINE_PUSH_MESSAGE_URL = "https://api.line.me/v2/bot/message/push";

function hasLineLoginConfig() {
  return Boolean(config.lineLoginChannelId);
}

function hasMessagingConfig() {
  return Boolean(config.lineChannelAccessToken);
}

async function verifyLineIdToken(idToken) {
  if (!idToken) throw new Error("Missing LINE ID token");
  if (!hasLineLoginConfig()) {
    if (!config.lineDemoMode) throw new Error("LINE_LOGIN_CHANNEL_ID is not configured");
    return null;
  }

  const form = new URLSearchParams();
  form.set("id_token", idToken);
  form.set("client_id", config.lineLoginChannelId);

  const response = await fetch(LINE_VERIFY_ID_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: form
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error_description || data.error || "LINE ID token verification failed");
  }
  return {
    userId: data.sub,
    displayName: data.name || "LINE user",
    pictureUrl: data.picture || "",
    email: data.email || ""
  };
}

async function pushLineMessage(to, messages) {
  if (!to) throw new Error("Missing LINE userId");
  if (!Array.isArray(messages) || messages.length === 0) throw new Error("Missing LINE messages");

  if (!hasMessagingConfig()) {
    if (!config.lineDemoMode) throw new Error("LINE_CHANNEL_ACCESS_TOKEN is not configured");
    return {
      demo: true,
      to,
      messages
    };
  }

  const response = await fetch(LINE_PUSH_MESSAGE_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.lineChannelAccessToken}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ to, messages })
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || "LINE push message failed");
  }
  return { ok: true };
}

module.exports = {
  verifyLineIdToken,
  pushLineMessage
};
