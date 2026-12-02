/**
 * Single source of truth for confirmed JAGUAR SPK store facts.
 * Use these constants on every page so address / phone formatting stays identical.
 */
export const STORE = {
  name: "JAGUAR SPK",
  slogan: "BREAK ALL LIMIT",
  /** Standard short address format used across all pages. */
  address: "97/56 ซอยบุญศิริ 6 · สมุทรปราการ",
  hours: "เปิด 24 ชั่วโมง",
  deliveryZone: "บางเมือง และซอยบุญศิริ 6 – ปากน้ำ",
  freeDeliveryRule: "ส่งฟรีเมื่อครบ ฿150 หรือน้ำท่อม 3 ขวด+ (โซนบุญศิริ ซอย 6 – ปากน้ำ)",
  /** Digits only, for tel: links. */
  phoneTel: "0996125914",
  /** Standard display format used across all pages. */
  phoneDisplay: "099-612-5914",
  lineHandle: "@880beqva",
  lineUrl: "https://line.me/R/ti/p/@880beqva",
  lat: 13.6078933,
  lng: 100.6027725,
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=13.6078933,100.6027725&query_place_id=ChIJDxvJJHuh4jARidTbyNYu1S0",
  /** `ll` forces the viewport centre onto the same coordinate as the pin (`q`). */
  mapsEmbedUrl:
    "https://maps.google.com/maps?q=13.6078933,100.6027725&ll=13.6078933,100.6027725&z=16&hl=th&output=embed",
} as const;
