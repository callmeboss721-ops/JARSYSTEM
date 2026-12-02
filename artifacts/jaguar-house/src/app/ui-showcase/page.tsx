"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { tokens } from "@workspace/jaguar-spk-design-system";
import {
  ActionButton,
  AssetIcon,
  BottomNavMenu,
  FilterPillBar,
  FilterPillButton,
  QtyStepper,
  StickyCartBar,
} from "@/components/ui-kit";
import {
  JAGUAR_ASSET_GALLERY,
  JAGUAR_BOTTOM_NAV_ITEMS,
  JAGUAR_CONTACT_LINKS,
  JAGUAR_ICON_PATHS,
  JAGUAR_SVG_PACK_2026,
  type JaguarAssetType,
  type JaguarBottomNavItem,
  type JaguarGlowColor,
} from "@/config/jaguarButtons";
import { STORE } from "@/config/store";
import { stampSrcFor } from "@/components/brand/stamp-assets";

type DemoStateMode = "default" | "loading" | "disabled";
type ChipId = "all" | "kratom" | "cannabis" | "promo";

const CARDS_KIT_2026 = "/ui/cards-kit-2026";
const KIT_CARD_SKINS = [
  { src: `${CARDS_KIT_2026}/card_skins/card-kratom-gold-demo.webp`, label: "Kratom Gold · demo" },
  { src: `${CARDS_KIT_2026}/card_skins/card-cannabis-emerald-demo.webp`, label: "Cannabis Emerald · demo" },
  { src: `${CARDS_KIT_2026}/card_skins/card-kratom-gold-blank.webp`, label: "Kratom Gold · blank" },
  { src: `${CARDS_KIT_2026}/card_skins/card-cannabis-emerald-blank.webp`, label: "Cannabis Emerald · blank" },
] as const;
const KIT_COINS = [
  "coin-kratom-empty",
  "coin-kratom-stamped-gold",
  "coin-kratom-free-10",
  "coin-cannabis-empty",
  "coin-cannabis-stamped-emerald",
  "coin-cannabis-free-10",
] as const;
const KIT_ACTIONS = [
  { file: "action-signup-card", alt: "สมัครบัตรฟรี" },
  { file: "action-signin-card", alt: "เปิดบัตรสมาชิก" },
  { file: "action-show-qr", alt: "แสดง QR สแกน" },
  { file: "action-redeem-free", alt: "แลกฟรี 1 รายการ" },
  { file: "action-add-homescreen", alt: "เพิ่มไว้หน้าจอมือถือ" },
  { file: "action-invite-friend", alt: "ชวนเพื่อนรับ 1 แต้ม" },
] as const;
const KIT_BADGES = [
  { file: "status-collecting", alt: "กำลังสะสมแต้ม" },
  { file: "status-ready-vip", alt: "พร้อมใช้งาน VIP" },
  { file: "status-redeem-now", alt: "ครบ 10 แต้ม แลกฟรีเลย" },
  { file: "toggle-kratom-cannabis", alt: "สลับบัตรกระท่อม / กัญชา" },
  { file: "bottom-nav-5tabs", alt: "แถบเมนูล่าง 5 แท็บ" },
] as const;
const FLAGSHIP_2026 = "/ui/flagship-2026";
const FLAGSHIP_GROUPS = [
  { title: "Nav & System", h: 52, files: ["nav_system/nav-back-home", "nav_system/nav-logout", "nav_system/nav-switch-kratom-cannabis", "nav_system/nav-bottom-dock-5tabs"] },
  { title: "CTA", h: 64, files: ["cta/cta-order-now", "cta/cta-combo-150", "cta/cta-line-oa", "cta/cta-show-qr", "cta/cta-redeem-free", "cta/cta-add-homescreen"] },
  { title: "Status & Live Stock", h: 40, files: ["status/badge-24h-live", "status/badge-collecting", "status/badge-vip-ready", "status/badge-redeem-10", "status/stock-best-seller", "status/stock-3g-100", "status/stock-chilled", "status/stock-free-ship"] },
  { title: "Shipping progress", h: 72, files: ["shipping/shipping-bar-50", "shipping/shipping-bar-150-unlocked"] },
  { title: "Cards & QR", h: 200, files: ["cards_qr/card-frame-kratom-vip", "cards_qr/card-frame-cannabis-vip", "cards_qr/qr-night-scan-overlay"] },
] as const;

const COLOR_SWATCHES = [
  {
    name: "Neon",
    value: tokens.color.brandId2026.neon,
    swatchClass: "bg-[var(--neon)] shadow-[0_0_20px_var(--neon-soft)]",
  },
  {
    name: "Green",
    value: tokens.color.brandId2026.jaguarGreen,
    swatchClass: "bg-[var(--emerald)]",
  },
  {
    name: "Gold",
    value: tokens.color.brandId2026.gold,
    swatchClass: "bg-[var(--gold)] shadow-[0_0_18px_var(--gold-soft)]",
  },
  {
    name: "Dark",
    value: tokens.color.brandId2026.background,
    swatchClass: "bg-[var(--bg)] border border-[var(--line)]",
  },
  {
    name: "Card",
    value: tokens.color.brandId2026.surface,
    swatchClass: "bg-[var(--surface)] border border-[var(--line)]",
  },
  {
    name: "Muted",
    value: tokens.color.brandId2026.muted,
    swatchClass: "bg-[var(--text-3)]",
  },
] as const;

const UI_KIT_BADGES = [
  { label: "BEST SELLER", toneClass: "bg-[var(--neon)] text-[var(--bg)] border-transparent" },
  { label: "TOP SHELF", toneClass: "bg-[var(--gold)] text-[var(--bg)] border-transparent" },
  { label: "STRONG", toneClass: "bg-[var(--danger-soft)] text-[var(--danger)] border-[var(--danger-line)]" },
  { label: "โปร 3G ร้อย", toneClass: "bg-[var(--neon-soft)] text-[var(--neon)] border-[var(--neon-line)]" },
  { label: "VALUE", toneClass: "bg-[var(--gold-soft)] text-[var(--gold-2)] border-[var(--gold-line)]" },
  { label: "BUDGET", toneClass: "bg-[var(--surface-2)] text-[var(--text-2)] border-[var(--line)]" },
] as const;

const UI_KIT_CHIPS: { id: ChipId; label: string; tone: "neon" | "gold" }[] = [
  { id: "all", label: "ทั้งหมด", tone: "neon" },
  { id: "kratom", label: "น้ำท่อม", tone: "neon" },
  { id: "cannabis", label: "ดอก", tone: "neon" },
  { id: "promo", label: "โปรเด็ด", tone: "gold" },
];

export default function UiShowcasePage() {
  const [stateMode, setStateMode] = useState<DemoStateMode>("default");
  const [activeChip, setActiveChip] = useState<ChipId>("all");
  const [productQty, setProductQty] = useState(1);
  const [demoBottles, setDemoBottles] = useState(1);
  const [stampCount, setStampCount] = useState(6);
  const [stampTrack, setStampTrack] = useState<"kratom" | "cannabis">("kratom");
  const [searchValue, setSearchValue] = useState("");
  const [phoneValue, setPhoneValue] = useState("");
  const [navIconMode, setNavIconMode] = useState<JaguarAssetType>("svg");
  const [galleryGlow, setGalleryGlow] = useState<JaguarGlowColor>("neon");
  const [simulateBrokenPng, setSimulateBrokenPng] = useState(false);
  const [activeNavId, setActiveNavId] = useState<JaguarBottomNavItem["id"]>("order");
  const [dockPinned, setDockPinned] = useState(false);
  const [statusMessage, setStatusMessage] = useState(
    "พร้อมทดสอบ Component มาตรฐาน JAGUAR SPK Design System 2026",
  );

  const isLoading = stateMode === "loading";
  const isDisabled = stateMode === "disabled";

  const demoBaht = useMemo(() => demoBottles * 90, [demoBottles]);
  const deliveryGoalBaht = 150;
  const deliveryGoalBottles = 3;
  const deliveryPct = Math.min(
    100,
    Math.max(
      Math.round((demoBaht / deliveryGoalBaht) * 100),
      Math.round((demoBottles / deliveryGoalBottles) * 100),
    ),
  );
  const isFreeDelivery = demoBaht >= deliveryGoalBaht || demoBottles >= deliveryGoalBottles;

  return (
    <div className="jg-showcase min-h-screen pb-24" data-testid="ui-showcase-page">
      {/* Sticky Top Bar */}
      <header className="v3-topbar">
        <div className="mx-auto max-w-4xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <Link href="/" className="v3-brand-lockup" aria-label="กลับหน้าแรก JAGUAR SPK">
            <AssetIcon
              src={JAGUAR_ICON_PATHS.png.mascotJaguar}
              type="png"
              size={36}
              glowColor="neon"
              alt="JAGUAR SPK Mascot"
            />
            <span className="v3-brand-lockup__copy">
              <strong>JAGUAR SPK · UI KIT</strong>
              <small>Design System 2026</small>
            </span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <div
              className="inline-flex items-center gap-1 rounded-full border border-[var(--line)] bg-[var(--surface)] p-1"
              role="group"
              aria-label="สลับสถานะปุ่มจำลอง"
            >
              {(["default", "loading", "disabled"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={stateMode === mode}
                  data-testid={`showcase-state-${mode}`}
                  onClick={() => {
                    setStateMode(mode);
                    setStatusMessage(`เปลี่ยนสถานะปุ่มเป็น ${mode.toUpperCase()}`);
                  }}
                  className={`min-h-[34px] px-3 rounded-full text-xs font-semibold transition ${
                    stateMode === mode
                      ? "bg-[var(--neon)] text-[var(--bg)]"
                      : "text-[var(--text-2)] hover:text-[var(--text)]"
                  }`}
                >
                  {mode === "default" ? "Default" : mode === "loading" ? "Loading" : "Disabled"}
                </button>
              ))}
            </div>
            <ActionButton variant="ghost" size="sm" href="/order">
              หน้าสั่งซื้อ
            </ActionButton>
            <ActionButton variant="vip" size="sm" href="/card">
              บัตร VIP
            </ActionButton>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-10 space-y-12">
        {/* Hero Header */}
        <section className="text-center space-y-2.5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[var(--neon-soft)] border border-[var(--neon-line)] text-[var(--neon)] text-xs font-bold tracking-wide">
            JAGUAR SPK · DESIGN SYSTEM 2026
          </div>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-[var(--text)]">
            UI Kit
          </h1>
          <p className="text-sm text-[var(--text-2)]">
            Component มาตรฐานสำหรับเว็บและแอป · โทน Dark Streetwear Luxury
          </p>
        </section>

        {/* Live Feedback Bar */}
        <div
          role="status"
          aria-live="polite"
          className="rounded-2xl border border-[var(--neon-line)] bg-[var(--surface)] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs"
        >
          <span className="flex items-center gap-2 text-[var(--text)]">
            <AssetIcon src={JAGUAR_ICON_PATHS.svg.star} type="svg" size={16} glowColor="neon" />
            <span>{statusMessage}</span>
          </span>
          <span className="font-mono text-[11px] text-[var(--gold-2)]">
            100% Semantic Tokens · Min Tap 44×44px
          </span>
        </div>

        {/* 1. Colors */}
        <section className="space-y-4" aria-labelledby="sec-colors">
          <h2 id="sec-colors" className="font-display font-bold text-xl text-[var(--neon)]">
            1. Colors
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {COLOR_SWATCHES.map((swatch) => (
              <div key={swatch.name} className="space-y-1.5">
                <div className={`h-16 rounded-xl ${swatch.swatchClass}`} />
                <div className="text-xs font-bold text-[var(--text)]">{swatch.name}</div>
                <div className="font-mono text-[11px] text-[var(--text-3)]">{swatch.value}</div>
              </div>
            ))}
          </div>
        </section>

        {/* 2. Typography */}
        <section className="space-y-4" aria-labelledby="sec-typography">
          <h2 id="sec-typography" className="font-display font-bold text-xl text-[var(--neon)]">
            2. Typography
          </h2>
          <div className="jg-card space-y-4">
            <div className="space-y-1 border-b border-[var(--line)] pb-3">
              <div className="text-[11px] font-mono text-[var(--text-3)]">
                Display · Kanit ExtraBold
              </div>
              <div className="font-display font-extrabold text-2xl sm:text-3xl tracking-tight text-[var(--text)]">
                MIDNIGHT DELIVERY · {STORE.slogan}
              </div>
            </div>
            <div className="space-y-1 border-b border-[var(--line)] pb-3">
              <div className="text-[11px] font-mono text-[var(--text-3)]">
                Heading · Kanit Bold
              </div>
              <div className="font-display font-bold text-xl text-[var(--text)]">
                ดึกแค่ไหนก็สั่งได้ 24 ชม. ส่งด่วนโซนบุญศิริ 6 – ปากน้ำ
              </div>
            </div>
            <div className="space-y-1 border-b border-[var(--line)] pb-3">
              <div className="text-[11px] font-mono text-[var(--text-3)]">
                Body · Prompt Regular / Medium
              </div>
              <p className="text-sm text-[var(--text-2)] m-0">
                น้ำกระท่อมต้มสดใหม่ทุกวัน คัดเกรดดอกพรีเมียม ส่งฟรีเมื่อครบ 150฿ หรือน้ำท่อม 3 ขวดขึ้นไป
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-[var(--text-3)]">
                Caption · ข้อความอธิบายเสริมและเงื่อนไขโปรโมชัน
              </span>
              <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-[var(--bg)] border border-[var(--line)] text-[var(--gold-2)]">
                JSPK-8801
              </span>
            </div>
          </div>
        </section>

        {/* 3. Buttons */}
        <section className="space-y-4" aria-labelledby="sec-buttons">
          <h2 id="sec-buttons" className="font-display font-bold text-xl text-[var(--neon)]">
            3. Buttons
          </h2>
          <div className="jg-card space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <ActionButton
                variant="primary"
                size="md"
                iconSrc={JAGUAR_ICON_PATHS.svg.cart}
                iconType="svg"
                loading={isLoading}
                disabled={isDisabled}
                onClick={() => setStatusMessage("กดปุ่ม Primary Neon: สั่งซื้อเลย")}
              >
                สั่งซื้อเลย
              </ActionButton>
              <ActionButton
                variant="secondary"
                size="md"
                iconSrc={JAGUAR_ICON_PATHS.svg.qrScan}
                iconType="svg"
                iconGlow="neon"
                loading={isLoading}
                disabled={isDisabled}
                onClick={() => setStatusMessage("กดปุ่ม Secondary: สแกน QR สะสมแต้ม")}
              >
                สแกน QR
              </ActionButton>
              <ActionButton
                variant="vip"
                size="md"
                iconSrc={JAGUAR_ICON_PATHS.svg.star}
                iconType="svg"
                loading={isLoading}
                disabled={isDisabled}
                onClick={() => setStatusMessage("กดปุ่ม VIP Gold: สมาชิก VIP")}
              >
                VIP Member
              </ActionButton>
              <ActionButton
                variant="ghost"
                size="md"
                loading={isLoading}
                disabled={isDisabled}
                onClick={() => setStatusMessage("กดปุ่ม Ghost: ดูรายละเอียด")}
              >
                Ghost Button
              </ActionButton>
              <ActionButton
                variant="danger"
                size="md"
                loading={isLoading}
                disabled={isDisabled}
                onClick={() => setStatusMessage("กดปุ่ม Danger: ยกเลิก")}
              >
                ยกเลิก
              </ActionButton>
              <ActionButton variant="primary" size="md" disabled>
                Disabled
              </ActionButton>
            </div>

            <div className="pt-3 border-t border-[var(--line)] flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[var(--text-2)]">Icon-Only &amp; FAB:</span>
              <div className="flex items-center gap-2">
                <ActionButton
                  variant="icon-only"
                  aria-label="สแกน QR ด่วน"
                  iconSrc={JAGUAR_ICON_PATHS.svg.qrScan}
                  iconType="svg"
                  loading={isLoading}
                  disabled={isDisabled}
                  onClick={() => setStatusMessage("กด Icon-Only: สแกน QR ด่วน")}
                />
                <ActionButton
                  variant="icon-only"
                  aria-label="โทรติดต่อร้าน"
                  iconSrc={JAGUAR_ICON_PATHS.svg.phone}
                  iconType="svg"
                  href={JAGUAR_CONTACT_LINKS.phoneTel}
                  loading={isLoading}
                  disabled={isDisabled}
                />
                <ActionButton
                  variant="fab"
                  fabTone="neon"
                  aria-label="แชท LINE OA"
                  iconSrc={JAGUAR_ICON_PATHS.svg.line}
                  iconType="svg"
                  href={JAGUAR_CONTACT_LINKS.lineUrl}
                  external
                  loading={isLoading}
                  disabled={isDisabled}
                />
                <ActionButton
                  variant="fab"
                  fabTone="gold"
                  aria-label="บัตรสมาชิก VIP"
                  iconSrc={JAGUAR_ICON_PATHS.png.vipBadge}
                  iconType="png"
                  href="/card"
                  loading={isLoading}
                  disabled={isDisabled}
                />
              </div>
            </div>
          </div>
        </section>

        {/* 4. Badges */}
        <section className="space-y-4" aria-labelledby="sec-badges">
          <h2 id="sec-badges" className="font-display font-bold text-xl text-[var(--neon)]">
            4. Badges
          </h2>
          <div className="jg-card flex flex-wrap items-center gap-2.5">
            {UI_KIT_BADGES.map((badge) => (
              <span
                key={badge.label}
                className={`inline-flex items-center px-3 py-1 rounded-full border text-[11px] font-extrabold tracking-wide ${badge.toneClass}`}
              >
                {badge.label}
              </span>
            ))}
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[var(--neon-line)] bg-[var(--neon-soft)] text-[var(--neon)] text-[11px] font-extrabold tracking-wide">
              <span className="w-2 h-2 rounded-full bg-[var(--neon)] animate-pulse" />
              OPEN 24H
            </span>
          </div>
        </section>

        {/* 5. Filter Chips */}
        <section className="space-y-4" aria-labelledby="sec-chips">
          <h2 id="sec-chips" className="font-display font-bold text-xl text-[var(--neon)]">
            5. Filter Chips
          </h2>
          <div className="jg-card">
            <FilterPillBar label="ตัวกรองหมวดหมู่">
              {UI_KIT_CHIPS.map((chip) => (
                <FilterPillButton
                  key={chip.id}
                  active={activeChip === chip.id}
                  tone={chip.tone}
                  onClick={() => {
                    setActiveChip(chip.id);
                    setStatusMessage(`เลือกหมวดหมู่: ${chip.label}`);
                  }}
                >
                  {chip.label}
                </FilterPillButton>
              ))}
            </FilterPillBar>
          </div>
        </section>

        {/* 6. Cards */}
        <section className="space-y-4" aria-labelledby="sec-cards">
          <h2 id="sec-cards" className="font-display font-bold text-xl text-[var(--neon)]">
            6. Cards
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {/* Product Card */}
            <article className="jg-card flex flex-col justify-between gap-3">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--bg)]">
                <img
                  src="/brand/menu/kratom-red.webp"
                  alt="น้ำกระท่อมสูตรแดง 1 ลิตร"
                  className="h-full w-full object-cover"
                />
                <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[var(--neon)] text-[var(--bg)] text-[10px] font-extrabold">
                  BEST SELLER
                </span>
              </div>
              <div className="space-y-1">
                <h3 className="font-display font-bold text-base text-[var(--text)] m-0">
                  สูตรแดงเข้มข้น 1 ลิตร
                </h3>
                <p className="text-xs text-[var(--text-2)] m-0">
                  ต้มสดเข้มข้น สูตรยอดนิยมประจำร้าน
                </p>
              </div>
              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="font-display font-extrabold text-xl text-[var(--gold-2)]">
                  ฿60
                </span>
                <QtyStepper
                  value={productQty}
                  tone="neon"
                  itemLabel="สูตรแดงเข้มข้น 1 ลิตร"
                  disabled={isDisabled}
                  onChange={(next) => {
                    setProductQty(next);
                    setStatusMessage(`อัปเดตจำนวน สูตรแดงเข้มข้น เป็น ${next} ขวด`);
                  }}
                />
              </div>
            </article>

            {/* Info Card */}
            <article className="jg-card flex flex-col justify-between gap-4 border-[var(--gold-line)]">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--gold-soft)] border border-[var(--gold-line)] text-[var(--gold-2)] text-[11px] font-bold">
                  VIP LOYALTY
                </div>
                <h3 className="font-display font-extrabold text-xl text-[var(--text)] m-0">
                  สะสมแต้ม 10 แลก 1
                </h3>
                <p className="text-sm text-[var(--text-2)] leading-relaxed m-0">
                  ซื้อน้ำกระท่อมหรือดอกกัญชาทุกครั้ง รับแสตมป์สะสมอัตโนมัติ ครบ 10 ดวงแลกฟรีทันที 1 รายการ
                  ไม่ต้องพกบัตรกระดาษ
                </p>
              </div>
              <div className="space-y-2 pt-2 border-t border-[var(--line)]">
                <div className="flex items-center justify-between text-xs text-[var(--text-2)]">
                  <span>คืนขวดเปล่าสะอาด 10 ใบ</span>
                  <strong className="text-[var(--neon)]">รับฟรี 1 ขวด</strong>
                </div>
                <ActionButton variant="vip" size="md" fullWidth href="/card">
                  เปิดบัตรสะสมแต้ม VIP
                </ActionButton>
              </div>
            </article>
          </div>
        </section>

        {/* 7. Progress Bar */}
        <section className="space-y-4" aria-labelledby="sec-progress">
          <h2 id="sec-progress" className="font-display font-bold text-xl text-[var(--neon)]">
            7. Progress Bar
          </h2>
          <div className="jg-card space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <strong className="text-[var(--text)]">
                {isFreeDelivery
                  ? "ปลดล็อกส่งฟรีแล้ว! (โซนบุญศิริ 6 – ปากน้ำ)"
                  : "อีกนิดเดียวจะได้ส่งฟรี (ครบ 150฿ หรือ 3 ขวด)"}
              </strong>
              <span className="font-mono font-bold text-[var(--neon)]">
                {demoBaht} / {deliveryGoalBaht}฿ · {demoBottles} / {deliveryGoalBottles} ขวด
              </span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-[var(--bg)] border border-[var(--line)]">
              <div
                className="h-full rounded-full bg-[var(--neon)] transition-all duration-300"
                style={{ width: `${deliveryPct}%` }}
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <ActionButton
                variant="secondary"
                size="sm"
                onClick={() => setDemoBottles((v) => Math.min(5, v + 1))}
              >
                + เพิ่ม 1 ขวด
              </ActionButton>
              <ActionButton
                variant="ghost"
                size="sm"
                onClick={() => setDemoBottles(1)}
              >
                รีเซ็ตตัวอย่าง
              </ActionButton>
            </div>
            <StickyCartBar
              itemCount={demoBottles + productQty}
              totalBaht={demoBaht + productQty * 60}
              goalItems={3}
              unitLabel="รายการ"
              goalTitle="ส่งฟรีเมื่อครบ 3 ขวด หรือ ฿150"
              goalReachedText="ปลดล็อกส่งฟรีแล้ว ✓"
              loading={isLoading}
              disabled={isDisabled}
              onCheckout={() =>
                setStatusMessage(
                  `จำลองสั่งซื้อ ${demoBottles + productQty} รายการ · ฿${(demoBaht + productQty * 60).toLocaleString("th-TH")}`,
                )
              }
            />
          </div>
        </section>

        {/* 8. Stamp Collection */}
        <section className="space-y-4" aria-labelledby="sec-stamps">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="sec-stamps" className="font-display font-bold text-xl text-[var(--neon)]">
              8. Stamp Collection
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setStampTrack("kratom")}
                className={`min-h-[34px] px-3 rounded-full border text-xs font-bold ${
                  stampTrack === "kratom"
                    ? "border-[var(--gold-line)] bg-[var(--gold-soft)] text-[var(--gold-2)]"
                    : "border-[var(--line)] bg-[var(--surface)] text-[var(--text-2)]"
                }`}
              >
                01 กระท่อม
              </button>
              <button
                type="button"
                onClick={() => setStampTrack("cannabis")}
                className={`min-h-[34px] px-3 rounded-full border text-xs font-bold ${
                  stampTrack === "cannabis"
                    ? "border-[var(--neon-line)] bg-[var(--neon-soft)] text-[var(--neon)]"
                    : "border-[var(--line)] bg-[var(--surface)] text-[var(--text-2)]"
                }`}
              >
                02 กัญชา
              </button>
            </div>
          </div>

          <div
            className={`wallet-pass jg-card space-y-4 ${
              stampTrack === "cannabis" ? "t-cannabis" : "t-kratom"
            }`}
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[var(--text)]">
                บัตรสะสมแต้ม {stampTrack === "kratom" ? "01 กระท่อม" : "02 กัญชา"}
              </span>
              <span className="font-mono font-bold text-[var(--gold-2)]">
                {stampCount} / 10 แต้ม
              </span>
            </div>

            <div className="wallet-pass__slots-grid">
              {Array.from({ length: 10 }, (_, idx) => {
                const slotNum = idx + 1;
                const isDone = slotNum <= stampCount;
                const isNext = slotNum === stampCount + 1;
                const isFree = slotNum === 10;
                const stampSrc = stampSrcFor(stampTrack, slotNum, isDone);
                return (
                  <div
                    key={slotNum}
                    className={`slot is-3d ${isDone ? "done" : ""} ${isNext ? "next" : ""}`}
                    data-free={isFree ? "true" : undefined}
                  >
                    <img src={stampSrc} alt={isFree ? "FREE แถมฟรี 1" : `ช่องที่ ${slotNum}`} />
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <ActionButton
                variant={stampTrack === "cannabis" ? "primary" : "vip"}
                size="sm"
                onClick={() => setStampCount((c) => (c >= 10 ? 0 : c + 1))}
              >
                {stampCount >= 10 ? "รีเซ็ตแสตมป์" : "+1 แต้มตัวอย่าง"}
              </ActionButton>
              <span className="text-xs text-[var(--text-3)]">
                ช่องที่ 10 แสดงป้าย FREE พร้อมเอฟเฟกต์เรืองแสงเมื่อสะสมครบ
              </span>
            </div>
          </div>
        </section>

        {/* 8b. Cards & UI Kit 2026 */}
        <section className="space-y-4" aria-labelledby="sec-cards-kit" data-testid="cards-kit-2026">
          <h2 id="sec-cards-kit" className="font-display font-bold text-xl text-[var(--neon)]">
            8b. Cards &amp; UI Kit 2026
          </h2>
          <div className="jg-card space-y-5">
            <div className="grid gap-3 sm:grid-cols-2">
              {KIT_CARD_SKINS.map((skin) => (
                <figure key={skin.src} className="space-y-1.5">
                  <img
                    src={skin.src}
                    alt={`สกินบัตรสมาชิก ${skin.label}`}
                    width={1024}
                    height={600}
                    loading="lazy"
                    className="w-full h-auto rounded-2xl"
                  />
                  <figcaption className="text-xs text-[var(--text-3)]">{skin.label}</figcaption>
                </figure>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {KIT_COINS.map((coin) => (
                <img
                  key={coin}
                  src={`${CARDS_KIT_2026}/coins/${coin}.png`}
                  alt={coin}
                  width={72}
                  height={72}
                  loading="lazy"
                />
              ))}
            </div>
            <div className="grid gap-3 grid-cols-1 sm:grid-cols-2">
              {KIT_ACTIONS.map((a) => (
                <img
                  key={a.file}
                  src={`${CARDS_KIT_2026}/actions/${a.file}.png`}
                  alt={a.alt}
                  width={420}
                  height={108}
                  loading="lazy"
                  className="w-full max-w-[420px] h-auto"
                />
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {KIT_BADGES.map((b) => (
                <img
                  key={b.file}
                  src={`${CARDS_KIT_2026}/badges_nav/${b.file}.png`}
                  alt={b.alt}
                  loading="lazy"
                  className="h-auto max-w-full"
                  style={{ maxHeight: b.file === "bottom-nav-5tabs" ? 96 : 52 }}
                />
              ))}
            </div>
          </div>
        </section>

        {/* 8c. Flagship UI 2026 */}
        <section className="space-y-4" aria-labelledby="sec-flagship" data-testid="flagship-ui-2026">
          <h2 id="sec-flagship" className="font-display font-bold text-xl text-[var(--neon)]">
            8c. Flagship UI 2026
          </h2>
          <div className="jg-card space-y-5">
            {FLAGSHIP_GROUPS.map((group) => (
              <div key={group.title} className="space-y-2">
                <h3 className="text-xs font-bold text-[var(--text-3)]">{group.title}</h3>
                <div className="flex flex-wrap items-center gap-3">
                  {group.files.map((file) => (
                    <img
                      key={file}
                      src={`${FLAGSHIP_2026}/${file}.png`}
                      alt={file.split("/")[1]}
                      loading="lazy"
                      className="w-auto max-w-full"
                      style={{ height: group.h }}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 9. Inputs */}
        <section className="space-y-4" aria-labelledby="sec-inputs">
          <h2 id="sec-inputs" className="font-display font-bold text-xl text-[var(--neon)]">
            9. Inputs
          </h2>
          <div className="jg-card space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="uikit-search" className="text-xs font-semibold text-[var(--text-2)]">
                ช่องค้นหาสินค้า
              </label>
              <div className="relative">
                <input
                  id="uikit-search"
                  type="search"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  placeholder="ค้นหาน้ำท่อม, ดอกกัญชา, โปรเด็ด..."
                  className="w-full min-h-[46px] rounded-xl border border-[var(--line)] bg-[var(--bg)] pl-10 pr-4 text-sm text-[var(--text)] placeholder:text-[var(--text-3)] focus:border-[var(--neon)] focus:outline-none"
                />
                <svg
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-3)]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="uikit-phone" className="text-xs font-semibold text-[var(--text-2)]">
                เบอร์โทรศัพท์สมาชิก VIP
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  id="uikit-phone"
                  type="tel"
                  inputMode="numeric"
                  value={phoneValue}
                  onChange={(e) => setPhoneValue(e.target.value)}
                  placeholder="08X-XXX-XXXX"
                  className="flex-1 min-h-[46px] rounded-xl border border-[var(--line)] bg-[var(--bg)] px-4 font-mono text-sm text-[var(--text)] placeholder:text-[var(--text-3)] focus:border-[var(--neon)] focus:outline-none"
                />
                <ActionButton
                  variant="primary"
                  size="md"
                  loading={isLoading}
                  disabled={isDisabled}
                  onClick={() =>
                    setStatusMessage(
                      phoneValue.trim()
                        ? `ตรวจสอบเบอร์สมาชิก ${phoneValue.trim()} (โหมดตัวอย่าง)`
                        : "กรุณากรอกเบอร์โทรศัพท์ตัวอย่างก่อนกดยืนยัน",
                    )
                  }
                >
                  ยืนยัน
                </ActionButton>
              </div>
            </div>
          </div>
        </section>

        {/* 10. Bottom Navigation + AssetIcon & SVG Pack 2026 */}
        <section className="space-y-4" aria-labelledby="sec-bottom-nav">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="sec-bottom-nav" className="font-display font-bold text-xl text-[var(--neon)]">
              10. Bottom Navigation &amp; Icon System
            </h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-pressed={navIconMode === "svg"}
                onClick={() => setNavIconMode("svg")}
                className={`min-h-[34px] px-3 rounded-full border text-xs font-semibold ${
                  navIconMode === "svg"
                    ? "border-[var(--neon-line)] bg-[var(--neon-soft)] text-[var(--neon)]"
                    : "border-[var(--line)] bg-[var(--surface)] text-[var(--text-2)]"
                }`}
              >
                SVG
              </button>
              <button
                type="button"
                aria-pressed={navIconMode === "png"}
                onClick={() => setNavIconMode("png")}
                className={`min-h-[34px] px-3 rounded-full border text-xs font-semibold ${
                  navIconMode === "png"
                    ? "border-[var(--gold-line)] bg-[var(--gold-soft)] text-[var(--gold-2)]"
                    : "border-[var(--line)] bg-[var(--surface)] text-[var(--text-2)]"
                }`}
              >
                PNG
              </button>
              <button
                type="button"
                aria-pressed={dockPinned}
                onClick={() => setDockPinned((v) => !v)}
                className="min-h-[34px] px-3 rounded-full border border-[var(--line)] bg-[var(--surface)] text-xs font-semibold text-[var(--text)]"
              >
                {dockPinned ? "ซ่อนขอบล่าง" : "ติดขอบล่าง"}
              </button>
            </div>
          </div>

          <div className="jg-card space-y-5">
            <BottomNavMenu
              items={JAGUAR_BOTTOM_NAV_ITEMS}
              activeId={activeNavId}
              iconMode={navIconMode}
              cartCount={demoBottles + productQty}
              pointsBadge={stampCount}
              interactiveMode
              onSelect={(item) => {
                setActiveNavId(item.id);
                setStatusMessage(`เลือกแท็บ BottomNav: ${item.label} (${item.routeAlias})`);
              }}
            />

            {/* AssetIcon Controls */}
            <div className="pt-4 border-t border-[var(--line)] flex flex-wrap items-center justify-between gap-2">
              <strong className="text-xs text-[var(--text-2)]">
                AssetIcon Gallery &amp; SVG Pack 2026 ({JAGUAR_SVG_PACK_2026.length} ไฟล์)
              </strong>
              <div className="flex flex-wrap items-center gap-1.5">
                {(["neon", "gold", "none"] as const).map((glow) => (
                  <button
                    key={glow}
                    type="button"
                    aria-pressed={galleryGlow === glow}
                    onClick={() => setGalleryGlow(glow)}
                    className={`min-h-[32px] px-2.5 rounded-full border text-[11px] font-semibold ${
                      galleryGlow === glow
                        ? "border-[var(--gold-line)] bg-[var(--gold-soft)] text-[var(--gold-2)]"
                        : "border-[var(--line)] bg-[var(--bg)] text-[var(--text-2)]"
                    }`}
                  >
                    Glow: {glow}
                  </button>
                ))}
                <button
                  type="button"
                  aria-pressed={simulateBrokenPng}
                  data-testid="toggle-broken-png"
                  onClick={() => setSimulateBrokenPng((v) => !v)}
                  className="min-h-[32px] px-2.5 rounded-full border border-[var(--line)] bg-[var(--bg)] text-[11px] font-semibold text-[var(--text-2)] hover:text-[var(--text)]"
                >
                  {simulateBrokenPng ? "คืนค่ารูปปกติ" : "ทดสอบ PNG Fallback"}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5">
              {JAGUAR_ASSET_GALLERY.map((entry) => {
                const testSrc =
                  simulateBrokenPng && entry.type === "png"
                    ? "/assets/icons/png/missing-demo-file.png"
                    : entry.src;
                return (
                  <div
                    key={entry.id}
                    className={`rounded-xl border border-[var(--line)] bg-[var(--bg)] p-2.5 flex flex-col items-center justify-center gap-1.5 text-center ${
                      entry.defaultGlow === "gold" ? "text-[var(--gold-2)]" : "text-[var(--neon)]"
                    }`}
                  >
                    <AssetIcon
                      src={testSrc}
                      type={entry.type}
                      size={entry.type === "png" ? 30 : 22}
                      glowColor={galleryGlow}
                      alt={entry.alt}
                    />
                    <span className="text-[10px] font-medium text-[var(--text-2)] leading-tight">
                      {entry.label}
                    </span>
                  </div>
                );
              })}
            </div>

            <div
              data-testid="svg-pack-2026"
              className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2.5 pt-2 border-t border-[var(--line)]"
            >
              {JAGUAR_SVG_PACK_2026.map((entry) => (
                <div
                  key={entry.id}
                  className={`rounded-xl border border-[var(--line)] bg-[var(--bg)] p-2.5 flex flex-col items-center justify-center gap-1.5 text-center ${
                    entry.defaultGlow === "gold" ? "text-[var(--gold-2)]" : "text-[var(--neon)]"
                  }`}
                >
                  <AssetIcon
                    src={entry.src}
                    type={entry.type}
                    size={entry.type === "png" ? 30 : 20}
                    glowColor={entry.type === "svg" ? galleryGlow : "none"}
                    alt={entry.alt}
                  />
                  <span className="text-[10px] font-medium text-[var(--text-2)] leading-tight">
                    {entry.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="pt-6 border-t border-[var(--line)] text-center space-y-1">
          <p className="text-xs font-semibold text-[var(--text-2)] m-0">
            JAGUAR SPK Design System 2026 · 97/56 ซอยบุญศิริ 6 สมุทรปราการ
          </p>
          <p className="text-[11px] text-[var(--text-3)] m-0">
            {STORE.hours} · LINE {STORE.lineHandle} · โทร {STORE.phoneDisplay}
          </p>
        </footer>
      </main>

      {dockPinned && (
        <BottomNavMenu
          items={JAGUAR_BOTTOM_NAV_ITEMS}
          activeId={activeNavId}
          iconMode={navIconMode}
          cartCount={demoBottles + productQty}
          pointsBadge={stampCount}
          docked
          interactiveMode
          onSelect={(item) => {
            setActiveNavId(item.id);
            setStatusMessage(`แตะเมนูขอบล่าง: ${item.label} (${item.routeAlias})`);
          }}
        />
      )}
    </div>
  );
}
