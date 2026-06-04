const fs = require("fs");
const path = require("path");

function loadEnvFile() {
  const envPath = path.join(__dirname, ".env");
  if (!fs.existsSync(envPath)) return;

  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
    const index = trimmed.indexOf("=");
    const key = trimmed.slice(0, index).trim();
    const value = trimmed.slice(index + 1).trim().replace(/^["']|["']$/g, "");
    if (!process.env[key]) process.env[key] = value;
  }
}

loadEnvFile();

const config = {
  port: Number(process.env.PORT || 3000),
  liffId: process.env.LIFF_ID || "YOUR_LIFF_ID",
  liffEndpointUrl: process.env.LIFF_ENDPOINT_URL || "http://localhost:3000",
  lineLoginChannelId: process.env.LINE_LOGIN_CHANNEL_ID || "",
  lineChannelAccessToken: process.env.LINE_CHANNEL_ACCESS_TOKEN || "",
  lineDemoMode: process.env.LINE_DEMO_MODE !== "false"
};

module.exports = config;
