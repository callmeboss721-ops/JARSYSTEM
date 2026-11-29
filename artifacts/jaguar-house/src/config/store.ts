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
  lat: 13.6100796,
  lng: 100.6008541,
  mapsUrl:
    "https://www.google.com/maps/place/Jaguar+spk+%E0%B8%81%E0%B8%A3%E0%B8%B0%E0%B8%97%E0%B9%88%E0%B8%AD%E0%B8%A1+%E0%B8%81%E0%B8%B1%E0%B8%8D%E0%B8%8A%E0%B8%B2+%E0%B8%99%E0%B9%89%E0%B8%B3%E0%B8%97%E0%B9%88%E0%B8%AD%E0%B8%A1+%E0%B9%83%E0%B8%81%E0%B8%A5%E0%B9%89%E0%B8%89%E0%B8%B1%E0%B8%99/@13.6100796,100.6008541,17z/data=!3m1!4b1!4m6!3m5!1s0x30e2a17b24c91b0f:0x2dd52ed6c8dbd489!8m2!3d13.6100796!4d100.6008541!16s%2Fg%2F11z_klv87h?hl=th&entry=ttu&g_ep=EgoyMDI2MTExNS4wIKXMDSoASAFQAw%3D%3D",
  /** `ll` forces the viewport centre onto the same coordinate as the pin (`q`). */
  mapsEmbedUrl:
    "https://maps.google.com/maps?q=13.6100796,100.6008541&ll=13.6100796,100.6008541&z=17&hl=th&output=embed",
} as const;
