import type { ReactNode } from "react";

export type V3IconName =
  | "qr"
  | "history"
  | "gift"
  | "crown"
  | "sprout"
  | "leaf"
  | "member"
  | "id_card"
  | "shield_check"
  | "check"
  | "cancel"
  | "refresh"
  | "arrow_right"
  | "house"
  | "sparkles"
  | "error"
  | "log_out"
  | "phone"
  | "map_pin"
  | "cart"
  | "menu"
  | "truck"
  | "chat";

/* Glyphs sourced from design-system/icons.svg (theSVG, MIT License, 24x24 stroke 1.75). */
const GLYPHS: Record<V3IconName, ReactNode> = {
  qr: (
    <>
      <rect x="3" y="3" width="7" height="7" />
      <rect x="14" y="3" width="7" height="7" />
      <rect x="3" y="14" width="7" height="7" />
      <rect x="5.6" y="5.6" width="1.8" height="1.8" />
      <rect x="16.6" y="5.6" width="1.8" height="1.8" />
      <rect x="5.6" y="16.6" width="1.8" height="1.8" />
      <line x1="14" y1="14" x2="17" y2="14" />
      <line x1="20" y1="14" x2="21" y2="14" />
      <line x1="14" y1="17.5" x2="14" y2="21" />
      <line x1="17.5" y1="17" x2="21" y2="17" />
      <line x1="18" y1="20" x2="21" y2="20" />
    </>
  ),
  history: (
    <>
      <circle cx="12" cy="12" r="9" />
      <polyline points="12 7 12 12 15.5 14" />
    </>
  ),
  gift: (
    <>
      <rect x="5" y="12.5" width="14" height="8.5" />
      <rect x="3.5" y="8.5" width="17" height="4" />
      <line x1="12" y1="8.5" x2="12" y2="21" />
      <polygon points="12 8.5 8.5 4 5.5 6 8 8.5" />
      <polygon points="12 8.5 15.5 4 18.5 6 16 8.5" />
    </>
  ),
  crown: (
    <>
      <polygon points="3 18 3 8 8 12 12 5 16 12 21 8 21 18" />
      <line x1="3" y1="21" x2="21" y2="21" />
    </>
  ),
  sprout: (
    <>
      <line x1="12" y1="21" x2="12" y2="12" />
      <polygon points="12 15 5 14 3.5 8 10 9" />
      <polygon points="12 12 13 5.5 20.5 3.5 19.5 10.5" />
    </>
  ),
  leaf: (
    <>
      <path d="M12 7c4 1.5 5 5.5 0 10-5-4.5-4-8.5 0-10Z" />
      <path d="M12 9.5V15" />
    </>
  ),
  member: (
    <>
      <circle cx="12" cy="8" r="4" />
      <polyline points="4.5 20.5 4.5 19 8 15.5 16 15.5 19.5 19 19.5 20.5" />
    </>
  ),
  id_card: (
    <>
      <rect x="5" y="3" width="14" height="18" />
      <line x1="10" y1="6.5" x2="14" y2="6.5" />
      <circle cx="12" cy="11" r="2.5" />
      <polyline points="8.5 18.5 9.5 16.5 14.5 16.5 15.5 18.5" />
    </>
  ),
  shield_check: (
    <>
      <path d="M12 3L19.5 6V12L12 21L4.5 12V6Z" />
      <polyline points="8.5 11.5 11 14 15.5 9.5" />
    </>
  ),
  check: <polyline points="5 12.5 10 17.5 19 8.5" />,
  cancel: (
    <>
      <line x1="6" y1="6" x2="18" y2="18" />
      <line x1="18" y1="6" x2="6" y2="18" />
    </>
  ),
  refresh: (
    <>
      <path d="M19.5 12A7.5 7.5 0 1 1 15 5.1" />
      <polyline points="15.5 1.5 15.5 5.5 19.5 5.5" />
    </>
  ),
  arrow_right: (
    <>
      <line x1="4" y1="12" x2="20" y2="12" />
      <polyline points="14 6 20 12 14 18" />
    </>
  ),
  house: (
    <>
      <path d="M12 4L20.5 11.5H18V20H6V11.5H3.5Z" />
      <polyline points="10 20 10 14 14 14 14 20" />
    </>
  ),
  sparkles: (
    <>
      <polygon points="10 5 11.8 11.2 18 13 11.8 14.8 10 21 8.2 14.8 2 13 8.2 11.2" />
      <polygon points="19 2.5 19.7 4.3 21.5 5 19.7 5.7 19 7.5 18.3 5.7 16.5 5 18.3 4.3" />
    </>
  ),
  error: (
    <>
      <circle cx="12" cy="12" r="9.5" />
      <line x1="12" y1="7.5" x2="12" y2="13" />
      <line x1="12" y1="16" x2="12" y2="16.5" />
    </>
  ),
  log_out: (
    <>
      <path d="M10 4H4V20H10" />
      <line x1="9.5" y1="12" x2="20.5" y2="12" />
      <polyline points="16 7.5 20.5 12 16 16.5" />
    </>
  ),
  phone: (
    <path d="M5.5 4.5h3.2l1.4 3.8-2 1.6a12.5 12.5 0 0 0 6 6l1.6-2 3.8 1.4v3.2a1.8 1.8 0 0 1-2 1.8A15.8 15.8 0 0 1 3.7 6.5a1.8 1.8 0 0 1 1.8-2Z" />
  ),
  map_pin: (
    <>
      <path d="M12 21s-6.5-5.8-6.5-11a6.5 6.5 0 1 1 13 0c0 5.2-6.5 11-6.5 11Z" />
      <circle cx="12" cy="10" r="2.3" />
    </>
  ),
  cart: (
    <>
      <circle cx="9" cy="20" r="1.4" />
      <circle cx="17" cy="20" r="1.4" />
      <path d="M3 4h2.2l2.4 10.6a2 2 0 0 0 2 1.4h7.8a2 2 0 0 0 1.9-1.5L21 8H7" />
    </>
  ),
  menu: (
    <>
      <rect x="9" y="2.5" width="6" height="3" rx="1" />
      <path d="M10 5.5v2L7.8 9.8A3 3 0 0 0 7 11.9V19a2.5 2.5 0 0 0 2.5 2.5h5A2.5 2.5 0 0 0 17 19v-7.1a3 3 0 0 0-.8-2.1L14 7.5v-2" />
      <line x1="7" y1="13.5" x2="17" y2="13.5" />
    </>
  ),
  truck: (
    <>
      <rect x="2.5" y="6" width="11" height="10" />
      <polyline points="13.5 9.5 17.5 9.5 21 13 21 16 13.5 16" />
      <circle cx="7" cy="18" r="1.8" />
      <circle cx="17" cy="18" r="1.8" />
    </>
  ),
  chat: (
    <path d="M20.5 11.5a8 8 0 0 1-11.6 7.2L3.5 20.5l1.8-5A8 8 0 1 1 20.5 11.5Z" />
  ),
};

export function V3Icon({
  name,
  size = 20,
  className,
}: {
  name: V3IconName;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      className={`ic${className ? ` ${className}` : ""}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      {GLYPHS[name]}
    </svg>
  );
}
