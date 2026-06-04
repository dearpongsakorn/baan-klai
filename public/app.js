let runtimeConfig = {
  liffId: "YOUR_LIFF_ID",
  demoMode: true
};

const demoProfile = {
  userId: "demo-user-001",
  displayName: "คุณมายด์",
  pictureUrl: ""
};

const app = {
  profile: demoProfile,
  dashboard: null
};

const $ = (selector) => document.querySelector(selector);

async function request(path, options = {}) {
  const response = await fetch(path, {
    headers: { "Content-Type": "application/json" },
    ...options
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "เกิดข้อผิดพลาด");
  return data;
}

async function loadRuntimeConfig() {
  runtimeConfig = await request("/api/config");
  return runtimeConfig;
}

async function initLiff() {
  const hasRealLiffId = runtimeConfig.liffId && runtimeConfig.liffId !== "YOUR_LIFF_ID";
  if (!window.liff || !hasRealLiffId) return demoProfile;

  await liff.init({ liffId: runtimeConfig.liffId });
  if (!liff.isLoggedIn()) {
    liff.login();
    return demoProfile;
  }
  const profile = await liff.getProfile();
  const idToken = liff.getIDToken();
  const auth = await request("/api/auth/line", {
    method: "POST",
    body: JSON.stringify({ idToken, profile })
  });
  return {
    userId: auth.user.userId,
    displayName: auth.user.displayName,
    pictureUrl: auth.user.pictureUrl
  };
}

function showToast(text) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = text;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 2600);
}

function setProfile(profile, user) {
  $("#displayName").textContent = profile.displayName || "ยินดีต้อนรับครับ";
  const avatar = $("#avatar");
  if (profile.pictureUrl) {
    avatar.innerHTML = `<img src="${profile.pictureUrl}" alt="" />`;
  } else {
    avatar.textContent = (profile.displayName || "ช").slice(0, 1);
  }

  const approved = user?.status === "approved";
  $("#verificationTitle").textContent = approved ? `ยืนยันแล้ว ${user.roomNo}` : "รออนุมัติเลขห้อง";
  $("#verificationText").textContent = approved
    ? "ใช้งานแจ้งซ่อม ฝากซื้อ ยืมของ และตลาดชุมชนได้แล้วครับ"
    : "กรุณากรอกเลขห้อง/บ้านเลขที่ แล้วรอนิติบุคคลอนุมัติก่อนใช้งานเต็มรูปแบบ";
  $("#verificationBadge").textContent = approved ? "อนุมัติแล้ว" : "รออนุมัติ";
  $("#verificationBadge").className = `status-pill ${approved ? "success" : "warning"}`;
  $("#onboardingPanel").style.display = approved ? "none" : "block";
}

function renderAnnouncement(items) {
  const item = items?.[0];
  $("#announcement").innerHTML = item
    ? `<strong>${item.title}</strong><p>${item.body}</p>`
    : `<strong>ยังไม่มีประกาศใหม่</strong><p>ถ้ามีประกาศด่วน ระบบจะแสดงตรงนี้ครับ</p>`;
}

function statusClass(status) {
  if (status.includes("เสร็จ") || status.includes("ว่าง") || status.includes("เปิด")) return "success";
  if (status.includes("รอ") || status.includes("จอง")) return "warning";
  return "info";
}

function card({ title, subtitle, status, meta = [], actions = "" }) {
  return `
    <article class="item-card">
      <div class="item-top">
        <div>
          <strong>${title}</strong>
          <p>${subtitle}</p>
        </div>
        <span class="status-pill ${statusClass(status)}">${status}</span>
      </div>
      <div class="meta-row">${meta.map((item) => `<span class="chip">${item}</span>`).join("")}</div>
      ${actions}
    </article>
  `;
}

function renderMaintenance(items) {
  $("#maintenanceList").innerHTML = items.map((item) =>
    card({
      title: item.title,
      subtitle: `${item.location}${item.note ? ` · ${item.note}` : ""}`,
      status: item.status,
      meta: [new Date(item.createdAt).toLocaleDateString("th-TH"), "ติดตามสถานะได้"]
    })
  ).join("");
}

function renderDelivery(items) {
  $("#deliveryList").innerHTML = items.map((item) =>
    card({
      title: `${item.runnerName} ไป ${item.destination}`,
      subtitle: `ค่าฝากหิ้ว ${item.fee} บาท · ปิดรับ ${item.closeAt} น.`,
      status: item.status,
      meta: [`รับได้ ${Math.max(item.slots - item.orders.length, 0)} คิว`, `${item.orders.length} รายการแล้ว`],
      actions: `
        <div class="inline-actions">
          <button data-order="${item.id}">ฝากซื้อรอบนี้</button>
        </div>
      `
    })
  ).join("");
}

function renderLending(items) {
  $("#lendingList").innerHTML = items.map((item) =>
    card({
      title: item.name,
      subtitle: `${item.ownerLabel} · ${item.condition}`,
      status: item.status,
      meta: [item.ownerType],
      actions: item.status === "ว่างให้ยืม"
        ? `<div class="inline-actions"><button data-reserve="${item.id}">จองยืม</button></div>`
        : ""
    })
  ).join("");
}

function renderMarket(items) {
  $("#marketList").innerHTML = items.map((item) =>
    card({
      title: item.title,
      subtitle: `${item.sellerLabel} · ${item.price ? `${item.price.toLocaleString("th-TH")} บาท` : "ฟรี"}`,
      status: item.status,
      meta: [item.type]
    })
  ).join("");
}

function renderActivity(events) {
  const fallback = [
    { type: "maintenance", payload: { title: "ช่างรับเรื่องแล้ว", detail: "ไฟทางเดินชั้น 12" } },
    { type: "delivery", payload: { title: "มีคนเปิดรับฝากซื้อ", detail: "Lotus's Go Fresh ปิดรับ 18:00" } }
  ];
  const rows = events.length ? events : fallback;
  $("#activityList").innerHTML = rows.slice(0, 4).map((event) => {
    const title = event.payload?.title || labelForEvent(event.type);
    const detail = event.payload?.detail || detailForEvent(event) || "อัปเดตล่าสุดจากชุมชน";
    return card({
      title,
      subtitle: detail,
      status: "ล่าสุด",
      meta: [event.type || "community"]
    });
  }).join("");
}

function labelForEvent(type) {
  const labels = {
    "maintenance.created": "มีรายการแจ้งซ่อมใหม่",
    "delivery.opened": "มีคนเปิดรับฝากซื้อ",
    "delivery.order_created": "มีรายการฝากซื้อใหม่",
    "lending.reserved": "มีการจองยืมของ",
    "member.pending": "มีลูกบ้านรออนุมัติ",
    "member.approved": "นิติอนุมัติสมาชิกแล้ว"
  };
  return labels[type] || "อัปเดตชุมชน";
}

function detailForEvent(event) {
  const payload = event.payload || {};
  if (event.type === "lending.reserved") return `${payload.name || "ของส่วนกลาง"} ถูกจองโดยลูกบ้าน`;
  if (event.type === "delivery.order_created") return payload.order?.text || "มีรายการฝากซื้อใหม่";
  return payload.location || payload.destination || payload.roomNo || payload.name || "";
}

function renderAll() {
  const data = app.dashboard;
  setProfile(app.profile, data.user);
  renderAnnouncement(data.announcements);
  renderActivity(data.events || []);
  renderMaintenance(data.maintenance || []);
  renderDelivery(data.deliveryRuns || []);
  renderLending(data.lendingItems || []);
  renderMarket(data.marketplace || []);
}

async function loadDashboard() {
  app.dashboard = await request(`/api/dashboard?userId=${encodeURIComponent(app.profile.userId)}`);
  renderAll();
}

function openModal(type, id) {
  const modal = $("#modal");
  const content = $("#modalContent");
  const forms = {
    maintenanceForm: `
      <h2>แจ้งปัญหาให้นิติ</h2>
      <div class="modal-fields">
        <label>ปัญหา<input name="title" placeholder="เช่น ไฟทางเดินเสีย" required /></label>
        <label>พื้นที่<input name="location" placeholder="เช่น อาคาร A ชั้น 12" required /></label>
        <label>รายละเอียด<input name="note" placeholder="เพิ่มรายละเอียดสั้น ๆ" /></label>
        <button class="primary-button" data-submit="maintenance">ส่งเรื่อง</button>
      </div>
    `,
    deliveryForm: `
      <h2>เปิดรับฝากซื้อ</h2>
      <div class="modal-fields">
        <label>จะไปที่ไหน<input name="destination" placeholder="เช่น 7-Eleven หน้าซอย" required /></label>
        <label>ค่าฝากหิ้ว<input name="fee" inputmode="numeric" value="10" required /></label>
        <label>รับได้กี่คิว<input name="slots" inputmode="numeric" value="5" required /></label>
        <label>ปิดรับเวลา<input name="closeAt" value="18:00" required /></label>
        <button class="primary-button" data-submit="delivery">เปิดรับฝาก</button>
      </div>
    `,
    order: `
      <h2>ฝากซื้อรอบนี้</h2>
      <div class="modal-fields">
        <label>รายการของ<input name="text" placeholder="เช่น นมจืด 1 ขวด" required /></label>
        <button class="primary-button" data-submit="order" data-run="${id}">ส่งรายการฝากซื้อ</button>
      </div>
    `
  };
  content.innerHTML = forms[type] || "";
  modal.showModal();
}

async function handleModalClick(event) {
  const button = event.target.closest("[data-submit]");
  if (!button) return;
  event.preventDefault();

  const formData = new FormData($("#modalForm"));
  const payload = Object.fromEntries(formData.entries());
  payload.userId = app.profile.userId;

  try {
    if (button.dataset.submit === "maintenance") {
      await request("/api/maintenance", { method: "POST", body: JSON.stringify(payload) });
      showToast("ส่งเรื่องให้นิติแล้วครับ");
    }
    if (button.dataset.submit === "delivery") {
      payload.runnerName = `${app.profile.displayName} ${app.dashboard.user?.roomNo || ""}`.trim();
      await request("/api/delivery-runs", { method: "POST", body: JSON.stringify(payload) });
      showToast("เปิดรับฝากซื้อแล้วครับ");
    }
    if (button.dataset.submit === "order") {
      await request(`/api/delivery-runs/${button.dataset.run}/orders`, {
        method: "POST",
        body: JSON.stringify(payload)
      });
      showToast("ส่งรายการฝากซื้อแล้วครับ");
    }
    $("#modal").close();
    await loadDashboard();
  } catch (error) {
    showToast(error.message);
  }
}

function bindEvents() {
  $("#refreshButton").addEventListener("click", loadDashboard);
  $("#registerButton").addEventListener("click", async () => {
    const roomNo = $("#roomNo").value.trim();
    if (!roomNo) return showToast("กรุณากรอกเลขห้อง/บ้านเลขที่");
    await request("/api/users/register", {
      method: "POST",
      body: JSON.stringify({ ...app.profile, roomNo })
    });
    showToast("ส่งคำขอให้นิติแล้วครับ");
    await loadDashboard();
  });

  document.addEventListener("click", async (event) => {
    const opener = event.target.closest("[data-open]");
    if (opener) {
      const target = opener.dataset.open;
      if (target.endsWith("Form")) return openModal(target);
      document.getElementById(target)?.scrollIntoView({ block: "start" });
    }

    const order = event.target.closest("[data-order]");
    if (order) openModal("order", order.dataset.order);

    const reserve = event.target.closest("[data-reserve]");
    if (reserve) {
      await request(`/api/lending/${reserve.dataset.reserve}/reserve`, {
        method: "POST",
        body: JSON.stringify({ userId: app.profile.userId })
      });
      showToast("จองยืมเรียบร้อยครับ");
      await loadDashboard();
    }
  });

  $("#modalForm").addEventListener("click", handleModalClick);
}

function startRealtime() {
  const stream = new EventSource("/api/events");
  stream.addEventListener("maintenance.created", loadDashboard);
  stream.addEventListener("delivery.opened", loadDashboard);
  stream.addEventListener("delivery.order_created", loadDashboard);
  stream.addEventListener("lending.reserved", loadDashboard);
  stream.addEventListener("member.pending", loadDashboard);
  stream.addEventListener("member.approved", loadDashboard);
}

async function main() {
  bindEvents();
  await loadRuntimeConfig();
  app.profile = await initLiff();
  await loadDashboard();
  startRealtime();
}

main().catch((error) => showToast(error.message));
