import { useId } from "react";

/**
 * JAGUAR SPK round "JS" logo from jaguar_spk_svg_pack_2026 (brand/logo-icon.svg).
 * Inlined (instead of <img>) so the text uses the page's loaded Kanit web font —
 * fonts inside an <img>-loaded SVG never load and would fall back to Arial Black.
 * Colours are the pack's brand artwork values (same as the source .svg file).
 */
export function JaguarPackLogo({ size = 36, title = "โลโก้ JAGUAR SPK" }: { size?: number; title?: string }) {
  const uid = useId().replace(/:/g, "");
  const bg = `jpl-bg-${uid}`;
  const ring = `jpl-ring-${uid}`;
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" role="img" aria-label={title} data-testid="pack-logo-icon">
      <defs>
        <linearGradient id={bg} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0F2C1B" />
          <stop offset="100%" stopColor="#050D08" />
        </linearGradient>
        <linearGradient id={ring} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#A6FF00" />
          <stop offset="50%" stopColor="#00A651" />
          <stop offset="100%" stopColor="#FFC400" />
        </linearGradient>
      </defs>
      <circle cx="128" cy="128" r="120" fill={`url(#${bg})`} stroke={`url(#${ring})`} strokeWidth="10" />
      <path d="M92 84l10-20 14 14 12-18 12 18 14-14 10 20z" fill="#FFC400" />
      <text
        x="128"
        y="154"
        textAnchor="middle"
        style={{ fontFamily: "var(--font-display), Kanit, sans-serif" }}
        fontWeight="800"
        fontSize="68"
        fill="#A6FF00"
      >
        JS
      </text>
      <text
        x="128"
        y="192"
        textAnchor="middle"
        style={{ fontFamily: "var(--font-display), Kanit, sans-serif" }}
        fontWeight="800"
        fontSize="26"
        fill="#FFC400"
        letterSpacing="4"
      >
        SPK
      </text>
    </svg>
  );
}
