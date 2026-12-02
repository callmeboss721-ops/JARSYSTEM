"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { MENU, cartTotal, promoSavings } from "@/components/brand/menu-data";
import { V3Icon } from "@/components/brand/v3-icon";
import { V3BottomNav } from "@/components/brand/v3-bottom-nav";
import { useMenuCart } from "@/components/brand/use-menu-cart";
import { STOCK_META, useMenuStock } from "@/components/brand/use-menu-stock";
import { ComplianceFooter } from "@/components/brand/compliance-footer";
import { STORE } from "@/config/store";

type MenuFilter = "all" | "kratom" | "cannabis" | "promo";
type KratomFlavorId = "kratom-red" | "kratom-silver" | "kratom-kai";

const KRATOM_FLAVORS: readonly { id: KratomFlavorId; short: string }[] = [
  { id: "kratom-red", short: "แดง" },
  { id: "kratom-silver", short: "เงิน" },
  { id: "kratom-kai", short: "ไก่" },
];

export default function MenuPage() {
  const { cart, change, addMany, count } = useMenuCart();
  const { getStatus } = useMenuStock();
  const [filter, setFilter] = useState<MenuFilter>("all");
  const [search, setSearch] = useState("");
  const [combo2Flavor, setCombo2Flavor] = useState<KratomFlavorId>("kratom-red");
  const [toast, setToast] = useState<string | null>(null);

  const total = cartTotal(cart);
  const saved = promoSavings(cart);
  const kratomBottles = useMemo(
    () =>
      MENU.filter((m) => m.club === "kratom").reduce(
        (sum, m) => sum + (cart[m.id] ?? 0),
        0,
      ),
    [cart],
  );
  const isFreeDelivery = total >= 150 || kratomBottles >= 3;
  const freePct = isFreeDelivery
    ? 100
    : Math.min(100, Math.round(Math.max(total / 150, kratomBottles / 3) * 100));
  const needBaht = Math.max(0, 150 - total);
  const showSmartUpsell = !isFreeDelivery && total >= 50 && total < 150;

  const upsellTarget = useMemo(() => {
    const preferred =
      MENU.find((m) => m.id === "kratom-red" && getStatus(m.id) !== "out_of_stock") ??
      MENU.find((m) => m.club === "kratom" && getStatus(m.id) !== "out_of_stock");
    return preferred ?? null;
  }, [getStatus]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return MENU.filter((m) => {
      if (filter === "kratom" && m.club !== "kratom") return false;
      if (filter === "cannabis" && m.club !== "cannabis") return false;
      if (filter === "promo" && m.id !== "cannabis-superboof" && m.badgeTone !== "neon") {
        return false;
      }
      if (q) {
        return (
          m.name.toLowerCase().includes(q) ||
          m.note.toLowerCase().includes(q) ||
          (m.badge?.toLowerCase().includes(q) ?? false)
        );
      }
      return true;
    });
  }, [filter, search]);

  function showToast(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(null), 1800);
  }

  function handleAdd(id: string, delta: number, name: string) {
    if (delta > 0 && getStatus(id) === "out_of_stock") return;
    change(id, delta);
    if (delta > 0) {
      showToast(`เพิ่ม ${name} ลงตะกร้าแล้ว`);
    }
  }

  function handleComboAdd(items: Record<string, number>, title: string) {
    const unavailable = Object.keys(items).some((id) => getStatus(id) === "out_of_stock");
    if (unavailable) {
      showToast("บางรายการในคอมโบนี้หมดชั่วคราว");
      return;
    }
    addMany(items);
    showToast(`เพิ่ม "${title}" ลงตะกร้าแล้ว · ส่งฟรีทันที ✓`);
  }

  const combo1Out =
    getStatus("kratom-red") === "out_of_stock" ||
    getStatus("kratom-silver") === "out_of_stock" ||
    getStatus("kratom-kai") === "out_of_stock";

  const combo2Out =
    getStatus("cannabis-superboof") === "out_of_stock" ||
    getStatus(combo2Flavor) === "out_of_stock";

  const combo3Out =
    getStatus("cannabis-king") === "out_of_stock" ||
    getStatus("kratom-red") === "out_of_stock" ||
    getStatus("kratom-silver") === "out_of_stock";

  return (
    <div className="v3-page">
      <main className="v3-stack v3-menu">
        <section className="v3-atelier-hero" aria-label="JAGUAR ATELIER Street Premium Hero">
          <div className="v3-atelier-hero__copy">
            <div className="v3-atelier-brand-row">
              <Image
                src="/brand/logo-hd-2026/jaguar_spk_logo_navbar_512.webp"
                alt="JAGUAR SPK Official Logo"
                width={118}
                height={48}
                priority
                style={{ width: "auto", height: "42px", objectFit: "contain" }}
              />
              <span className="v3-woven-tag">● DROP 2026 · OPEN 24 HOURS</span>
            </div>
            <h1 className="v3-atelier-hero__title">
              MIDNIGHT<br />
              <span className="is-emerald">EMERALD</span> <span className="is-gold">STREET</span>
            </h1>
            <p className="v3-atelier-hero__sub">
              ส่งด่วนโซนบางเมือง · ซอยบุญศิริ 6 – ปากน้ำ · ครบ 150฿ หรือ 3 ขวด ส่งฟรีทันที
              ไม่ต้องสมัครสมาชิกก็สั่งได้
            </p>
            <div className="v3-atelier-hero__actions">
              <a href="#street-menu" className="v3-btn-emerald">
                เลือกเมนูเลย →
              </a>
              <Link href="/cart" className="v3-btn-gold-outline">
                ตะกร้า ({count})
              </Link>
              <a href={`tel:${STORE.phoneTel}`} className="v3-top-link">
                {STORE.phoneDisplay}
              </a>
            </div>
          </div>

          <div className="v3-atelier-hero__meter">
            <span className="v3-atelier-hero__meter-label">FREE DELIVERY STATUS</span>
            <strong className="v3-atelier-hero__meter-val">
              {isFreeDelivery ? `ส่งฟรีแล้ว ✓ (${total}฿)` : `${total} / 150฿`}
            </strong>
            <div className="v3-atelier-hero__meter-track">
              <div className="v3-atelier-hero__meter-fill" style={{ width: `${freePct}%` }} />
            </div>
          </div>
        </section>

        {/* 1-Tap Quick Combos 150฿ Free Delivery */}
        <section
          id="street-menu"
          className="v3-combos"
          aria-label="ชุดคอมโบส่งฟรี 150 บาท"
          data-testid="quick-combos-section"
        >
          <div className="v3-combos__head">
            <div>
              <span className="v3-layer-kicker">1-TAP QUICK COMBOS</span>
              <h2>ชุดคอมโบส่งฟรี 150฿</h2>
            </div>
            <span className="v3-combo-free-pill">ส่งฟรีทันที ✓</span>
          </div>

          <div className="v3-combos__grid">
            {/* Combo 1 */}
            <article className="v3-combo-card" data-testid="combo-kratom-3">
              <div className="v3-combo-card__top">
                <span className="v3-combo-free-pill">ส่งฟรีทันที ✓</span>
                <strong className="v3-combo-card__price">150฿</strong>
              </div>
              <h3>เซตน้ำท่อม 3 ขวด (แดง + เงิน + ไก่)</h3>
              <p>ปลดล็อกส่งฟรี + ได้ 1 แต้ม + ทบยอด 50฿</p>
              <button
                type="button"
                className="v3-combo-card__btn"
                disabled={combo1Out}
                onClick={() =>
                  handleComboAdd(
                    { "kratom-red": 1, "kratom-silver": 1, "kratom-kai": 1 },
                    "เซตน้ำท่อม 3 ขวด",
                  )
                }
              >
                {combo1Out ? "สินค้าในเซตหมดชั่วคราว" : "+ กดสั่งชุดนี้ 150฿"}
              </button>
            </article>

            {/* Combo 2 */}
            <article className="v3-combo-card" data-testid="combo-chill-150">
              <div className="v3-combo-card__top">
                <span className="v3-combo-free-pill">ส่งฟรีทันที ✓</span>
                <strong className="v3-combo-card__price">150฿</strong>
              </div>
              <h3>เซตสายชิลล์ครบจบ (ซุปเปอร์ บูฟ 3G ร้อย + น้ำท่อม 1 ขวด)</h3>
              <p>เลือกสูตรน้ำท่อมได้ 1 ขวด · ปลดล็อกส่งฟรีทันที</p>
              <div className="v3-combo-flavors" role="group" aria-label="เลือกสูตรน้ำท่อมในเซตสายชิลล์">
                {KRATOM_FLAVORS.map((f) => {
                  const soldOut = getStatus(f.id) === "out_of_stock";
                  const active = combo2Flavor === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      disabled={soldOut}
                      aria-pressed={active}
                      className={`v3-combo-flavor ${active ? "is-active" : ""}`}
                      onClick={() => setCombo2Flavor(f.id)}
                    >
                      สูตร{f.short}
                      {soldOut ? " (หมด)" : ""}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                className="v3-combo-card__btn"
                disabled={combo2Out}
                onClick={() =>
                  handleComboAdd(
                    { "cannabis-superboof": 3, [combo2Flavor]: 1 },
                    "เซตสายชิลล์ครบจบ",
                  )
                }
              >
                {combo2Out ? "สินค้าในเซตหมดชั่วคราว" : "+ กดสั่งชุดนี้ 150฿"}
              </button>
            </article>

            {/* Combo 3 */}
            <article className="v3-combo-card" data-testid="combo-heavy-180">
              <div className="v3-combo-card__top">
                <span className="v3-combo-free-pill">ส่งฟรีทันที ✓</span>
                <strong className="v3-combo-card__price">180฿</strong>
              </div>
              <h3>เซตจัดหนักสายเข้ม (คิง 2G + น้ำท่อม 2 ขวด)</h3>
              <p>ปลดล็อกส่งฟรี + ได้ 1 แต้ม + ทบยอด 80฿</p>
              <button
                type="button"
                className="v3-combo-card__btn"
                disabled={combo3Out}
                onClick={() =>
                  handleComboAdd(
                    { "cannabis-king": 2, "kratom-red": 1, "kratom-silver": 1 },
                    "เซตจัดหนักสายเข้ม",
                  )
                }
              >
                {combo3Out ? "สินค้าในเซตหมดชั่วคราว" : "+ กดสั่งชุดนี้ 180฿"}
              </button>
            </article>
          </div>
        </section>

        {/* Search Input */}
        <div className="v3-order-search">
          <span className="v3-order-search__icon" aria-hidden="true">
            <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
          </span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ค้นหาเมนู เช่น แดง, บูฟ, โมชิ..."
            aria-label="ค้นหาเมนูสินค้า"
            className="v3-order-search__input"
            data-testid="order-search-input"
          />
          {search ? (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="v3-order-search__clear"
            >
              เคลียร์
            </button>
          ) : null}
        </div>

        {/* Filter Chips */}
        <div className="v3-order-chips" role="tablist" aria-label="หมวดสินค้า">
          {(
            [
              ["all", "ทั้งหมด"],
              ["kratom", "น้ำท่อม"],
              ["cannabis", "ดอกกัญชา"],
              ["promo", "โปรเด็ด"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={filter === key}
              className={`v3-order-chip ${filter === key ? "is-active" : ""}`}
              onClick={() => setFilter(key)}
            >
              {label}
            </button>
          ))}
        </div>

        {/* 2-Column Product Grid with Live Stock Badges */}
        {filteredProducts.length === 0 ? (
          <div className="v3-order-box text-center py-8 text-sm text-[var(--text-2)]">
            ไม่พบสินค้าที่ค้นหา
          </div>
        ) : (
          <ul className="v3-order-grid" aria-label="รายการสินค้า JAGUAR SPK">
            {filteredProducts.map((m) => {
              const q = cart[m.id] ?? 0;
              const stockStatus = getStatus(m.id);
              const stockMeta = STOCK_META[stockStatus];
              const isOut = stockStatus === "out_of_stock";

              return (
                <li
                  key={m.id}
                  className={`v3-order-card ${isOut ? "is-out-of-stock" : ""}`}
                  data-testid={`menu-${m.id}`}
                  data-stock={stockStatus}
                >
                  <div className="v3-order-card__media">
                    <Image
                      src={m.img}
                      alt={m.name}
                      width={240}
                      height={240}
                      className="v3-order-card__img"
                    />
                    {m.badge ? (
                      <span
                        className="v3-order-card__badge"
                        data-tone={m.badgeTone ?? "gold"}
                      >
                        {m.badge}
                      </span>
                    ) : null}
                    <span
                      className="v3-stock-badge"
                      data-status={stockStatus}
                      data-testid={`stock-badge-${m.id}`}
                    >
                      {stockMeta.label}
                    </span>
                  </div>
                  <div className="v3-order-card__body">
                    <h2 className="v3-order-card__title">{m.name}</h2>
                    <p className="v3-order-card__desc">
                      {m.note} · {m.unit}
                    </p>
                    <div className="v3-order-card__foot">
                      <span className="v3-order-card__price">{m.price}฿</span>
                      {isOut ? (
                        <button
                          type="button"
                          disabled
                          className="v3-order-card__add v3-order-card__add--disabled"
                          aria-label={`${m.name} หมดชั่วคราว`}
                        >
                          หมดชั่วคราว
                        </button>
                      ) : q === 0 ? (
                        <button
                          type="button"
                          className="v3-order-card__add"
                          aria-label={`เพิ่ม ${m.name}`}
                          onClick={() => handleAdd(m.id, 1, m.name)}
                        >
                          + เพิ่ม
                        </button>
                      ) : (
                        <div className="v3-order-card__stepper" role="group" aria-label={`จำนวน ${m.name}`}>
                          <button
                            type="button"
                            className="v3-order-card__step-btn"
                            aria-label={`ลด ${m.name}`}
                            onClick={() => handleAdd(m.id, -1, m.name)}
                          >
                            −
                          </button>
                          <output className="v3-order-card__step-qty" aria-live="polite">
                            {q}
                          </output>
                          <button
                            type="button"
                            className="v3-order-card__step-btn"
                            aria-label={`เพิ่ม ${m.name}`}
                            onClick={() => handleAdd(m.id, 1, m.name)}
                          >
                            +
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        <ComplianceFooter />
      </main>

      {count > 0 ? (
        <div
          className="v3-menu__floating-bar"
          data-testid="menu-floating-cart"
          data-complete={isFreeDelivery ? "true" : "false"}
        >
          {showSmartUpsell && upsellTarget ? (
            <div className="v3-floating-upsell" data-testid="floating-smart-upsell">
              <span>ขาดอีก {needBaht}฿ ส่งฟรี!</span>
              <button
                type="button"
                className="v3-floating-upsell__btn"
                onClick={() => handleAdd(upsellTarget.id, 1, upsellTarget.name)}
              >
                + เพิ่มน้ำท่อม{upsellTarget.name} {upsellTarget.price}฿
              </button>
            </div>
          ) : null}

          <Link href="/cart" className="v3-menu__floating-link">
            <div className="v3-menu__floating-top">
              <span className="v3-menu__floating-left">
                <V3Icon name="cart" size={18} />
                <span>
                  ตะกร้า · <strong>{count} รายการ</strong>
                  {saved > 0 ? ` (ลด ${saved}฿)` : ""}
                </span>
              </span>
              <span className="v3-menu__floating-right">
                <span className="v3-menu__floating-total">฿{total.toLocaleString("th-TH")}</span>
                <span className="v3-menu__floating-cta">ดูตะกร้า →</span>
              </span>
            </div>
            <div className="v3-menu__floating-progress">
              <div className="v3-menu__floating-progress-meta">
                <strong>ส่งฟรี / FREE DELIVERY</strong>
                <span>
                  {isFreeDelivery
                    ? "ครบ 150฿ ส่งฟรีแล้ว! ✓ (ประหยัดค่าส่ง)"
                    : `ขาดอีก ฿${needBaht} หรือ ${Math.max(0, 3 - kratomBottles)} ขวด ส่งฟรี`}
                </span>
              </div>
              <div className="v3-menu__floating-track">
                <div
                  className="v3-menu__floating-fill"
                  data-complete={isFreeDelivery ? "true" : "false"}
                  style={{ width: `${freePct}%` }}
                />
              </div>
            </div>
          </Link>
        </div>
      ) : null}

      {toast ? (
        <div className="v3-order-toast" role="status" aria-live="polite">
          {toast}
        </div>
      ) : null}

      <V3BottomNav mode="order" />
    </div>
  );
}
