"use client";

import { useEffect, useState } from "react";
import type { JaguarAssetType, JaguarGlowColor } from "@/config/jaguarButtons";

export interface AssetIconProps {
  src: string;
  type: JaguarAssetType;
  size?: number;
  glowColor?: JaguarGlowColor;
  alt?: string;
  className?: string;
}

export function AssetIcon({
  src,
  type,
  size = 22,
  glowColor = "none",
  alt = "",
  className = "",
}: AssetIconProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src, type]);

  const glowClass =
    glowColor === "neon"
      ? "jg-asset-glow--neon"
      : glowColor === "gold"
        ? "jg-asset-glow--gold"
        : "";

  if (failed || !src) {
    return (
      <span
        role={alt ? "img" : undefined}
        aria-label={alt || undefined}
        aria-hidden={!alt || undefined}
        style={{ width: size, height: size }}
        className={`inline-grid place-items-center rounded-md border border-[var(--line)] bg-[var(--surface-2)] font-mono text-[10px] font-bold select-none ${glowClass} ${className}`.trim()}
        data-testid="asset-icon-fallback"
      >
        JG
      </span>
    );
  }

  if (type === "svg") {
    return (
      <span
        role={alt ? "img" : undefined}
        aria-label={alt || undefined}
        aria-hidden={!alt || undefined}
        style={{
          width: size,
          height: size,
          maskImage: `url("${src}")`,
          WebkitMaskImage: `url("${src}")`,
        }}
        className={`jg-asset-svg ${glowClass} ${className}`.trim()}
        data-asset-type="svg"
      >
        <img
          src={src}
          alt=""
          aria-hidden="true"
          className="sr-only"
          onError={() => setFailed(true)}
        />
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={size}
      height={size}
      draggable={false}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      style={{ width: size, height: size }}
      className={`jg-asset-png object-contain select-none ${glowClass} ${className}`.trim()}
      data-asset-type="png"
    />
  );
}
