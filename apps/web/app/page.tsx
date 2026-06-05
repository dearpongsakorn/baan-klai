"use client";

import { useEffect, useMemo, useState } from "react";

type UserStatus = "incomplete" | "pending" | "approved" | "rejected";

const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

const actions = [
  { id: "repair", label: "แจ้งซ่อม", desc: "ส่งเรื่องให้นิติ พร้อมติดตามสถานะ", icon: "🔧", tone: "blue" },
  { id: "delivery", label: "ฝากซื้อ", desc: "ฝากเพื่อนบ้านซื้อของใกล้ชุมชน", icon: "🛍", tone: "cyan" },
  { id: "lend", label: "ยืมของ", desc: "จองของส่วนกลางและของเพื่อนบ้าน", icon: "🧰", tone: "green" },
  { id: "market", label: "ตลาดชุมชน", desc: "ส่งต่อ แบ่งปัน และประกาศขาย", icon: "🏷", tone: "amber" }
];

export default function HomePage() {
  const [status, setStatus] = useState<UserStatus>("incomplete");
  const [roomNo, setRoomNo] = useState("");
  const [toast, setToast] = useState("");

  useEffect(() => {
    void (async () => {
      try {
        await fetch(`${apiBase}/auth/line`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            lineUserId: demoProfileId,
            displayName: "คุณมายด์",
            pictureUrl: ""
          })
        });
      } catch {
        setToast("เชื่อมต่อ backend ไม่สำเร็จ");
      }
    })();
  }, []);

  const statusLabel = useMemo(() => {
    if (status === "approved") return "อนุมัติแล้ว";
    if (status === "pending") return "รออนุมัติ";
    if (status === "rejected") return "ต้องตรวจสอบ";
    return "ยังไม่ยืนยัน";
  }, [status]);

  async function submitRoom() {
    const normalized = roomNo.trim();
    if (!normalized) {
      setToast("กรุณากรอกเลขห้อง/บ้านเลขที่");
      return;
    }

    try {
      await fetch(`${apiBase}/users/${demoProfileId}/room`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roomNo: normalized })
      });
      setStatus("pending");
      setToast("ส่งคำขอให้นิติแล้ว");
    } catch {
      setToast("บันทึกข้อมูลไม่สำเร็จ");
    }
  }

  return (
    <main className="screen">
      <section className="hero">
        <div className="heroTop">
          <div className="brandMark">BK</div>
          <div className="syncPill">LIFF Ready</div>
        </div>
        <p className="kicker">บ้านใกล้</p>
        <h1>ทุกบริการของชุมชน อยู่ใน LINE</h1>
        <p className="lead">แจ้งซ่อม ฝากซื้อ ยืมของ และติดตามประกาศด้วยประสบการณ์มือถือที่เร็วและเรียบง่าย</p>

        <div className="stats">
          <div>
            <span>สถานะ</span>
            <strong>{statusLabel}</strong>
          </div>
          <div>
            <span>ห้อง / บ้าน</span>
              <strong>{roomNo || "-"}</strong>
            </div>
          <div>
            <span>API</span>
            <strong>{apiBase.replace(/^https?:\/\//, "")}</strong>
          </div>
        </div>
      </section>

      {status !== "approved" ? (
        <section className="panel">
          <div className="panelHeader">
            <div>
              <p className="kicker">เริ่มใช้งาน</p>
              <h2>ยืนยันลูกบ้าน</h2>
            </div>
            <span className="badge">{statusLabel}</span>
          </div>
          <div className="fieldRow">
            <input value={roomNo} onChange={(event) => setRoomNo(event.target.value)} placeholder="เช่น A-1208" />
            <button onClick={submitRoom}>ส่งให้ นิติ</button>
          </div>
          <p className="hint">ข้อมูลนี้จะถูกส่งให้แอดมินชุมชนอนุมัติก่อนเปิดใช้บริการเต็มรูปแบบ</p>
        </section>
      ) : null}

      <section className="actionGrid">
        {actions.map((action) => (
          <button className={`actionCard ${action.tone}`} key={action.id}>
            <span>{action.icon}</span>
            <strong>{action.label}</strong>
            <small>{action.desc}</small>
          </button>
        ))}
      </section>

      <section className="panel">
        <div className="panelHeader">
          <div>
            <p className="kicker">วันนี้</p>
            <h2>ภาพรวมชุมชน</h2>
          </div>
        </div>
        <div className="emptyState">ยังไม่มีรายการใหม่ เมื่อมีประกาศหรือคำขอ ระบบจะแสดงตรงนี้แบบเรียลไทม์</div>
      </section>

      {toast ? <div className="toast">{toast}</div> : null}
    </main>
  );
}

const demoProfileId = "demo-user-001";
