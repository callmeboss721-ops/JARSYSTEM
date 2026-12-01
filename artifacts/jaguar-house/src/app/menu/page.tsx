"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  MENU,
  cartTotal,
  lineTotal,
  orderSummary,
  promoSavings,
} from "@/components/brand/menu-data";
import { V3Icon } from "@/components/brand/v3-icon";
import { V3BottomNav } from "@/components/brand/v3-bottom-nav";
import { useMenuCart } from "@/components/brand/use-menu-cart";
import { STORE } from "@/config/store";

const LINE_URL = STORE.lineUrl;

type MenuFilter = "all" | "kratom" | "cannabis";

export default function MenuPage() {
  const { cart, change, clear, count } = useMenuCart();
  const [filter, setFilter] = useState<MenuFilter>("all");
  const [copied, setCopied] = useState(false);

  const total = cartTotal(cart);
  const saved = promoSavings(cart);
  const visibleClubs: ReadonlyArray<"kratom" | "cannabis"> =
    filter === "all" ? ["kratom", "cannabis"] : [filter];

  async function copySummary() {
    try {
      await navigator.clipboard.writeText(orderSummary(cart));
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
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
            {STORE.freeDeliveryRule} — เลือกรายการแล้วส่งทาง LINE {STORE.lineHandle} หรือโทร {STORE.phoneDisplay}
          </p>

          <div className="v3-menu__tabs" role="tablist" aria-label="หมวดสินค้า">
            {(
              [
                ["all", "ทั้งหมด"],
                ["kratom", "KRATOM · กระท่อม"],
                ["cannabis", "CANNABIS · กัญชา"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={filter === key}
                className={`v3-menu__tab ${filter === key ? "is-active" : ""}`}
                onClick={() => setFilter(key)}
              >
                {label}
              </button>
            ))}
          </div>
        </header>

        {visibleClubs.map((club) => (
          <section
            key={club}
            aria-label={club === "kratom" ? "กระท่อม" : "กัญชา"}
            className="v3-menu__section"
          >
            <div className="v3-menu__section-head">
              <h2>{club === "kratom" ? "KRATOM · กระท่อม" : "CANNABIS · กัญชา"}</h2>
              <span className="v3-menu__section-tag" data-club={club}>
                {club === "kratom" ? "CROWN GOLD" : "JAGUAR GREEN"}
              </span>
            </div>
            <ul className="v3-menu__grid">
              {MENU.filter((m) => m.club === club).map((m) => {
                const q = cart[m.id] ?? 0;
                return (
                  <li key={m.id} className="v3-menu__item" data-testid={`menu-${m.id}`}>
                    <Image
                      src={m.img}
                      alt={m.name}
                      width={96}
                      height={96}
                      className="v3-menu__img"
                    />
                    <div className="v3-menu__body">
                      <div className="v3-menu__title-row">
                        <strong>{m.name}</strong>
                        {m.badge ? (
                          <span className="v3-menu__badge" data-tone={m.badgeTone ?? "gold"}>
                            {m.badge}
                          </span>
                        ) : null}
                      </div>
                      <span>{m.note}</span>
                      <span className="v3-menu__price">
                        {m.price}฿ / {m.unit}
                      </span>
                    </div>
                    {q === 0 ? (
                      <button
                        type="button"
                        className="v3-home-menu__add"
                        aria-label={`เพิ่ม ${m.name}`}
                        onClick={() => change(m.id, 1)}
                      >
                        + สั่ง
                      </button>
                    ) : (
                      <div className="v3-menu__qty">
                        <button
                          type="button"
                          aria-label={`ลด ${m.name}`}
                          onClick={() => change(m.id, -1)}
                        >
                          −
                        </button>
                        <output aria-live="polite">{q}</output>
                        <button
                          type="button"
                          aria-label={`เพิ่ม ${m.name}`}
                          onClick={() => change(m.id, 1)}
                        >
                          +
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}

        <section id="menu-cart" className="v3-menu__cart" aria-label="ตะกร้า">
          <div className="v3-menu__cart-head">
            <h2>ตะกร้า ({count})</h2>
            {saved > 0 ? (
              <span className="v3-menu__saved">ประหยัด {saved}฿ (โปร 3G ร้อย)</span>
            ) : null}
          </div>

          {count === 0 ? (
            <div className="v3-menu__empty">
              <Image
                src="/brand/ui-kit/badges/empty-cart.svg"
                alt=""
                aria-hidden="true"
                width={44}
                height={44}
              />
              <p>ยังไม่ได้เลือกรายการ — กดปุ่ม + สั่ง ด้านบนเพื่อเพิ่มลงตะกร้า</p>
            </div>
          ) : (
            <>
              <ul className="v3-menu__cart-list">
                {MENU.filter((m) => cart[m.id]).map((m) => (
                  <li key={m.id}>
                    <span>
                      {m.name} × {cart[m.id]} {m.unit}
                    </span>
                    <b>{lineTotal(m, cart[m.id]!)}฿</b>
                  </li>
                ))}
              </ul>
              <p className="v3-menu__total">รวม {total}฿</p>
              <div className="v3-menu__actions">
                <a href={LINE_URL} target="_blank" rel="noopener noreferrer">
                  <V3Icon name="line" size={18} /> ส่งทาง LINE {STORE.lineHandle}
                </a>
                <button type="button" onClick={copySummary}>
                  {copied ? "คัดลอกแล้ว ✓" : "คัดลอกสรุปรายการ"}
                </button>
                <a href={`tel:${STORE.phoneTel}`}>
                  <V3Icon name="phone" size={18} /> โทร {STORE.phoneDisplay}
                </a>
                <button type="button" onClick={clear}>
                  ล้างตะกร้า
                </button>
              </div>
            </>
          )}
        </section>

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
        <a href="#menu-cart" className="v3-menu__floating-bar" data-testid="menu-floating-cart">
          <div className="v3-menu__floating-top">
            <span className="v3-menu__floating-left">
              <V3Icon name="cart" size={18} />
              <span>
                ตะกร้า · <strong>{count} รายการ</strong>
              </span>
            </span>
            <span className="v3-menu__floating-right">
              <span className="v3-menu__floating-total">฿{total.toLocaleString("th-TH")}</span>
              <span className="v3-menu__floating-cta">ดูสรุป →</span>
            </span>
          </div>
          <div className="v3-menu__floating-progress">
            <div className="v3-menu__floating-progress-meta">
              <strong>ส่งฟรี / FREE DELIVERY</strong>
              <span>
                {total >= 150
                  ? "ครบ ฿150 ส่งฟรีแล้ว ✓"
                  : `อีก ฿${150 - total} ส่งฟรี`}
              </span>
            </div>
            <div className="v3-menu__floating-track">
              <div
                className="v3-menu__floating-fill"
                style={{ width: `${Math.min(100, Math.round((total / 150) * 100))}%` }}
              />
            </div>
          </div>
        </a>
      ) : null}

      <V3BottomNav />
    </div>
  );
}
