"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { MENU, cartTotal, lineTotal, orderSummary, promoSavings } from "@/components/brand/menu-data";
import { useMenuCart } from "@/components/brand/use-menu-cart";
import { V3BottomNav } from "@/components/brand/v3-bottom-nav";
import { V3Icon } from "@/components/brand/v3-icon";
import { STORE } from "@/config/store";

export default function CartPage() {
  const { cart, change, clear, count } = useMenuCart();
  const [copied, setCopied] = useState(false);
  const total = cartTotal(cart);
  const saved = promoSavings(cart);
  const items = MENU.filter((m) => (cart[m.id] ?? 0) > 0);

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
            <Link href="/menu" className="v3-top-link">
              ← เมนู
            </Link>
            <Link href="/brand" className="v3-top-link">
              แบรนด์
            </Link>
          </div>
          <h1>ตะกร้าของคุณ</h1>
          <p className="v3-menu__sub">
            คัดลอกสรุปรายการแล้วส่งให้ร้านทาง LINE {STORE.lineHandle} หรือโทร {STORE.phoneDisplay} —
            ร้านยืนยันยอดและค่าส่งอีกครั้ง (ยังไม่มีการชำระเงินในเว็บ)
          </p>
        </header>

        <section className="v3-menu__cart" aria-label="รายการในตะกร้า" data-testid="cart-page">
          <div className="v3-menu__cart-head">
            <h2>ตะกร้า ({count})</h2>
            {saved > 0 ? <span className="v3-menu__saved">ประหยัด {saved}฿ (โปร 3G ร้อย)</span> : null}
          </div>

          {items.length === 0 ? (
            <div className="v3-menu__empty">
              <Image src="/brand/ui-kit/badges/empty-cart.svg" alt="" aria-hidden="true" width={44} height={44} />
              <p>
                ยังไม่มีสินค้าในตะกร้า — <Link href="/menu">เลือกเมนู</Link>
              </p>
            </div>
          ) : (
            <>
              <ul className="v3-menu__grid">
                {items.map((m) => (
                  <li key={m.id} className="v3-menu__item">
                    <Image src={m.img} alt={m.name} width={72} height={72} className="v3-menu__img" />
                    <div className="v3-menu__body">
                      <strong>{m.name}</strong>
                      <span>
                        {m.price}฿ / {m.unit}
                      </span>
                      <span className="v3-menu__price">{lineTotal(m, cart[m.id]!)}฿</span>
                    </div>
                    <div className="v3-menu__qty">
                      <button type="button" aria-label={`ลด ${m.name}`} onClick={() => change(m.id, -1)}>
                        −
                      </button>
                      <output aria-live="polite">{cart[m.id]}</output>
                      <button type="button" aria-label={`เพิ่ม ${m.name}`} onClick={() => change(m.id, 1)}>
                        +
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
              <p className="v3-menu__total">รวม {total}฿</p>
              <div className="v3-menu__actions">
                <a href={STORE.lineUrl} target="_blank" rel="noopener noreferrer">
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
      <V3BottomNav />
    </div>
  );
}
