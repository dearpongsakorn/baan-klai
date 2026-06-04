const http = require("http");
const fs = require("fs");
const path = require("path");
const { URL } = require("url");
const config = require("./config");
const seed = require("./data/seed");
const { verifyLineIdToken, pushLineMessage } = require("./line/api");
const { maintenanceStatusFlex, deliveryOpenedFlex } = require("./line/flex-messages");

const PORT = config.port;
const PUBLIC_DIR = path.join(__dirname, "public");

const state = {
  users: new Map(seed.users.map((user) => [user.userId, { ...user }])),
  maintenance: [...seed.maintenance],
  deliveryRuns: [...seed.deliveryRuns],
  lendingItems: [...seed.lendingItems],
  marketplace: [...seed.marketplace],
  announcements: [...seed.announcements],
  events: []
};

const clients = new Set();

function sendJson(res, status, body) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  res.end(JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (chunk) => {
      data += chunk;
      if (data.length > 1_000_000) {
        reject(new Error("Payload too large"));
        req.destroy();
      }
    });
    req.on("end", () => {
      if (!data) return resolve({});
      try {
        resolve(JSON.parse(data));
      } catch (error) {
        reject(error);
      }
    });
  });
}

function publish(type, payload) {
  const event = {
    id: `evt_${Date.now()}`,
    type,
    payload,
    createdAt: new Date().toISOString()
  };
  state.events.unshift(event);
  state.events = state.events.slice(0, 40);
  const wire = `event: ${type}\ndata: ${JSON.stringify(event)}\n\n`;
  clients.forEach((client) => client.write(wire));
}

function getDashboard(userId = "demo-user-001") {
  const user = state.users.get(userId) || null;
  return {
    user,
    announcements: state.announcements,
    maintenance: state.maintenance.filter((item) => !userId || item.userId === userId || item.visibility === "community"),
    deliveryRuns: state.deliveryRuns,
    lendingItems: state.lendingItems,
    marketplace: state.marketplace,
    events: state.events
  };
}

function serveStatic(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const safePath = url.pathname === "/" ? "/index.html" : decodeURIComponent(url.pathname);
  const filePath = path.normalize(path.join(PUBLIC_DIR, safePath));

  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (error, data) => {
    if (error) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const types = {
      ".html": "text/html; charset=utf-8",
      ".css": "text/css; charset=utf-8",
      ".js": "text/javascript; charset=utf-8",
      ".json": "application/json; charset=utf-8",
      ".png": "image/png",
      ".jpg": "image/jpeg",
      ".svg": "image/svg+xml"
    };
    res.writeHead(200, { "Content-Type": types[ext] || "application/octet-stream" });
    res.end(data);
  });
}

async function handleApi(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (req.method === "GET" && url.pathname === "/api/config") {
    return sendJson(res, 200, {
      liffId: config.liffId,
      demoMode: config.lineDemoMode,
      liffEndpointUrl: config.liffEndpointUrl
    });
  }

  if (req.method === "POST" && url.pathname === "/api/auth/line") {
    const body = await readBody(req);
    const verifiedProfile = body.idToken ? await verifyLineIdToken(body.idToken) : null;
    if (!verifiedProfile && !config.lineDemoMode) {
      return sendJson(res, 401, { error: "Missing LINE ID token" });
    }
    const profile = verifiedProfile || body.profile || {};
    const userId = profile.userId || profile.sub || "demo-user-001";
    const existing = state.users.get(userId);
    const user = {
      userId,
      displayName: profile.displayName || profile.name || existing?.displayName || "LINE user",
      pictureUrl: profile.pictureUrl || profile.picture || existing?.pictureUrl || "",
      roomNo: existing?.roomNo || body.roomNo || "",
      role: existing?.role || "resident",
      status: existing?.status || (body.roomNo ? "pending" : "incomplete"),
      rating: existing?.rating || 5,
      createdAt: existing?.createdAt || new Date().toISOString()
    };
    state.users.set(userId, user);
    return sendJson(res, 200, { user, verified: Boolean(verifiedProfile) });
  }

  if (req.method === "GET" && url.pathname === "/api/dashboard") {
    return sendJson(res, 200, getDashboard(url.searchParams.get("userId") || undefined));
  }

  if (req.method === "GET" && url.pathname === "/api/users/pending") {
    return sendJson(res, 200, [...state.users.values()].filter((user) => user.status === "pending"));
  }

  if (req.method === "POST" && url.pathname === "/api/users/register") {
    const body = await readBody(req);
    const userId = body.userId || `demo-${Date.now()}`;
    const user = {
      userId,
      displayName: body.displayName || "ลูกบ้าน",
      pictureUrl: body.pictureUrl || "",
      roomNo: body.roomNo || "",
      role: "resident",
      status: body.roomNo ? "pending" : "incomplete",
      rating: 5,
      createdAt: new Date().toISOString()
    };
    state.users.set(userId, user);
    publish("member.pending", user);
    return sendJson(res, 201, { user });
  }

  if (req.method === "POST" && url.pathname === "/api/admin/approve-user") {
    const body = await readBody(req);
    const user = state.users.get(body.userId);
    if (!user) return sendJson(res, 404, { error: "ไม่พบผู้ใช้" });
    user.status = "approved";
    publish("member.approved", user);
    return sendJson(res, 200, { user });
  }

  if (req.method === "POST" && url.pathname === "/api/maintenance") {
    const body = await readBody(req);
    if (!body.title || !body.location) {
      return sendJson(res, 400, { error: "กรุณาระบุปัญหาและพื้นที่" });
    }
    const ticket = {
      id: `fix_${Date.now()}`,
      userId: body.userId || "demo-user-001",
      title: body.title,
      location: body.location,
      note: body.note || "",
      imageUrl: body.imageUrl || "",
      status: "รอรับเรื่อง",
      visibility: "private",
      createdAt: new Date().toISOString()
    };
    state.maintenance.unshift(ticket);
    publish("maintenance.created", ticket);
    if (ticket.userId) {
      pushLineMessage(ticket.userId, [maintenanceStatusFlex(ticket)]).catch((error) => {
        console.warn("LINE push skipped:", error.message);
      });
    }
    return sendJson(res, 201, { ticket });
  }

  if (req.method === "POST" && url.pathname === "/api/delivery-runs") {
    const body = await readBody(req);
    const run = {
      id: `run_${Date.now()}`,
      runnerUserId: body.userId || "demo-user-001",
      runnerName: body.runnerName || "คุณเพื่อนบ้าน",
      destination: body.destination || "หน้าหมู่บ้าน",
      fee: Number(body.fee || 10),
      slots: Number(body.slots || 5),
      closeAt: body.closeAt || "18:00",
      status: "เปิดรับฝากซื้อ",
      orders: [],
      createdAt: new Date().toISOString()
    };
    state.deliveryRuns.unshift(run);
    publish("delivery.opened", run);
    pushLineMessage(run.runnerUserId, [deliveryOpenedFlex(run)]).catch((error) => {
      console.warn("LINE push skipped:", error.message);
    });
    return sendJson(res, 201, { run });
  }

  if (req.method === "POST" && url.pathname === "/api/line/push-test") {
    const body = await readBody(req);
    const userId = body.userId || "demo-user-001";
    const result = await pushLineMessage(userId, [
      {
        type: "text",
        text: body.text || "Community LIFF test message"
      }
    ]);
    return sendJson(res, 200, { result });
  }

  if (req.method === "POST" && url.pathname.match(/^\/api\/delivery-runs\/[^/]+\/orders$/)) {
    const runId = url.pathname.split("/")[3];
    const body = await readBody(req);
    const run = state.deliveryRuns.find((item) => item.id === runId);
    if (!run) return sendJson(res, 404, { error: "ไม่พบรอบฝากซื้อ" });
    if (run.orders.length >= run.slots) return sendJson(res, 409, { error: "รอบนี้เต็มแล้ว" });
    const order = {
      id: `ord_${Date.now()}`,
      userId: body.userId || "demo-user-001",
      text: body.text || "ฝากซื้อของใช้",
      status: "รอเพื่อนบ้านยืนยัน",
      createdAt: new Date().toISOString()
    };
    run.orders.push(order);
    publish("delivery.order_created", { runId, order });
    return sendJson(res, 201, { order, run });
  }

  if (req.method === "POST" && url.pathname.match(/^\/api\/lending\/[^/]+\/reserve$/)) {
    const itemId = url.pathname.split("/")[3];
    const body = await readBody(req);
    const item = state.lendingItems.find((entry) => entry.id === itemId);
    if (!item) return sendJson(res, 404, { error: "ไม่พบของที่ต้องการยืม" });
    if (item.status !== "ว่างให้ยืม") return sendJson(res, 409, { error: "รายการนี้ยังไม่ว่าง" });
    item.status = "ถูกจองแล้ว";
    item.borrowerUserId = body.userId || "demo-user-001";
    item.reserveDate = body.reserveDate || new Date().toISOString().slice(0, 10);
    publish("lending.reserved", item);
    return sendJson(res, 200, { item });
  }

  sendJson(res, 404, { error: "ไม่พบ API route" });
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (url.pathname === "/api/events") {
    res.writeHead(200, {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive"
    });
    res.write(`event: ready\ndata: ${JSON.stringify({ ok: true })}\n\n`);
    clients.add(res);
    req.on("close", () => clients.delete(res));
    return;
  }

  if (url.pathname.startsWith("/api/")) {
    handleApi(req, res).catch((error) => sendJson(res, 500, { error: error.message }));
    return;
  }

  serveStatic(req, res);
});

server.listen(PORT, () => {
  console.log(`Community LIFF MVP running at http://localhost:${PORT}`);
});
