"use client";

import type { ReactNode } from "react";
import { AssetIcon } from "./AssetIcon";
import type { JaguarAssetType } from "@/config/jaguarButtons";

export interface FilterPillButtonProps {
  active?: boolean;
  tone?: "neon" | "gold";
  iconSrc?: string;
  iconType?: JaguarAssetType;
  countBadge?: number;
  disabled?: boolean;
  onClick?: () => void;
  children: ReactNode;
}

export function FilterPillButton({
  active = false,
  tone = "neon",
  iconSrc,
  iconType = "svg",
  countBadge,
  disabled = false,
  onClick,
  children,
}: FilterPillButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      aria-pressed={active}
      data-active={active}
      data-tone={tone}
      onClick={onClick}
      className="jg-filter-pill"
    >
      {iconSrc && (
        <AssetIcon
          src={iconSrc}
          type={iconType}
          size={17}
          glowColor={active && iconType === "png" ? tone : "none"}
        />
      )}
      <span>{children}</span>
      {typeof countBadge === "number" && countBadge > 0 && (
        <span className="font-mono text-[11px] opacity-80">({countBadge})</span>
      )}
    </button>
  );
}

export function FilterPillBar({
  label = "ตัวกรองหมวดหมู่",
  children,
  className = "",
}: {
  label?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={`jg-filter-row ${className}`.trim()}
    >
      {children}
    </div>
  );
}
