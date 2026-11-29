"use client";

import Image from "next/image";
import Link from "next/link";
import { MENU, type MenuItem } from "./menu-data";
import { useMenuCart } from "./use-menu-cart";
import { V3Icon } from "./v3-icon";
import { STORE } from "@/config/store";

const GROUPS: ReadonlyArray<{ club: MenuItem["club"]; title: string; tag: string }> = [
  { club: "kratom", title: "น้ำท่อม 3 สูตร", tag: "50฿ / ขวด" },
  { club: "cannabis", title: "ดอกกัญชา", tag: "5 รายการ" },
];

/** Compact product list for the home page: one-tap add to the shared cart + LINE order. */
export function HomeMenu() {
  const { cart, change, count } = useMenuCart();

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
                  <Image src={m.img} alt={m.name} width={48} height={48} className="v3-home-menu__img" />
                  <span className="v3-home-menu__info">
                    <strong>{m.name}</strong>
                    <small>{m.note}</small>
                    <span className="v3-home-menu__price">
                      {m.price}฿ / {m.unit}
                    </span>
                  </span>
                  <button
                    type="button"
                    className="v3-home-menu__add"
                    data-in-cart={qty > 0}
                    aria-label={`สั่ง ${m.name} เพิ่ม 1 ${m.unit}${qty > 0 ? ` (ในตะกร้า ${qty})` : ""}`}
                    onClick={() => change(m.id, 1)}
                  >
                    {qty > 0 ? `+1 (${qty})` : "+ สั่ง"}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}

      <div className="v3-home-menu__cta">
        <Link href="/cart" className="btn btn-primary" data-testid="home-menu-checkout">
          <V3Icon name="cart" size={17} />
          <span>{count > 0 ? `สั่งซื้อ (${count})` : "ดูตะกร้า"}</span>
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
      <p className="v3-home-menu__note">ร้านยืนยันยอดและค่าส่งทาง LINE หรือโทร {STORE.phoneDisplay} · ยังไม่มีชำระเงินในเว็บ</p>
    </div>
  );
}
