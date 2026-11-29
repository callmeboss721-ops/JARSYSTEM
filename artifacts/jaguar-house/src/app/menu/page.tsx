"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { MENU, cartTotal, lineTotal, orderSummary } from "@/components/brand/menu-data";
import { V3Icon } from "@/components/brand/v3-icon";

const LINE_URL = "https://line.me/R/ti/p/@880beqva";
const STORAGE_KEY = "jaguar-menu-cart-v1";

export default function MenuPage() {
  const [cart, setCart] = useState<Record<string, number>>({});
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
  const count = Object.values(cart).reduce((a, b) => a + b, 0);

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
        <header>
          <Link href="/" className="v3-top-link">← หน้าแรก</Link>
          <h1>เมนู JAGUAR SPK</h1>
          <p>เลือกรายการแล้วส่งสรุปให้ร้านทาง LINE — ร้านยืนยันยอดและค่าส่งอีกครั้ง (ยังไม่มีการชำระเงินในเว็บ)</p>
        </header>

        {(["kratom", "cannabis"] as const).map((club) => (
          <section key={club} aria-label={club === "kratom" ? "กระท่อม" : "กัญชา"}>
            <h2>{club === "kratom" ? "KRATOM" : "CANNABIS"}</h2>
            <ul className="v3-menu__grid">
              {MENU.filter((m) => m.club === club).map((m) => {
                const q = cart[m.id] ?? 0;
                return (
                  <li key={m.id} className="v3-menu__item" data-testid={`menu-${m.id}`}>
                    <Image src={m.img} alt={m.name} width={96} height={96} className="v3-menu__img" />
                    <div className="v3-menu__body">
                      <strong>{m.name}</strong>
                      <span>{m.note}</span>
                      <span className="v3-menu__price">{m.price}฿ / {m.unit}</span>
                    </div>
                    <div className="v3-menu__qty">
                      <button type="button" aria-label={`ลด ${m.name}`} onClick={() => change(m.id, -1)} disabled={q === 0}>−</button>
                      <output aria-live="polite">{q}</output>
                      <button type="button" aria-label={`เพิ่ม ${m.name}`} onClick={() => change(m.id, 1)}>+</button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}

        <section className="v3-menu__cart" aria-label="ตะกร้า">
          <h2>ตะกร้า ({count})</h2>
          {count === 0 ? (
            <p>ยังไม่ได้เลือกรายการ</p>
          ) : (
            <>
              <ul>
                {MENU.filter((m) => cart[m.id]).map((m) => (
                  <li key={m.id}>{m.name} × {cart[m.id]} <b>{lineTotal(m, cart[m.id]!)}฿</b></li>
                ))}
              </ul>
              <p className="v3-menu__total">รวม {total}฿</p>
              <div className="v3-menu__actions">
                <button type="button" onClick={copySummary}>{copied ? "คัดลอกแล้ว" : "คัดลอกสรุปรายการ"}</button>
                <a href={LINE_URL} target="_blank" rel="noopener noreferrer">ส่งทาง LINE</a>
                <a href="tel:0996125914"><V3Icon name="phone" size={18} /> โทร</a>
                <button type="button" onClick={() => setCart({})}>ล้างตะกร้า</button>
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  );
}
