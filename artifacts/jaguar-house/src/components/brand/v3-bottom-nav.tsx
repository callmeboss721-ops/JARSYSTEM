"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { V3Icon } from "./v3-icon";

type V3BottomNavProps = {
  cartCount?: number;
};

export function V3BottomNav({ cartCount = 0 }: V3BottomNavProps) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isMenu = pathname === "/menu";
  const isCard = pathname === "/card" || pathname === "/card/cannabis" || pathname === "/cannabis-card";
  const isRedeem = pathname === "/redeem";

  return (
    <nav aria-label="เมนูหลัก (มือถือ)" className="v3-bottom-nav" data-testid="v3-bottom-nav">
      <Link href="/" aria-current={isHome ? "page" : undefined}>
        <V3Icon name="house" size={20} />
        <span>หน้าแรก</span>
      </Link>
      <Link href="/menu" aria-current={isMenu ? "page" : undefined} className="v3-bottom-nav__menu">
        <span className="v3-bottom-nav__icon-box">
          <V3Icon name="sparkles" size={20} />
          {cartCount > 0 ? (
            <span className="v3-bottom-nav__badge" aria-label={`ในตะกร้า ${cartCount} รายการ`}>
              {cartCount > 99 ? "99+" : cartCount}
            </span>
          ) : null}
        </span>
        <span>เมนู</span>
      </Link>
      <Link href="/card" aria-current={isCard ? "page" : undefined}>
        <V3Icon name="member" size={20} />
        <span>บัตรสมาชิก</span>
      </Link>
      <Link href="/redeem" aria-current={isRedeem ? "page" : undefined}>
        <V3Icon name="gift" size={20} />
        <span>แลกรางวัล</span>
      </Link>
      <Link href="/#store-contact">
        <V3Icon name="map_pin" size={20} />
        <span>ร้าน/โทร</span>
      </Link>
    </nav>
  );
}
