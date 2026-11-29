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
};

export const MENU: MenuItem[] = [
  { id: "kratom-red", club: "kratom", name: "สูตรแดง", note: "เข้มข้นดั้งเดิม · ขวด 1L", price: 50, unit: "ขวด", img: "/brand/menu/kratom-red.webp" },
  { id: "kratom-silver", club: "kratom", name: "สูตรเงิน", note: "ลื่นคอ ดื่มง่าย · ขวด 1L", price: 50, unit: "ขวด", img: "/brand/menu/kratom-silver.webp" },
  { id: "kratom-kai", club: "kratom", name: "สูตรไก่", note: "สูตรประจำร้าน · ขวด 1L", price: 50, unit: "ขวด", img: "/brand/menu/kratom-kai.webp" },
  { id: "cannabis-king", club: "cannabis", name: "คิง", note: "Top Shelf", price: 40, unit: "1G", img: "/brand/menu/cannabis-king.webp" },
  { id: "cannabis-superboof", club: "cannabis", name: "ซุปเปอร์ บูฟ", note: "โปร 3G ร้อย (100฿)", price: 40, unit: "1G", img: "/brand/menu/cannabis-superboof.webp" },
  { id: "cannabis-mochi", club: "cannabis", name: "โมชิ", note: "Value", price: 25, unit: "1G", img: "/brand/menu/cannabis-mochi.webp" },
  { id: "cannabis-miami", club: "cannabis", name: "ไมอามี่", note: "Popular", price: 20, unit: "1G", img: "/brand/menu/cannabis-miami.webp" },
  { id: "cannabis-trim", club: "cannabis", name: "ซุปเปอร์บูฟ ทริม", note: "Budget", price: 15, unit: "1G", img: "/brand/menu/cannabis-trim.webp" },
];

/** Price calculation (3G promo applies to Super Boof: every 3 g = 100฿). */
export function lineTotal(item: MenuItem, qty: number): number {
  if (item.id === "cannabis-superboof") {
    return Math.floor(qty / 3) * 100 + (qty % 3) * item.price;
  }
  return item.price * qty;
}

export function cartTotal(cart: Record<string, number>): number {
  return MENU.reduce((s, m) => s + lineTotal(m, cart[m.id] ?? 0), 0);
}

export function orderSummary(cart: Record<string, number>): string {
  const rows = MENU.filter((m) => (cart[m.id] ?? 0) > 0).map(
    (m) => `• ${m.name} x${cart[m.id]} ${m.unit} = ${lineTotal(m, cart[m.id]!)}฿`,
  );
  return ["JAGUAR SPK — สรุปรายการสั่งซื้อ", ...rows, `รวม ${cartTotal(cart)}฿`, "(ร้านยืนยันยอด/ค่าส่งอีกครั้งทาง LINE หรือโทร)"].join("\n");
}
