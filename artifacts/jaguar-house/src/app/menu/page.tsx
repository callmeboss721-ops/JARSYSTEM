"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { MENU, cartTotal, promoSavings } from "@/components/brand/menu-data";
import { V3Icon } from "@/components/brand/v3-icon";
import { V3BottomNav } from "@/components/brand/v3-bottom-nav";
import { useMenuCart } from "@/components/brand/use-menu-cart";
import { STORE } from "@/config/store";

type MenuFilter = "all" | "kratom" | "cannabis" | "promo";

export default function MenuPage() {
  const { cart, change, count } = useMenuCart();
  const [filter, setFilter] = useState<MenuFilter>("all");
  const [search, setSearch] = useState("");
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

  function handleAdd(id: string, delta: number, name: string) {
    change(id, delta);
    if (delta > 0) {
      setToast(`เพิ่ม ${name} ลงตะกร้าแล้ว`);
      window.setTimeout(() => setToast(null), 1600);
    }
  }

  return (
    <div className="v3-page">
      <main className="v3-stack v3-menu">
        <header className="v3-menu__header">
          <div className="v3-menu__header-top">
            <span className="v3-layer-kicker">JAGUAR SPK · ORDER ONLINE</span>
            <div className="v3-topbar__actions">
              <Link href="/cart" className="v3-top-link">
                ตะกร้า ({count})
              </Link>
              <Link href="/track" className="v3-top-link">
                ติดตาม
              </Link>
            </div>
          </div>
          <h1>สั่งซื้อ JAGUAR SPK</h1>
          <p className="v3-menu__sub">
            {STORE.freeDeliveryRule} — เลือกรายการแล้วส่งทาง LINE {STORE.lineHandle} หรือโทร{" "}
            {STORE.phoneDisplay}
          </p>
        </header>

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

        {/* 2-Column Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="v3-order-box text-center py-8 text-sm text-[var(--text-2)]">
            ไม่พบสินค้าที่ค้นหา
          </div>
        ) : (
          <ul className="v3-order-grid" aria-label="รายการสินค้า JAGUAR SPK">
            {filteredProducts.map((m) => {
              const q = cart[m.id] ?? 0;
              return (
                <li key={m.id} className="v3-order-card" data-testid={`menu-${m.id}`}>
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
                  </div>
                  <div className="v3-order-card__body">
                    <h2 className="v3-order-card__title">{m.name}</h2>
                    <p className="v3-order-card__desc">
                      {m.note} · {m.unit}
                    </p>
                    <div className="v3-order-card__foot">
                      <span className="v3-order-card__price">{m.price}฿</span>
                      {q === 0 ? (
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

        <footer className="v3-store-footer">
          <div className="v3-store-footer__row">
            <span>JAGUAR SPK · {STORE.address}</span>
            <span>{STORE.hours}</span>
          </div>
          <p className="v3-store-footer__compliance">
            20+ เฉพาะผู้มีอายุ 20 ปีบริบูรณ์ขึ้นไป · ไม่จำหน่ายให้เยาวชน สตรีมีครรภ์ และสตรีให้นมบุตร
          </p>
        </footer>
      </main>

      {count > 0 ? (
        <Link href="/cart" className="v3-menu__floating-bar" data-testid="menu-floating-cart">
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
                  ? "ปลดล็อกส่งฟรีแล้ว ✓"
                  : kratomBottles > 0 && kratomBottles < 3
                    ? `อีก ${3 - kratomBottles} ขวด หรือ ฿${Math.max(0, 150 - total)} ส่งฟรี`
                    : `อีก ฿${Math.max(0, 150 - total)} ส่งฟรี`}
              </span>
            </div>
            <div className="v3-menu__floating-track">
              <div className="v3-menu__floating-fill" style={{ width: `${freePct}%` }} />
            </div>
          </div>
        </Link>
      ) : null}

      {toast ? (
        <div role="status" className="v3-toast">
          {toast}
        </div>
      ) : null}

      <V3BottomNav mode="order" />
    </div>
  );
}
