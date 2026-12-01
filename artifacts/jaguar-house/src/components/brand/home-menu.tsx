"use client";

import Image from "next/image";
import Link from "next/link";
import { MENU, cartTotal, type MenuItem } from "./menu-data";
import { useMenuCart } from "./use-menu-cart";
import { V3Icon } from "./v3-icon";
import { STORE } from "@/config/store";

const GROUPS: ReadonlyArray<{ club: MenuItem["club"]; title: string; tag: string }> = [
  { club: "kratom", title: "น้ำท่อม 3 สูตร", tag: "50฿ / ขวด" },
  { club: "cannabis", title: "ดอกกัญชา", tag: "5 รายการ" },
];

/** Compact product list for the home page: one-tap add / stepper to the shared cart + LINE order. */
export function HomeMenu() {
  const { cart, change, count } = useMenuCart();
  const total = cartTotal(cart);

  return (
    <div className="v3-home-menu" data-testid="home-menu">
      {GROUPS.map((group) => (
        <div key={group.club} className="v3-home-menu__group">
          <div className="v3-home-menu__group-head">
            <span>{group.title}</span>
            <span className="v3-menu__section-tag" data-club={group.club}>
              {group.tag}
            </span>
          </div>
          <ul className="v3-home-menu__list">
            {MENU.filter((m) => m.club === group.club).map((m) => {
              const qty = cart[m.id] ?? 0;
              return (
                <li key={m.id} className="v3-home-menu__row" data-testid={`home-menu-${m.id}`}>
                  <Image src={m.img} alt={m.name} width={56} height={56} className="v3-home-menu__img" />
                  <span className="v3-home-menu__info">
                    <strong>{m.name}</strong>
                    <small>{m.note}</small>
                    <span className="v3-home-menu__price">
                      {m.price}฿ / {m.unit}
                    </span>
                  </span>
                  {qty > 0 ? (
                    <div className="v3-home-menu__stepper" role="group" aria-label={`จำนวน ${m.name}`}>
                      <button
                        type="button"
                        className="v3-home-menu__step-btn"
                        aria-label={`ลด ${m.name}`}
                        onClick={() => change(m.id, -1)}
                      >
                        −
                      </button>
                      <output className="v3-home-menu__step-qty" aria-live="polite">
                        {qty}
                      </output>
                      <button
                        type="button"
                        className="v3-home-menu__step-btn"
                        aria-label={`สั่ง ${m.name} เพิ่ม 1 ${m.unit} (ในตะกร้า ${qty})`}
                        onClick={() => change(m.id, 1)}
                      >
                        +
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="v3-home-menu__add"
                      data-in-cart={false}
                      aria-label={`สั่ง ${m.name} เพิ่ม 1 ${m.unit}`}
                      onClick={() => change(m.id, 1)}
                    >
                      + สั่ง
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}

      <div className="v3-home-menu__cta">
        <Link href="/cart" className="btn btn-primary" data-testid="home-menu-checkout">
          <V3Icon name="cart" size={17} />
          <span>{count > 0 ? `สั่งซื้อ (${count} · ${total}฿)` : "ดูตะกร้า"}</span>
        </Link>
        <a
          href={STORE.lineUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-secondary"
          data-testid="home-menu-line"
        >
          <V3Icon name="line" size={17} />
          <span>แชท LINE {STORE.lineHandle}</span>
        </a>
      </div>
      <p className="v3-home-menu__note">
        {STORE.freeDeliveryRule} · ยืนยันยอดทาง LINE {STORE.lineHandle} หรือโทร {STORE.phoneDisplay}
      </p>

      {count > 0 ? (
        <Link href="/cart" className="v3-menu__floating-bar" data-testid="home-floating-cart">
          <div className="v3-menu__floating-top">
            <span className="v3-menu__floating-left">
              <V3Icon name="cart" size={18} />
              <span>
                ตะกร้าของคุณ · <strong>{count}</strong>
              </span>
            </span>
            <span className="v3-menu__floating-right">
              <span className="v3-menu__floating-total">฿{total.toLocaleString("th-TH")}</span>
              <span className="v3-menu__floating-cta">สั่งซื้อ →</span>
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
        </Link>
      ) : null}
    </div>
  );
}

