export type JaguarAssetType = "svg" | "png";
export type JaguarGlowColor = "neon" | "gold" | "none";
export type JaguarButtonVariant =
  | "primary"
  | "vip"
  | "secondary"
  | "ghost"
  | "danger"
  | "icon-only"
  | "fab";
export type JaguarButtonSize = "sm" | "md" | "lg";

export interface JaguarIconEntry {
  readonly id: string;
  readonly label: string;
  readonly src: string;
  readonly type: JaguarAssetType;
  readonly defaultGlow: JaguarGlowColor;
  readonly alt: string;
}

export interface JaguarBottomNavItem {
  readonly id: "order" | "card" | "track" | "contact";
  readonly label: string;
  readonly subLabel: string;
  readonly href: string;
  readonly routeAlias: string;
  readonly svgSrc: string;
  readonly pngSrc: string;
  readonly badgeKind?: "cart" | "points";
  readonly external?: boolean;
}

export interface JaguarFilterItem {
  readonly id: string;
  readonly label: string;
  readonly iconSrc?: string;
  readonly iconType?: JaguarAssetType;
}

export interface JaguarShowcaseProduct {
  readonly id: string;
  readonly name: string;
  readonly subtitle: string;
  readonly category: "kratom" | "cannabis" | "vip";
  readonly priceBaht: number;
  readonly unitLabel: string;
  readonly iconSrc: string;
  readonly iconType: JaguarAssetType;
  readonly badgeText?: string;
}

/**
 * Single source of truth for JAGUAR SPK SVG & PNG button/icon assets.
 * Replace file paths here to swap production artwork across all UI components.
 */
export const JAGUAR_ICON_PATHS = {
  svg: {
    drinkMenu: "/assets/icons/svg/drink-menu.svg",
    cart: "/assets/icons/svg/cart.svg",
    rider: "/assets/icons/svg/rider.svg",
    crownVip: "/assets/icons/svg/crown-vip.svg",
    qrScan: "/assets/icons/svg/qr-scan.svg",
    filter: "/assets/icons/svg/filter.svg",
    plus: "/assets/icons/svg/plus.svg",
    minus: "/assets/icons/svg/minus.svg",
    phone: "/assets/icons/svg/phone.svg",
    line: "/assets/icons/svg/line.svg",
    bottleReturn: "/assets/icons/svg/bottle-return.svg",
    download: "/assets/icons/svg/download.svg",
    shieldDanger: "/assets/icons/svg/shield-danger.svg",
    star: "/assets/icons/svg/star.svg",
  },
  png: {
    mascotJaguar: "/assets/icons/png/mascot-jaguar.png",
    bottle1L: "/assets/icons/png/bottle-1l.png",
    vipBadge: "/assets/icons/png/vip-badge.png",
    qr3d: "/assets/icons/png/qr-3d.png",
    line3d: "/assets/icons/png/line-3d.png",
    reward3d: "/assets/icons/png/reward-3d.png",
    rider3d: "/assets/icons/png/rider-3d.png",
    callNow: "/assets/icons/png/call-now.png",
  },
} as const;

export const JAGUAR_CONTACT_LINKS = {
  lineUrl: "https://line.me/R/ti/p/@880beqva",
  lineHandle: "@880beqva",
  phoneTel: "tel:0996125914",
  phoneDisplay: "099-612-5914",
  addressShort: "97/56 ซอยบุญศิริ 6 · เปิด 24 ชม.",
} as const;

export const JAGUAR_BOTTOM_NAV_ITEMS: readonly JaguarBottomNavItem[] = [
  {
    id: "order",
    label: "สั่งเครื่องดื่ม",
    subLabel: "/order · /menu",
    href: "/menu",
    routeAlias: "/order",
    svgSrc: JAGUAR_ICON_PATHS.svg.drinkMenu,
    pngSrc: JAGUAR_ICON_PATHS.png.bottle1L,
    badgeKind: "cart",
  },
  {
    id: "card",
    label: "บัตร VIP",
    subLabel: "/card",
    href: "/card",
    routeAlias: "/card",
    svgSrc: JAGUAR_ICON_PATHS.svg.crownVip,
    pngSrc: JAGUAR_ICON_PATHS.png.vipBadge,
    badgeKind: "points",
  },
  {
    id: "track",
    label: "ติดตามออเดอร์",
    subLabel: "/track",
    href: "/ui-showcase#track-sandbox",
    routeAlias: "/track",
    svgSrc: JAGUAR_ICON_PATHS.svg.rider,
    pngSrc: JAGUAR_ICON_PATHS.png.rider3d,
  },
  {
    id: "contact",
    label: "LINE / โทร",
    subLabel: "@880beqva",
    href: JAGUAR_CONTACT_LINKS.lineUrl,
    routeAlias: "/contact",
    svgSrc: JAGUAR_ICON_PATHS.svg.line,
    pngSrc: JAGUAR_ICON_PATHS.png.line3d,
    external: true,
  },
] as const;

export const JAGUAR_FILTER_CATEGORIES: readonly JaguarFilterItem[] = [
  {
    id: "all",
    label: "ทั้งหมด",
    iconSrc: JAGUAR_ICON_PATHS.svg.filter,
    iconType: "svg",
  },
  {
    id: "kratom",
    label: "น้ำกระท่อม 1L",
    iconSrc: JAGUAR_ICON_PATHS.png.bottle1L,
    iconType: "png",
  },
  {
    id: "cannabis",
    label: "สายพันธุ์คัดพิเศษ",
    iconSrc: JAGUAR_ICON_PATHS.svg.qrScan,
    iconType: "svg",
  },
  {
    id: "vip",
    label: "ดีลสมาชิก VIP",
    iconSrc: JAGUAR_ICON_PATHS.png.vipBadge,
    iconType: "png",
  },
] as const;

export const JAGUAR_ASSET_GALLERY: readonly JaguarIconEntry[] = [
  {
    id: "svg-cart",
    label: "ตะกร้า (SVG)",
    src: JAGUAR_ICON_PATHS.svg.cart,
    type: "svg",
    defaultGlow: "neon",
    alt: "ไอคอนตะกร้าสินค้า",
  },
  {
    id: "svg-rider",
    label: "ไรเดอร์ (SVG)",
    src: JAGUAR_ICON_PATHS.svg.rider,
    type: "svg",
    defaultGlow: "neon",
    alt: "ไอคอนติดตามไรเดอร์",
  },
  {
    id: "svg-crown",
    label: "มงกุฎ VIP (SVG)",
    src: JAGUAR_ICON_PATHS.svg.crownVip,
    type: "svg",
    defaultGlow: "gold",
    alt: "ไอคอนมงกุฎ VIP",
  },
  {
    id: "svg-qr",
    label: "สแกน QR (SVG)",
    src: JAGUAR_ICON_PATHS.svg.qrScan,
    type: "svg",
    defaultGlow: "neon",
    alt: "ไอคอนสแกน QR",
  },
  {
    id: "png-mascot",
    label: "มาสคอตเสือ (PNG)",
    src: JAGUAR_ICON_PATHS.png.mascotJaguar,
    type: "png",
    defaultGlow: "neon",
    alt: "มาสคอต JAGUAR SPK แว่นเขียว",
  },
  {
    id: "png-bottle",
    label: "ขวด 1L (PNG)",
    src: JAGUAR_ICON_PATHS.png.bottle1L,
    type: "png",
    defaultGlow: "neon",
    alt: "ไอคอนขวดเครื่องดื่ม 1 ลิตร",
  },
  {
    id: "png-vip",
    label: "ตรา VIP (PNG)",
    src: JAGUAR_ICON_PATHS.png.vipBadge,
    type: "png",
    defaultGlow: "gold",
    alt: "ตราสัญลักษณ์สมาชิก VIP",
  },
  {
    id: "png-reward",
    label: "รางวัล 3D (PNG)",
    src: JAGUAR_ICON_PATHS.png.reward3d,
    type: "png",
    defaultGlow: "gold",
    alt: "กล่องของรางวัลสมาชิก",
  },
] as const;

export const JAGUAR_SHOWCASE_PRODUCTS: readonly JaguarShowcaseProduct[] = [
  {
    id: "kratom-red",
    name: "น้ำกระท่อม สูตรแดง (1L)",
    subtitle: "Original เข้มข้น · ขวดละ 50฿",
    category: "kratom",
    priceBaht: 50,
    unitLabel: "ขวด",
    iconSrc: JAGUAR_ICON_PATHS.png.bottle1L,
    iconType: "png",
    badgeText: "ขายดี",
  },
  {
    id: "kratom-silver",
    name: "น้ำกระท่อม สูตรเงิน (1L)",
    subtitle: "Refresh ดื่มลื่น · ขวดละ 50฿",
    category: "kratom",
    priceBaht: 50,
    unitLabel: "ขวด",
    iconSrc: JAGUAR_ICON_PATHS.png.bottle1L,
    iconType: "png",
  },
  {
    id: "kratom-gold",
    name: "น้ำกระท่อม สูตรไก่ / ทอง (1L)",
    subtitle: "Premium กลมกล่อม · ขวดละ 50฿",
    category: "vip",
    priceBaht: 50,
    unitLabel: "ขวด",
    iconSrc: JAGUAR_ICON_PATHS.png.vipBadge,
    iconType: "png",
    badgeText: "VIP PICK",
  },
  {
    id: "super-boof-3g",
    name: "ซุปเปอร์ บูฟ (ชุดโปร 3G)",
    subtitle: "สายพันธุ์คัดพิเศษ · ชุดละ 100฿",
    category: "cannabis",
    priceBaht: 100,
    unitLabel: "ชุด",
    iconSrc: JAGUAR_ICON_PATHS.png.reward3d,
    iconType: "png",
    badgeText: "โปร 3G ร้อย",
  },
] as const;

/* ------------------------------------------------------------------
 * jaguar_spk_svg_pack_2026 — imported pack (public/assets/icons/svg/pack-2026)
 * Mono icons (currentColor) render with type "svg" (CSS mask → follows button colour).
 * Multi-colour artwork (stamps, foil, logo, pin) renders with type "png" path = plain <img>.
 * ------------------------------------------------------------------ */
const PACK = "/assets/icons/svg/pack-2026";

export const JAGUAR_SVG_PACK_2026: readonly JaguarIconEntry[] = [
  { id: "pack-nav-home", label: "หน้าแรก", src: `${PACK}/nav/nav-home.svg`, type: "svg", defaultGlow: "neon", alt: "ไอคอนหน้าแรก" },
  { id: "pack-nav-menu", label: "เมนู", src: `${PACK}/nav/nav-menu.svg`, type: "svg", defaultGlow: "neon", alt: "ไอคอนเมนู" },
  { id: "pack-nav-cart", label: "ตะกร้า", src: `${PACK}/nav/nav-cart.svg`, type: "svg", defaultGlow: "neon", alt: "ไอคอนตะกร้า" },
  { id: "pack-nav-vip", label: "VIP", src: `${PACK}/nav/nav-vip.svg`, type: "svg", defaultGlow: "gold", alt: "ไอคอนมงกุฎ VIP" },
  { id: "pack-nav-track", label: "ติดตาม", src: `${PACK}/nav/nav-track.svg`, type: "svg", defaultGlow: "neon", alt: "ไอคอนติดตาม" },
  { id: "pack-line", label: "LINE", src: `${PACK}/actions/line.svg`, type: "svg", defaultGlow: "neon", alt: "ไอคอน LINE" },
  { id: "pack-phone", label: "โทร", src: `${PACK}/actions/phone.svg`, type: "svg", defaultGlow: "neon", alt: "ไอคอนโทรศัพท์" },
  { id: "pack-qr", label: "สแกน QR", src: `${PACK}/actions/qr-scan.svg`, type: "svg", defaultGlow: "neon", alt: "ไอคอนสแกน QR" },
  { id: "pack-delivery", label: "จัดส่ง", src: `${PACK}/actions/delivery.svg`, type: "svg", defaultGlow: "neon", alt: "ไอคอนจัดส่ง" },
  { id: "pack-clock", label: "24 ชม.", src: `${PACK}/actions/clock-24h.svg`, type: "svg", defaultGlow: "neon", alt: "ไอคอนเปิด 24 ชั่วโมง" },
  { id: "pack-search", label: "ค้นหา", src: `${PACK}/actions/search.svg`, type: "svg", defaultGlow: "neon", alt: "ไอคอนค้นหา" },
  { id: "pack-plus", label: "เพิ่ม", src: `${PACK}/actions/plus.svg`, type: "svg", defaultGlow: "neon", alt: "ไอคอนเพิ่ม" },
  { id: "pack-check", label: "ยืนยัน", src: `${PACK}/actions/check.svg`, type: "svg", defaultGlow: "neon", alt: "ไอคอนยืนยัน" },
  { id: "pack-arrow", label: "ถัดไป", src: `${PACK}/actions/arrow-right.svg`, type: "svg", defaultGlow: "neon", alt: "ไอคอนลูกศร" },
  { id: "pack-star", label: "แต้ม", src: `${PACK}/actions/star.svg`, type: "svg", defaultGlow: "gold", alt: "ไอคอนดาวแต้ม" },
  { id: "pack-stamp-kratom", label: "แสตมป์ท่อม", src: `${PACK}/cards/stamp-kratom-gold.svg`, type: "png", defaultGlow: "gold", alt: "แสตมป์ทอง KRATOM" },
  { id: "pack-stamp-cannabis", label: "แสตมป์กัญ", src: `${PACK}/cards/stamp-cannabis-green.svg`, type: "png", defaultGlow: "neon", alt: "แสตมป์เขียว CANNABIS" },
  { id: "pack-stamp-empty", label: "ช่องว่าง", src: `${PACK}/cards/stamp-empty.svg`, type: "png", defaultGlow: "none", alt: "ช่องแสตมป์ว่าง" },
  { id: "pack-map-pin", label: "หมุดร้าน", src: `${PACK}/cards/map-pin-jaguar.svg`, type: "png", defaultGlow: "neon", alt: "หมุดแผนที่ JAGUAR" },
  { id: "pack-qr-frame", label: "กรอบ QR", src: `${PACK}/cards/qr-frame-corners.svg`, type: "png", defaultGlow: "none", alt: "กรอบมุม QR" },
  { id: "pack-foil", label: "VIP Foil", src: `${PACK}/cards/vip-card-foil.svg`, type: "png", defaultGlow: "gold", alt: "พื้นบัตร VIP ฟอยล์" },
  { id: "pack-logo-icon", label: "โลโก้ JS", src: `${PACK}/brand/logo-icon.svg`, type: "png", defaultGlow: "none", alt: "โลโก้ JAGUAR SPK แบบไอคอน" },
  { id: "pack-logo-full", label: "โลโก้เต็ม", src: `${PACK}/brand/logo-full.svg`, type: "png", defaultGlow: "none", alt: "โลโก้ JAGUAR SPK แบบเต็ม" },
];
