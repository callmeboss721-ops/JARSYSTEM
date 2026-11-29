/* Menu data supplied by the shop owner (jaguar-spk-deploy bundle). Display/order-summary only:
   no payment, no points, no server-side order — orders are confirmed manually via LINE/phone. */
export type MenuItem = {
  id: string;
  club: "kratom" | "cannabis";
  name: string;
  note: string;
  price: number;
  unit: string;
  img: string;
  badge?: string;
  badgeTone?: "gold" | "neon";
};

export const MENU: MenuItem[] = [
  {
    id: "kratom-red",
    club: "kratom",
    name: "สูตรแดง",
    note: "เข้มข้นดั้งเดิม · ขวด 1L",
    price: 50,
    unit: "ขวด",
    img: "/brand/menu/kratom-red.webp",
    badge: "BEST SELLER",
    badgeTone: "gold",
  },
  {
    id: "kratom-silver",
    club: "kratom",
    name: "สูตรเงิน",
    note: "ลื่นคอ ดื่มง่าย · ขวด 1L",
    price: 50,
    unit: "ขวด",
    img: "/brand/menu/kratom-silver.webp",
    badge: "SMOOTH",
    badgeTone: "gold",
  },
  {
    id: "kratom-kai",
    club: "kratom",
    name: "สูตรไก่",
    note: "สูตรประจำร้าน · ขวด 1L",
    price: 50,
    unit: "ขวด",
    img: "/brand/menu/kratom-kai.webp",
    badge: "STRONG",
    badgeTone: "gold",
  },
  {
    id: "cannabis-king",
    club: "cannabis",
    name: "คิง",
    note: "Top Shelf · กลิ่นแน่นคัดเกรด",
    price: 40,
    unit: "1G",
    img: "/brand/menu/cannabis-king.webp",
    badge: "TOP SHELF",
    badgeTone: "gold",
  },
  {
    id: "cannabis-superboof",
    club: "cannabis",
    name: "ซุปเปอร์ บูฟ",
    note: "โปร 3G ร้อย (100฿)",
    price: 40,
    unit: "1G",
    img: "/brand/menu/cannabis-superboof.webp",
    badge: "โปร 3G ร้อย",
    badgeTone: "neon",
  },
  {
    id: "cannabis-mochi",
    club: "cannabis",
    name: "โมชิ",
    note: "Value · นุ่มละมุนคุ้มค่า",
    price: 25,
    unit: "1G",
    img: "/brand/menu/cannabis-mochi.webp",
    badge: "VALUE",
    badgeTone: "neon",
  },
  {
    id: "cannabis-miami",
    club: "cannabis",
    name: "ไมอามี่",
    note: "Popular · สายชิลล์ยอดนิยม",
    price: 20,
    unit: "1G",
    img: "/brand/menu/cannabis-miami.webp",
    badge: "POPULAR",
    badgeTone: "neon",
  },
  {
    id: "cannabis-trim",
    club: "cannabis",
    name: "ซุปเปอร์บูฟ ทริม",
    note: "Budget · ประหยัดสุดคุ้ม",
    price: 15,
    unit: "1G",
    img: "/brand/menu/cannabis-trim.webp",
    badge: "BUDGET",
    badgeTone: "neon",
  },
];

/** Price calculation (3G promo applies to Super Boof: every 3 g = 100฿). */
export function lineTotal(item: MenuItem, qty: number): number {
  const safeQty = Number.isFinite(qty) && qty > 0 ? Math.floor(qty) : 0;
  if (safeQty === 0) return 0;
  if (item.id === "cannabis-superboof") {
    return Math.floor(safeQty / 3) * 100 + (safeQty % 3) * item.price;
  }
  return item.price * safeQty;
}

export function cartTotal(cart: Record<string, number>): number {
  return MENU.reduce((s, m) => s + lineTotal(m, cart[m.id] ?? 0), 0);
}

export function promoSavings(cart: Record<string, number>): number {
  const sb = MENU.find((m) => m.id === "cannabis-superboof");
  if (!sb) return 0;
  const rawQty = cart[sb.id] ?? 0;
  const safeQty = Number.isFinite(rawQty) && rawQty > 0 ? Math.floor(rawQty) : 0;
  return sb.price * safeQty - lineTotal(sb, safeQty);
}

export function orderSummary(cart: Record<string, number>): string {
  const rows = MENU.filter((m) => (cart[m.id] ?? 0) > 0).map(
    (m) => `• ${m.name} x${cart[m.id]} ${m.unit} = ${lineTotal(m, cart[m.id]!)}฿`,
  );
  const saved = promoSavings(cart);
  return [
    "JAGUAR SPK — สรุปรายการสั่งซื้อ",
    ...rows,
    ...(saved > 0 ? [`ส่วนลดโปร 3G ร้อย: -${saved}฿`] : []),
    `รวม ${cartTotal(cart)}฿`,
    "(ร้านยืนยันยอด/ค่าส่งอีกครั้งทาง LINE หรือโทร)",
  ].join("\n");
}
