"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  MENU,
  cartTotal,
  lineTotal,
  orderSummary,
  promoSavings,
} from "@/components/brand/menu-data";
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
  const estPoints = Math.floor(total / 100);
  const needBaht = Math.max(0, 150 - total);
  const needBottles = Math.max(0, 3 - kratomBottles);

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
            <Link href="/order" className="v3-top-link">
              ← สั่งซื้อเพิ่ม
            </Link>
            <Link href="/track" className="v3-top-link">
              ติดตามออเดอร์
            </Link>
          </div>
          <h1>ตะกร้าของคุณ ({count})</h1>
          <p className="v3-menu__sub">
            {STORE.freeDeliveryRule} — คัดลอกสรุปรายการส่งทาง LINE {STORE.lineHandle} หรือโทร{" "}
            {STORE.phoneDisplay}
          </p>
        </header>

        <section className="v3-menu__cart" aria-label="รายการในตะกร้า" data-testid="cart-page">
          <div className="v3-menu__cart-head">
            <h2>รายการสินค้า</h2>
            {saved > 0 ? (
              <span className="v3-menu__saved">ประหยัด {saved}฿ (โปร 3G ร้อย)</span>
            ) : null}
          </div>

          {items.length === 0 ? (
            <div className="v3-menu__empty">
              <Image
                src="/brand/ui-kit/badges/empty-cart.svg"
                alt=""
                aria-hidden="true"
                width={44}
                height={44}
              />
              <p>
                ตะกร้ายังว่างอยู่ —{" "}
                <Link href="/order" className="text-[var(--neon)] font-semibold underline">
                  ไปเลือกเมนู
                </Link>
              </p>
            </div>
          ) : (
            <ul className="v3-menu__grid">
              {items.map((m) => (
                <li key={m.id} className="v3-menu__item">
                  <Image
                    src={m.img}
                    alt={m.name}
                    width={72}
                    height={72}
                    className="v3-menu__img"
                  />
                  <div className="v3-menu__body">
                    <strong>{m.name}</strong>
                    <span>
                      {m.price}฿ / {m.unit}
                    </span>
                    <span className="v3-menu__price">{lineTotal(m, cart[m.id]!)}฿</span>
                  </div>
                  <div className="v3-menu__qty">
                    <button
                      type="button"
                      aria-label={`ลด ${m.name}`}
                      onClick={() => change(m.id, -1)}
                    >
                      −
                    </button>
                    <output aria-live="polite">{cart[m.id]}</output>
                    <button
                      type="button"
                      aria-label={`เพิ่ม ${m.name}`}
                      onClick={() => change(m.id, 1)}
                    >
                      +
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Free Delivery Progress */}
        <section className="v3-order-box" aria-label="สถานะส่งฟรี">
          <div className="v3-menu__floating-progress-meta">
            <strong>
              {isFreeDelivery
                ? "ปลดล็อกส่งฟรีแล้ว ✓"
                : `สถานะส่งฟรี ${total} / 150฿`}
            </strong>
            <span>{kratomBottles} / 3 ขวด</span>
          </div>
          <div className="v3-menu__floating-track">
            <div className="v3-menu__floating-fill" style={{ width: `${freePct}%` }} />
          </div>
          <p className="text-xs text-[var(--text-3)] m-0">
            {isFreeDelivery
              ? "ส่งฟรีโซนบุญศิริ 6 – ปากน้ำ (ร้านยืนยันยอดทาง LINE)"
              : "ครบ 150฿ หรือน้ำท่อม 3 ขวด ส่งฟรีทันที"}
          </p>
        </section>

        {/* Smart Upsell when close to free delivery */}
        {!isFreeDelivery && count > 0 ? (
          <section className="v3-order-upsell" aria-label="แนะนำเพิ่มเพื่อส่งฟรี">
            <div>
              <p className="text-xs font-bold text-[var(--neon)] m-0">ใกล้ส่งฟรีแล้ว!</p>
              <p className="text-xs text-[var(--text-2)] m-0 mt-0.5">
                {needBottles > 0 && needBottles <= 2
                  ? `เพิ่มน้ำท่อมอีก ${needBottles} ขวด ส่งฟรีทันที`
                  : `เพิ่มอีก ${needBaht}฿ ส่งฟรีทันที`}
              </p>
            </div>
            <button
              type="button"
              className="v3-order-card__add"
              onClick={() => change("kratom-red", 1)}
            >
              + เพิ่มสูตรแดง
            </button>
          </section>
        ) : null}

        {/* Summary & Checkout CTAs */}
        {items.length > 0 ? (
          <section className="v3-order-box" aria-label="สรุปยอดสั่งซื้อ">
            <div className="v3-order-summary-row">
              <span>ยอดสินค้า</span>
              <span>฿{total.toLocaleString("th-TH")}</span>
            </div>
            {saved > 0 ? (
              <div className="v3-order-summary-row">
                <span>ส่วนลดโปร 3G ร้อย</span>
                <span className="text-[var(--neon)]">−฿{saved}</span>
              </div>
            ) : null}
            <div className="v3-order-summary-row">
              <span>ค่าจัดส่ง</span>
              <span>{isFreeDelivery ? "ส่งฟรี (โซนร้าน)" : "ยืนยันตามระยะทาง"}</span>
            </div>
            <div className="v3-order-summary-row v3-order-summary-row--total">
              <span>ยอดรวมโดยประมาณ</span>
              <strong>฿{total.toLocaleString("th-TH")}</strong>
            </div>
            <p className="text-xs text-[var(--text-3)] m-0">
              ประมาณการแต้มสมาชิก: <strong className="text-[var(--neon)]">+{estPoints} แต้ม</strong>{" "}
              (บันทึกแต้มจริงโดยพนักงานเมื่อยืนยันออเดอร์)
            </p>

            <div className="v3-menu__actions pt-1">
              <a
                href={STORE.lineUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => void copySummary()}
              >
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
          </section>
        ) : null}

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
      <V3BottomNav mode="order" />
    </div>
  );
}
