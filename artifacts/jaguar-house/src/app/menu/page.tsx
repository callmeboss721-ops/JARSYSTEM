"use client";

import { useEffect, useState } from "react";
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

const LINE_URL = "https://line.me/R/ti/p/@880beqva";
const STORAGE_KEY = "jaguar-menu-cart-v1";

type MenuFilter = "all" | "kratom" | "cannabis";

export default function MenuPage() {
  const [cart, setCart] = useState<Record<string, number>>({});
  const [filter, setFilter] = useState<MenuFilter>("all");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, number>;
        const clean: Record<string, number> = {};
        for (const m of MENU) {
          const q = Number(parsed[m.id]);
          if (Number.isInteger(q) && q > 0 && q <= 99) clean[m.id] = q;
        }
        setCart(clean);
      }
    } catch {
      /* ignore corrupt cart */
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch {
      /* storage unavailable */
    }
  }, [cart]);

  const change = (id: string, d: number) =>
    setCart((c) => {
      const q = Math.max(0, Math.min(99, (c[id] ?? 0) + d));
      const next = { ...c };
      if (q === 0) delete next[id];
      else next[id] = q;
      return next;
    });

  const total = cartTotal(cart);
  const saved = promoSavings(cart);
  const count = Object.values(cart).reduce((a, b) => a + b, 0);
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
            <Link href="/" className="v3-top-link">
              ← หน้าแรก
            </Link>
            <Link href="/card" className="v3-top-link">
              บัตรสมาชิก
            </Link>
          </div>
          <h1>เมนู JAGUAR SPK</h1>
          <p className="v3-menu__sub">
            เลือกรายการแล้วคัดลอกสรุปส่งให้ร้านทาง LINE หรือโทร — ร้านยืนยันยอดและค่าส่งอีกครั้ง
            (ยังไม่มีการชำระเงินในเว็บ)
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
                    <div className="v3-menu__qty">
                      <button
                        type="button"
                        aria-label={`ลด ${m.name}`}
                        onClick={() => change(m.id, -1)}
                        disabled={q === 0}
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
              <p>ยังไม่ได้เลือกรายการ — กดปุ่ม + ด้านบนเพื่อเพิ่มลงตะกร้า</p>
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
                <button type="button" onClick={copySummary}>
                  {copied ? "คัดลอกแล้ว ✓" : "คัดลอกสรุปรายการ"}
                </button>
                <a href={LINE_URL} target="_blank" rel="noopener noreferrer">
                  ส่งทาง LINE
                </a>
                <a href="tel:0996125914">
                  <V3Icon name="phone" size={18} /> โทร 099-612-5914
                </a>
                <button type="button" onClick={() => setCart({})}>
                  ล้างตะกร้า
                </button>
              </div>
            </>
          )}
        </section>
      </main>

      {count > 0 ? (
        <a href="#menu-cart" className="v3-menu__floating-bar" data-testid="menu-floating-cart">
          <span>
            ตะกร้า · <strong>{count} รายการ</strong>
          </span>
          <strong>{total}฿ → ดูสรุป</strong>
        </a>
      ) : null}

      <V3BottomNav cartCount={count} />
    </div>
  );
}
