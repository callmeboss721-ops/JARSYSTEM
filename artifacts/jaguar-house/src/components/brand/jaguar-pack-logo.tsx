import Image from "next/image";

/**
 * Official JAGUAR SPK HD Street Badge Logo from jaguar_spk_logo_hd_pack_2026.
 * Renders crisp transparent HD artwork across Wallet Pass, topbars, and headers.
 */
export function JaguarPackLogo({ size = 36, title = "โลโก้ JAGUAR SPK" }: { size?: number; title?: string }) {
  return (
    <Image
      src="/brand/logo-hd-2026/jaguar_spk_logo_street_badge.png"
      alt={title}
      width={size}
      height={size}
      sizes={`${size}px`}
      data-testid="pack-logo-icon"
      style={{ borderRadius: "10px", objectFit: "cover", display: "block" }}
    />
  );
}
