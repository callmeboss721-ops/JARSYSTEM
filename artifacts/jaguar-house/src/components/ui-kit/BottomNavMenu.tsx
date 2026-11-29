"use client";

import Link from "next/link";
import { AssetIcon } from "./AssetIcon";
import {
  JAGUAR_BOTTOM_NAV_ITEMS,
  type JaguarAssetType,
  type JaguarBottomNavItem,
} from "@/config/jaguarButtons";

export interface BottomNavMenuProps {
  items?: readonly JaguarBottomNavItem[];
  activeId?: JaguarBottomNavItem["id"];
  iconMode?: JaguarAssetType;
  cartCount?: number;
  pointsBadge?: number;
  docked?: boolean;
  interactiveMode?: boolean;
  onSelect?: (item: JaguarBottomNavItem) => void;
  className?: string;
}

export function BottomNavMenu({
  items = JAGUAR_BOTTOM_NAV_ITEMS,
  activeId = "order",
  iconMode = "svg",
  cartCount = 0,
  pointsBadge = 0,
  docked = false,
  interactiveMode = false,
  onSelect,
  className = "",
}: BottomNavMenuProps) {
  return (
    <nav
      aria-label="แถบเมนูหลัก JAGUAR SPK"
      className={`jg-bottom-nav ${docked ? "jg-bottom-nav--docked" : ""} ${className}`.trim()}
      data-testid="jaguar-bottom-nav-menu"
    >
      {items.map((item) => {
        const isActive = item.id === activeId;
        const src = iconMode === "png" ? item.pngSrc : item.svgSrc;
        const badgeValue =
          item.badgeKind === "cart"
            ? cartCount
            : item.badgeKind === "points"
              ? pointsBadge
              : 0;

        const content = (
          <>
            <span className="jg-bottom-nav__icon-wrap">
              <AssetIcon
                src={src}
                type={iconMode}
                size={iconMode === "png" ? 26 : 22}
                glowColor={
                  isActive
                    ? item.id === "card"
                      ? "gold"
                      : "neon"
                    : "none"
                }
              />
              {badgeValue > 0 && (
                <span className="jg-bottom-nav__badge" aria-label={`แจ้งเตือน ${badgeValue}`}>
                  {badgeValue}
                </span>
              )}
            </span>
            <span className="jg-bottom-nav__label">{item.label}</span>
            <span className="jg-bottom-nav__sub">{item.subLabel}</span>
          </>
        );

        if (interactiveMode || onSelect) {
          return (
            <button
              key={item.id}
              type="button"
              data-active={isActive}
              aria-current={isActive ? "page" : undefined}
              data-testid={`bottom-nav-item-${item.id}`}
              className="jg-bottom-nav__item"
              onClick={() => onSelect?.(item)}
            >
              {content}
            </button>
          );
        }

        if (item.external) {
          return (
            <a
              key={item.id}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              data-active={isActive}
              data-testid={`bottom-nav-item-${item.id}`}
              className="jg-bottom-nav__item"
            >
              {content}
            </a>
          );
        }

        return (
          <Link
            key={item.id}
            href={item.href}
            data-active={isActive}
            aria-current={isActive ? "page" : undefined}
            data-testid={`bottom-nav-item-${item.id}`}
            className="jg-bottom-nav__item"
          >
            {content}
          </Link>
        );
      })}
    </nav>
  );
}
