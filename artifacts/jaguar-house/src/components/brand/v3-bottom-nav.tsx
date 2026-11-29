"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { V3Icon, type V3IconName } from "./v3-icon";
import { useMenuCart } from "./use-menu-cart";

type V3BottomNavProps = {
  /** Optional override; by default the badge reads the shared localStorage cart. */
  cartCount?: number;
};

type NavItem = {
  href: string;
  label: string;
  icon: V3IconName;
  match: (pathname: string) => boolean;
  testId: string;
  badge?: boolean;
};

const NAV_ITEMS: readonly NavItem[] = [
  { href: "/", label: "หน้าแรก", icon: "nav_home", match: (p) => p === "/", testId: "nav-home" },
  { href: "/menu", label: "เมนู", icon: "nav_menu", match: (p) => p === "/menu", testId: "nav-menu" },
  {
    href: "/cart",
    label: "ตะกร้า",
    icon: "nav_cart",
    match: (p) => p === "/cart",
    testId: "nav-cart",
    badge: true,
  },
  {
    href: "/card",
    label: "VIP",
    icon: "nav_vip",
    match: (p) => p === "/card" || p.startsWith("/card/") || p === "/cannabis-card",
    testId: "nav-card",
  },
  { href: "/track", label: "ติดตาม", icon: "nav_track", match: (p) => p === "/track", testId: "nav-track" },
];

/** Mobile-only (hidden ≥768px) 5-button bottom navigation, 66px + safe-area. */
export function V3BottomNav({ cartCount }: V3BottomNavProps) {
  const pathname = usePathname() ?? "/";
  const { count } = useMenuCart();
  const badgeCount = cartCount ?? count;

  return (
    <nav aria-label="เมนูหลัก (มือถือ)" className="v3-bottom-nav" data-testid="v3-bottom-nav">
      {NAV_ITEMS.map((item) => {
        const active = item.match(pathname);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            data-testid={item.testId}
          >
            <span className="v3-bottom-nav__icon-box">
              <V3Icon name={item.icon} size={22} />
              {item.badge && badgeCount > 0 ? (
                <span className="v3-bottom-nav__badge" aria-label={`ในตะกร้า ${badgeCount} ชิ้น`}>
                  {badgeCount > 99 ? "99+" : badgeCount}
                </span>
              ) : null}
            </span>
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
