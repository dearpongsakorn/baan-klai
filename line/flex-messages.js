function maintenanceStatusFlex(ticket) {
  return {
    type: "flex",
    altText: `อัปเดตแจ้งซ่อม: ${ticket.status}`,
    contents: {
      type: "bubble",
      size: "mega",
      body: {
        type: "box",
        layout: "vertical",
        spacing: "md",
        contents: [
          { type: "text", text: "อัปเดตแจ้งซ่อม", weight: "bold", size: "lg", color: "#102033" },
          { type: "text", text: ticket.title, wrap: true, size: "md", color: "#102033" },
          { type: "text", text: ticket.location, wrap: true, size: "sm", color: "#6f7f91" },
          {
            type: "box",
            layout: "baseline",
            contents: [
              { type: "text", text: "สถานะ", size: "sm", color: "#6f7f91", flex: 2 },
              { type: "text", text: ticket.status, size: "sm", color: "#1688ff", weight: "bold", flex: 4 }
            ]
          }
        ]
      },
      footer: {
        type: "box",
        layout: "vertical",
        contents: [
          {
            type: "button",
            style: "primary",
            color: "#1688ff",
            action: {
              type: "uri",
              label: "เปิดดูใน LIFF",
              uri: "https://YOUR_DOMAIN/liff#maintenance"
            }
          }
        ]
      }
    }
  };
}

function deliveryOpenedFlex(run) {
  return {
    type: "flex",
    altText: `${run.runnerName} เปิดรับฝากซื้อ`,
    contents: {
      type: "bubble",
      body: {
        type: "box",
        layout: "vertical",
        spacing: "md",
        contents: [
          { type: "text", text: "มีคนเปิดรับฝากซื้อ", weight: "bold", size: "lg", color: "#102033" },
          { type: "text", text: `${run.runnerName} จะไป ${run.destination}`, wrap: true, color: "#102033" },
          { type: "text", text: `ค่าฝากหิ้ว ${run.fee} บาท · รับได้ ${run.slots} คิว`, size: "sm", color: "#6f7f91" }
        ]
      },
      footer: {
        type: "box",
        layout: "vertical",
        contents: [
          {
            type: "button",
            style: "primary",
            color: "#1688ff",
            action: {
              type: "uri",
              label: "ฝากซื้อรอบนี้",
              uri: `https://YOUR_DOMAIN/liff#delivery`
            }
          }
        ]
      }
    }
  };
}

module.exports = {
  maintenanceStatusFlex,
  deliveryOpenedFlex
};
