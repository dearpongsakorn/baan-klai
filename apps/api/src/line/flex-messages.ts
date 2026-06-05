export function maintenanceStatusFlex(ticket: {
  title: string;
  location: string;
  status: string;
}) {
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
      }
    }
  };
}

export function deliveryOpenedFlex(run: {
  runnerName: string;
  destination: string;
  fee: number;
  slots: number;
}) {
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
      }
    }
  };
}
