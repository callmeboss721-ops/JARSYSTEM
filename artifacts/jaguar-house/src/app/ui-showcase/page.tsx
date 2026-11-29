"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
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
  JAGUAR_SVG_PACK_2026,
  JAGUAR_BOTTOM_NAV_ITEMS,
  JAGUAR_CONTACT_LINKS,
  JAGUAR_FILTER_CATEGORIES,
  JAGUAR_ICON_PATHS,
  JAGUAR_SHOWCASE_PRODUCTS,
  type JaguarAssetType,
  type JaguarBottomNavItem,
  type JaguarGlowColor,
} from "@/config/jaguarButtons";

type DemoStateMode = "default" | "loading" | "disabled";

export default function UiShowcasePage() {
  const [stateMode, setStateMode] = useState<DemoStateMode>("default");
  const [navIconMode, setNavIconMode] = useState<JaguarAssetType>("svg");
  const [galleryGlow, setGalleryGlow] = useState<JaguarGlowColor>("neon");
  const [simulateBrokenPng, setSimulateBrokenPng] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [activeNavId, setActiveNavId] = useState<JaguarBottomNavItem["id"]>("order");
  const [dockPinned, setDockPinned] = useState(true);
  const [statusMessage, setStatusMessage] = useState(
    "พร้อมทดสอบปุ่มทุก Variant, ขนาด sm/md/lg, ไอคอน SVG/PNG และการจำลองตะกร้า",
  );
  const [quantities, setQuantities] = useState<Record<string, number>>({
    "kratom-red": 1,
    "kratom-silver": 0,
    "kratom-gold": 1,
    "super-boof-3g": 0,
  });

  const isLoading = stateMode === "loading";
  const isDisabled = stateMode === "disabled";

  const filteredProducts = useMemo(
    () =>
      activeCategory === "all"
        ? JAGUAR_SHOWCASE_PRODUCTS
        : JAGUAR_SHOWCASE_PRODUCTS.filter((item) => item.category === activeCategory),
    [activeCategory],
  );

  const { totalCount, totalBaht } = useMemo(() => {
    let count = 0;
    let baht = 0;
    for (const product of JAGUAR_SHOWCASE_PRODUCTS) {
      const qty = quantities[product.id] ?? 0;
      count += qty;
      baht += qty * product.priceBaht;
    }
    return { totalCount: count, totalBaht: baht };
  }, [quantities]);

  const setProductQty = (id: string, nextQty: number, name: string) => {
    setQuantities((prev) => ({ ...prev, [id]: nextQty }));
    setStatusMessage(`อัปเดตจำนวน "${name}" เป็น ${nextQty}`);
  };

  return (
    <div className="jg-showcase" data-testid="ui-showcase-page">
      {/* Sticky Showcase Header & Global State Controls */}
      <header className="v3-topbar">
        <div className="mx-auto max-w-6xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/" className="v3-brand-lockup" aria-label="กลับหน้าแรก JAGUAR SPK">
              <AssetIcon
                src={JAGUAR_ICON_PATHS.png.mascotJaguar}
                type="png"
                size={40}
                glowColor="neon"
                alt="JAGUAR SPK Mascot"
              />
              <span className="v3-brand-lockup__copy">
                <strong>JAGUAR SPK · UI KIT</strong>
                <small>SVG + PNG Button &amp; Menu System · UI Sandbox</small>
              </span>
            </Link>
          </div>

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
                    setStatusMessage(`เปลี่ยนสถานะปุ่มตัวอย่างเป็น ${mode.toUpperCase()}`);
                  }}
                  className={`min-h-[38px] px-3 rounded-full text-xs font-semibold transition ${
                    stateMode === mode
                      ? "bg-[var(--neon)] text-[var(--bg)]"
                      : "text-[var(--text-2)] hover:text-[var(--text)]"
                  }`}
                >
                  {mode === "default" ? "Default" : mode === "loading" ? "Loading" : "Disabled"}
                </button>
              ))}
            </div>
            <ActionButton variant="ghost" size="sm" href="/menu">
              เปิดหน้าเมนูจริง
            </ActionButton>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-6 space-y-8">
        {/* Live Feedback Banner */}
        <div
          role="status"
          aria-live="polite"
          className="rounded-2xl border border-[var(--neon-line)] bg-[var(--surface)] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm"
        >
          <span className="flex items-center gap-2 text-[var(--text)]">
            <AssetIcon src={JAGUAR_ICON_PATHS.svg.star} type="svg" size={16} glowColor="neon" />
            <span>{statusMessage}</span>
          </span>
          <span className="font-mono text-xs text-[var(--gold-2)]">
            Min Tap 44×44px · Active Scale 0.97 · Sandbox Mode
          </span>
        </div>

        {/* 1. ActionButton Variants & Sizes (sm / md / lg) */}
        <section className="space-y-4" aria-labelledby="sec-action-buttons">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <p className="v3-layer-kicker">01 · ACTION BUTTON VARIANTS &amp; SIZES</p>
              <h1 id="sec-action-buttons" className="font-display text-2xl font-bold mt-1">
                ปุ่มแอคชั่นอเนกประสงค์ (ActionButton)
              </h1>
            </div>
            <span className="text-xs text-[var(--text-2)]">
              รองรับ primary · vip · secondary · ghost · danger · icon-only · fab
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {/* Primary Neon -> Emerald */}
            <article className="jg-card space-y-4">
              <div className="flex items-center justify-between">
                <strong className="text-sm text-[var(--neon)]">Primary Neon Gradient</strong>
                <span className="text-xs text-[var(--text-3)]">สั่งซื้อ / ยืนยัน</span>
              </div>
              <div className="space-y-3">
                <ActionButton
                  variant="primary"
                  size="lg"
                  fullWidth
                  subLabel="ORDER NOW · LG"
                  iconSrc={JAGUAR_ICON_PATHS.svg.cart}
                  iconType="svg"
                  loading={isLoading}
                  disabled={isDisabled}
                  onClick={() => setStatusMessage("กดปุ่ม Primary (LG): สั่งซื้อเลย")}
                >
                  สั่งซื้อเลย
                </ActionButton>
                <div className="flex flex-wrap gap-2">
                  <ActionButton
                    variant="primary"
                    size="md"
                    className="flex-1"
                    iconSrc={JAGUAR_ICON_PATHS.png.bottle1L}
                    iconType="png"
                    loading={isLoading}
                    disabled={isDisabled}
                    onClick={() => setStatusMessage("กดปุ่ม Primary + PNG (MD): หยิบใส่ตะกร้า")}
                  >
                    หยิบใส่ตะกร้า
                  </ActionButton>
                  <ActionButton
                    variant="primary"
                    size="sm"
                    loading={isLoading}
                    disabled={isDisabled}
                    onClick={() => setStatusMessage("กดปุ่ม Primary (SM): ยืนยัน")}
                  >
                    ยืนยัน (SM)
                  </ActionButton>
                </div>
              </div>
            </article>

            {/* VIP Gold Metallic */}
            <article className="jg-card space-y-4">
              <div className="flex items-center justify-between">
                <strong className="text-sm text-[var(--gold-2)]">VIP Gold Luxury</strong>
                <span className="text-xs text-[var(--text-3)]">/card · แต้มสะสม</span>
              </div>
              <div className="space-y-3">
                <ActionButton
                  variant="vip"
                  size="lg"
                  fullWidth
                  subLabel="VIP MEMBER · LG"
                  iconSrc={JAGUAR_ICON_PATHS.png.vipBadge}
                  iconType="png"
                  iconGlow="gold"
                  loading={isLoading}
                  disabled={isDisabled}
                  onClick={() => setStatusMessage("กดปุ่ม VIP Gold (LG): บัตรสมาชิก VIP")}
                >
                  บัตรสมาชิก VIP
                </ActionButton>
                <div className="flex flex-wrap gap-2">
                  <ActionButton
                    variant="vip"
                    size="md"
                    className="flex-1"
                    iconSrc={JAGUAR_ICON_PATHS.svg.star}
                    iconType="svg"
                    loading={isLoading}
                    disabled={isDisabled}
                    onClick={() => setStatusMessage("กดปุ่ม VIP Gold (MD): แลกฟรี 10 แต้ม")}
                  >
                    แลกฟรี 10 แต้ม
                  </ActionButton>
                  <ActionButton
                    variant="vip"
                    size="sm"
                    iconSrc={JAGUAR_ICON_PATHS.svg.download}
                    iconType="svg"
                    loading={isLoading}
                    disabled={isDisabled}
                    onClick={() => setStatusMessage("กดปุ่ม VIP Gold (SM): ดาวน์โหลดบัตร .PNG")}
                  >
                    บัตร .PNG
                  </ActionButton>
                </div>
              </div>
            </article>

            {/* Secondary, Ghost, Danger, Icon-Only & FAB */}
            <article className="jg-card space-y-3">
              <div className="flex items-center justify-between">
                <strong className="text-sm text-[var(--text)]">Secondary · Ghost · Danger · FAB</strong>
                <span className="text-xs text-[var(--text-3)]">ปุ่มรอง &amp; Staff</span>
              </div>
              <ActionButton
                variant="secondary"
                size="md"
                fullWidth
                iconSrc={JAGUAR_ICON_PATHS.svg.qrScan}
                iconType="svg"
                iconGlow="neon"
                loading={isLoading}
                disabled={isDisabled}
                onClick={() => setStatusMessage("กดปุ่ม Secondary: สแกน QR สะสมแต้ม")}
              >
                สแกน QR สะสมแต้ม
              </ActionButton>
              <ActionButton
                variant="ghost"
                size="md"
                fullWidth
                iconSrc={JAGUAR_ICON_PATHS.svg.bottleReturn}
                iconType="svg"
                loading={isLoading}
                disabled={isDisabled}
                onClick={() => setStatusMessage("กดปุ่ม Ghost: คืนขวดเปล่า 10 ใบ")}
              >
                คืนขวดเปล่า 10 ใบ
              </ActionButton>
              <div className="grid grid-cols-2 gap-2">
                <ActionButton
                  variant="danger"
                  size="sm"
                  loading={isLoading}
                  disabled={isDisabled}
                  onClick={() => setStatusMessage("กดปุ่ม Danger: ยกเลิกรายการ")}
                >
                  ยกเลิก
                </ActionButton>
                <ActionButton
                  variant="danger"
                  size="sm"
                  iconSrc={JAGUAR_ICON_PATHS.svg.shieldDanger}
                  iconType="svg"
                  loading={isLoading}
                  disabled={isDisabled}
                  onClick={() => setStatusMessage("กดปุ่ม Danger: โหมด ENABLE WRITE (/admin?desk=staff)")}
                >
                  ENABLE WRITE
                </ActionButton>
              </div>
              <div className="pt-1 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line)]">
                <span className="text-xs text-[var(--text-2)]">Icon-Only &amp; FAB:</span>
                <div className="flex items-center gap-2">
                  <ActionButton
                    variant="icon-only"
                    aria-label="สแกน QR ด่วน"
                    iconSrc={JAGUAR_ICON_PATHS.svg.qrScan}
                    iconType="svg"
                    loading={isLoading}
                    disabled={isDisabled}
                    onClick={() => setStatusMessage("กดปุ่ม Icon-Only: สแกน QR ด่วน")}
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
                    aria-label="เปิดบัตรสมาชิก VIP"
                    iconSrc={JAGUAR_ICON_PATHS.png.vipBadge}
                    iconType="png"
                    href="/card"
                    loading={isLoading}
                    disabled={isDisabled}
                  />
                </div>
              </div>
            </article>
          </div>
        </section>

        {/* 2. AssetIcon Engine: SVG (currentColor) vs PNG (3D/Mascot + Fallback) */}
        <section className="jg-card space-y-4" aria-labelledby="sec-asset-icons">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="v3-layer-kicker">02 · SVG &amp; PNG ASSET SYSTEM</p>
              <h2 id="sec-asset-icons" className="font-display text-xl font-bold mt-1">
                Component กลาง <code className="font-mono text-base text-[var(--neon)]">AssetIcon</code>
              </h2>
              <p className="text-xs text-[var(--text-2)] mt-1">
                แยกหน้าที่ชัดเจน: <code>/assets/icons/svg/</code> เปลี่ยนสีตาม <code>currentColor</code> อัตโนมัติ · <code>/assets/icons/png/</code> สำหรับมาสคอตและขวด 3D พร้อม Fallback
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(["neon", "gold", "none"] as const).map((glow) => (
                <button
                  key={glow}
                  type="button"
                  aria-pressed={galleryGlow === glow}
                  onClick={() => setGalleryGlow(glow)}
                  className={`min-h-[40px] px-3 rounded-full border text-xs font-semibold ${
                    galleryGlow === glow
                      ? "border-[var(--gold-line)] bg-[var(--gold-soft)] text-[var(--gold-2)]"
                      : "border-[var(--line)] bg-[var(--surface-2)] text-[var(--text-2)]"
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
                className="min-h-[40px] px-3 rounded-full border border-[var(--line)] bg-[var(--surface-2)] text-xs font-semibold text-[var(--text-2)] hover:text-[var(--text)]"
              >
                {simulateBrokenPng ? "คืนค่ารูปปกติ" : "ทดสอบ PNG Fallback"}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {JAGUAR_ASSET_GALLERY.map((entry) => {
              const testSrc =
                simulateBrokenPng && entry.type === "png"
                  ? "/assets/icons/png/missing-demo-file.png"
                  : entry.src;
              return (
                <div
                  key={entry.id}
                  className={`rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-3 flex flex-col items-center justify-center gap-2 text-center ${
                    entry.defaultGlow === "gold" ? "text-[var(--gold-2)]" : "text-[var(--neon)]"
                  }`}
                >
                  <div className="h-12 w-12 rounded-xl border border-[var(--line)] bg-[var(--surface)] grid place-items-center">
                    <AssetIcon
                      src={testSrc}
                      type={entry.type}
                      size={entry.type === "png" ? 36 : 26}
                      glowColor={galleryGlow}
                      alt={entry.alt}
                    />
                  </div>
                  <span className="text-xs font-semibold text-[var(--text)] leading-tight">
                    {entry.label}
                  </span>
                  <span className="font-mono text-[10px] uppercase text-[var(--text-3)]">
                    {entry.type}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* 2b. Imported jaguar_spk_svg_pack_2026 */}
        <section className="jg-card space-y-4" aria-labelledby="sec-svg-pack-2026" data-testid="svg-pack-2026">
          <div>
            <p className="v3-layer-kicker">02B · SVG PACK 2026</p>
            <h2 id="sec-svg-pack-2026" className="font-display text-xl font-bold mt-1">
              ชุดไอคอน jaguar_spk_svg_pack_2026 ({JAGUAR_SVG_PACK_2026.length} ไฟล์)
            </h2>
            <p className="text-xs text-[var(--text-2)] mt-1">
              ไอคอนเส้นใช้ <code>currentColor</code> เปลี่ยนสีตามสถานะ · กราฟิกหลายสี (แสตมป์ / ฟอยล์ / โลโก้) แสดงสีจริงจากไฟล์ ·
              ที่อยู่ไฟล์ <code>/assets/icons/svg/pack-2026/</code>
            </p>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-8 gap-3">
            {JAGUAR_SVG_PACK_2026.map((entry) => (
              <div
                key={entry.id}
                className={`rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-3 flex flex-col items-center justify-center gap-2 text-center ${
                  entry.defaultGlow === "gold" ? "text-[var(--gold-2)]" : "text-[var(--neon)]"
                }`}
              >
                <div className="h-12 w-12 rounded-xl border border-[var(--line)] bg-[var(--surface)] grid place-items-center">
                  <AssetIcon
                    src={entry.src}
                    type={entry.type}
                    size={entry.type === "png" ? 38 : 24}
                    glowColor={entry.type === "svg" ? galleryGlow : "none"}
                    alt={entry.alt}
                  />
                </div>
                <span className="text-xs font-semibold text-[var(--text)] leading-tight">{entry.label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* 3. FilterPillButton + QtyStepper + StickyCartBar Live Sandbox */}
        <section id="track-sandbox" className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]" aria-labelledby="sec-interactive-menu">
          <div className="jg-card space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <p className="v3-layer-kicker">03 · FILTER PILLS &amp; ONE-CLICK QTY STEPPER</p>
                <h2 id="sec-interactive-menu" className="font-display text-xl font-bold mt-1">
                  ทดลองกรองหมวดหมู่และกดเพิ่ม-ลดจำนวนจริง
                </h2>
              </div>
              <span className="text-xs text-[var(--neon)]">เชื่อมกับ StickyCartBar &amp; BottomNav สด</span>
            </div>

            <FilterPillBar label="หมวดหมู่สินค้าตัวอย่าง">
              {JAGUAR_FILTER_CATEGORIES.map((cat) => (
                <FilterPillButton
                  key={cat.id}
                  active={activeCategory === cat.id}
                  tone={cat.id === "vip" ? "gold" : "neon"}
                  iconSrc={cat.iconSrc}
                  iconType={cat.iconType}
                  onClick={() => {
                    setActiveCategory(cat.id);
                    setStatusMessage(`กรองหมวดหมู่: ${cat.label}`);
                  }}
                >
                  {cat.label}
                </FilterPillButton>
              ))}
            </FilterPillBar>

            <ul className="space-y-2.5 list-none p-0 m-0">
              {filteredProducts.map((product) => {
                const qty = quantities[product.id] ?? 0;
                return (
                  <li
                    key={product.id}
                    className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-12 w-12 rounded-xl border border-[var(--line)] bg-[var(--surface)] grid place-items-center shrink-0">
                        <AssetIcon
                          src={product.iconSrc}
                          type={product.iconType}
                          size={34}
                          glowColor={product.category === "vip" ? "gold" : "neon"}
                          alt={product.name}
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <strong className="text-sm text-[var(--text)]">{product.name}</strong>
                          {product.badgeText && (
                            <span className="v3-menu__badge" data-tone={product.category === "vip" ? "gold" : "neon"}>
                              {product.badgeText}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[var(--text-2)] mt-0.5">{product.subtitle}</p>
                      </div>
                    </div>

                    <QtyStepper
                      value={qty}
                      tone={product.category === "vip" ? "gold" : "neon"}
                      itemLabel={product.name}
                      disabled={isDisabled}
                      onChange={(next) => setProductQty(product.id, next, product.name)}
                    />
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Right Column: StickyCartBar + BottomNavMenu Interactive Preview */}
          <div className="space-y-5">
            <div className="jg-card space-y-3">
              <p className="v3-layer-kicker">04 · STICKY CART BAR</p>
              <h2 className="font-display text-xl font-bold">แถบสรุปตะกร้าพร้อมหลอดความคืบหน้า</h2>
              <StickyCartBar
                itemCount={totalCount}
                totalBaht={totalBaht}
                goalItems={3}
                unitLabel="รายการ"
                goalTitle="เป้าหมายจำลองครบ 3 รายการ (UI Sandbox)"
                goalReachedText="ครบ 3 รายการแล้ว ✓"
                loading={isLoading}
                disabled={isDisabled}
                onCheckout={() =>
                  setStatusMessage(
                    `จำลองกดสั่งซื้อ ${totalCount} รายการ · ยอดรวม ฿${totalBaht.toLocaleString("th-TH")}`,
                  )
                }
              />
            </div>

            <div className="jg-card space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="v3-layer-kicker">05 · BOTTOM NAV MENU (4 PRIMARY ITEMS)</p>
                  <h2 className="font-display text-xl font-bold mt-1">แถบเมนูหลักติดขอบล่างมือถือ</h2>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-pressed={navIconMode === "svg"}
                    onClick={() => setNavIconMode("svg")}
                    className={`min-h-[38px] px-3 rounded-full border text-xs font-semibold ${
                      navIconMode === "svg"
                        ? "border-[var(--neon-line)] bg-[var(--neon-soft)] text-[var(--neon)]"
                        : "border-[var(--line)] bg-[var(--surface-2)] text-[var(--text-2)]"
                    }`}
                  >
                    โหมด SVG
                  </button>
                  <button
                    type="button"
                    aria-pressed={navIconMode === "png"}
                    onClick={() => setNavIconMode("png")}
                    className={`min-h-[38px] px-3 rounded-full border text-xs font-semibold ${
                      navIconMode === "png"
                        ? "border-[var(--gold-line)] bg-[var(--gold-soft)] text-[var(--gold-2)]"
                        : "border-[var(--line)] bg-[var(--surface-2)] text-[var(--text-2)]"
                    }`}
                  >
                    โหมด PNG
                  </button>
                </div>
              </div>

              <BottomNavMenu
                items={JAGUAR_BOTTOM_NAV_ITEMS}
                activeId={activeNavId}
                iconMode={navIconMode}
                cartCount={totalCount}
                pointsBadge={8}
                interactiveMode
                onSelect={(item) => {
                  setActiveNavId(item.id);
                  setStatusMessage(`สลับแท็บ BottomNavMenu: ${item.label} (${item.routeAlias})`);
                }}
              />

              <div className="flex items-center justify-between gap-2 pt-1 text-xs text-[var(--text-2)]">
                <span>แสดงแถบติดขอบล่างจริงบนหน้าจอนี้:</span>
                <button
                  type="button"
                  aria-pressed={dockPinned}
                  onClick={() => setDockPinned((v) => !v)}
                  className="min-h-[38px] px-3 rounded-full border border-[var(--line)] bg-[var(--surface-2)] font-semibold text-[var(--text)]"
                >
                  {dockPinned ? "ซ่อนแถบขอบล่าง" : "แสดงแถบขอบล่าง"}
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Live Docked BottomNavMenu on Mobile / Viewport Bottom */}
      {dockPinned && (
        <BottomNavMenu
          items={JAGUAR_BOTTOM_NAV_ITEMS}
          activeId={activeNavId}
          iconMode={navIconMode}
          cartCount={totalCount}
          pointsBadge={8}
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
