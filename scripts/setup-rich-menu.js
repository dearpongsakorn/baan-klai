const fs = require("fs");
const path = require("path");
const config = require("../config");

const API_BASE = "https://api.line.me/v2/bot";

function requireToken() {
  if (!config.lineChannelAccessToken || config.lineChannelAccessToken.startsWith("YOUR_")) {
    throw new Error("Set LINE_CHANNEL_ACCESS_TOKEN in .env before running this script.");
  }
}

async function lineFetch(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${config.lineChannelAccessToken}`,
      ...(options.headers || {})
    }
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : {};
  if (!response.ok) {
    throw new Error(JSON.stringify(data));
  }
  return data;
}

async function main() {
  requireToken();

  const jsonPath = process.argv[2] || path.join(__dirname, "..", "line", "rich-menu.json");
  const imagePath = process.argv[3] || path.join(__dirname, "..", "line", "rich-menu.png");
  const richMenu = JSON.parse(fs.readFileSync(jsonPath, "utf8"));

  const created = await lineFetch(`${API_BASE}/richmenu`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(richMenu)
  });

  if (fs.existsSync(imagePath)) {
    const image = fs.readFileSync(imagePath);
    await lineFetch(`${API_BASE}/richmenu/${created.richMenuId}/content`, {
      method: "POST",
      headers: { "Content-Type": "image/png" },
      body: image
    });
  } else {
    console.warn(`Skip image upload: ${imagePath} not found`);
  }

  await lineFetch(`${API_BASE}/user/all/richmenu/${created.richMenuId}`, {
    method: "POST"
  });

  console.log(`Rich menu created and set as default: ${created.richMenuId}`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
