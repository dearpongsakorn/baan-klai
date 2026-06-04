const now = new Date();

module.exports = {
  users: [
    {
      userId: "demo-user-001",
      displayName: "คุณมายด์",
      pictureUrl: "",
      roomNo: "A-1208",
      role: "resident",
      status: "approved",
      rating: 4.9,
      createdAt: now.toISOString()
    },
    {
      userId: "admin-001",
      displayName: "นิติบุคคล",
      pictureUrl: "",
      roomNo: "Office",
      role: "admin",
      status: "approved",
      rating: 5,
      createdAt: now.toISOString()
    }
  ],
  announcements: [
    {
      id: "ann_001",
      title: "แจ้งปิดน้ำอาคาร A",
      body: "วันศุกร์นี้ 10:00-12:00 น. เพื่อซ่อมปั๊มน้ำส่วนกลาง",
      level: "urgent",
      createdAt: now.toISOString()
    }
  ],
  maintenance: [
    {
      id: "fix_001",
      userId: "demo-user-001",
      title: "ไฟทางเดินชั้น 12 กระพริบ",
      location: "อาคาร A ชั้น 12",
      note: "ใกล้ลิฟต์ฝั่งซ้าย",
      imageUrl: "",
      status: "ช่างรับเรื่องแล้ว",
      visibility: "community",
      createdAt: now.toISOString()
    }
  ],
  deliveryRuns: [
    {
      id: "run_001",
      runnerUserId: "runner-001",
      runnerName: "คุณต้า ห้อง B-508",
      destination: "Lotus's Go Fresh",
      fee: 10,
      slots: 5,
      closeAt: "18:00",
      status: "เปิดรับฝากซื้อ",
      orders: [
        {
          id: "ord_001",
          userId: "demo-user-001",
          text: "นมจืด 1 ขวด",
          status: "รอเพื่อนบ้านยืนยัน",
          createdAt: now.toISOString()
        }
      ],
      createdAt: now.toISOString()
    }
  ],
  lendingItems: [
    {
      id: "lend_001",
      name: "สว่านไฟฟ้า",
      ownerType: "นิติบุคคล",
      ownerLabel: "สำนักงานนิติ",
      condition: "ยืมได้ไม่เกิน 2 วัน",
      status: "ว่างให้ยืม",
      image: "drill"
    },
    {
      id: "lend_002",
      name: "รถเข็นของ",
      ownerType: "ส่วนกลาง",
      ownerLabel: "อาคาร B",
      condition: "คืนก่อน 20:00 น.",
      status: "ถูกจองแล้ว",
      image: "cart"
    }
  ],
  marketplace: [
    {
      id: "mk_001",
      title: "โต๊ะทำงานไม้สภาพดี",
      type: "ขายต่อ",
      price: 700,
      sellerLabel: "ห้อง C-912",
      status: "พร้อมนัดรับ"
    },
    {
      id: "mk_002",
      title: "กล้วยหอมแบ่งฟรี 4 หวี",
      type: "แบ่งปันอาหาร",
      price: 0,
      sellerLabel: "บ้านซอย 3",
      status: "เหลือ 2 หวี"
    }
  ]
};
