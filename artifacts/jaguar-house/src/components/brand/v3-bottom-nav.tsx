"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { V3Icon, type V3IconName } from "./v3-icon";
import { useMenuCart } from "./use-menu-cart";

type V3BottomNavMode = "card" | "order";

type V3BottomNavProps = {
  /** Optional override; by default the badge reads the shared localStorage cart. */
  cartCount?: number;
  /** Dedicated navigation section: "card" for loyalty pass routes, "order" for storefront ordering routes. */
  mode?: V3BottomNavMode;
};

type NavItem = {
  href: string;
  label: string;
  icon: V3IconName;
  img3d?: string;
  match: (pathname: string) => boolean;
  testId: string;
  badge?: boolean;
};

const CARD_NAV_ITEMS: readonly NavItem[] = [
  {
    href: "/card",
    label: "บัตรกระท่อม",
    icon: "nav_vip",
    img3d: "/ui/luxury-3d-2026/bottom_nav/tab-kratom-card.png",
    match: (p) => p === "/" || p === "/card",
    testId: "nav-card",
  },
  {
    href: "/card/cannabis",
    label: "บัตรกัญชา",
    icon: "leaf",
    img3d: "/ui/luxury-3d-2026/bottom_nav/tab-cannabis-card-active.png",
    match: (p) => p === "/card/cannabis" || p === "/cannabis-card",
    testId: "nav-cannabis-card",
  },
  {
    href: "/redeem",
    label: "แลกรางวัล",
    icon: "gift",
    img3d: "/ui/luxury-3d-2026/bottom_nav/tab-rewards.png",
    match: (p) => p === "/redeem",
    testId: "nav-redeem",
  },
];

const ORDER_NAV_ITEMS: readonly NavItem[] = [
  {
    href: "/order",
    label: "สั่งซื้อ",
    icon: "nav_menu",
    match: (p) => p === "/order" || p === "/menu",
    testId: "nav-menu",
  },
  {
    href: "/cart",
    label: "ตะกร้า",
    icon: "nav_cart",
    match: (p) => p === "/cart",
    testId: "nav-cart",
    badge: true,
  },
  {
    href: "/track",
    label: "ติดตาม",
    icon: "nav_track",
    match: (p) => p === "/track",
    testId: "nav-track",
  },
];

function inferMode(pathname: string): V3BottomNavMode {
  if (
    pathname === "/order" ||
    pathname === "/menu" ||
    pathname === "/cart" ||
    pathname === "/track"
  ) {
    return "order";
  }
  return "card";
}

/** Mobile-only (hidden ≥768px) capsule bottom navigation separated cleanly by URL role (card vs order). */
export function V3BottomNav({ cartCount, mode }: V3BottomNavProps) {
  const pathname = usePathname() ?? "/";
  const { count } = useMenuCart();
  const badgeCount = cartCount ?? count;
  const resolvedMode = mode ?? inferMode(pathname);
  const items = resolvedMode === "order" ? ORDER_NAV_ITEMS : CARD_NAV_ITEMS;

  return (
    <nav
      aria-label={resolvedMode === "order" ? "เมนูสั่งซื้อ (มือถือ)" : "เมนูบัตรสมาชิก (มือถือ)"}
      className="v3-bottom-nav"
      data-cols="3"
      data-mode={resolvedMode}
      data-testid="v3-bottom-nav"
    >
      {items.map((item) => {
        const active = item.match(pathname);
        if (item.img3d) {
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              data-testid={item.testId}
              className="is-3d-tab"
            >
              <img src={item.img3d} alt={item.label} />
              <span className="sr-only">{item.label}</span>
            </Link>
          );
        }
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
