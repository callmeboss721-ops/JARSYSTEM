"use client";

import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { AssetIcon } from "./AssetIcon";
import type {
  JaguarAssetType,
  JaguarButtonSize,
  JaguarButtonVariant,
  JaguarGlowColor,
} from "@/config/jaguarButtons";

export interface ActionButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type"> {
  variant?: JaguarButtonVariant;
  size?: JaguarButtonSize;
  type?: "button" | "submit" | "reset";
  subLabel?: string;
  iconSrc?: string;
  iconType?: JaguarAssetType;
  iconSize?: number;
  iconGlow?: JaguarGlowColor;
  iconAlt?: string;
  trailingIconSrc?: string;
  trailingIconType?: JaguarAssetType;
  loading?: boolean;
  fullWidth?: boolean;
  fabTone?: "neon" | "gold";
  href?: string;
  external?: boolean;
  children?: ReactNode;
}

export function ActionButton({
  variant = "primary",
  size = "md",
  type = "button",
  subLabel,
  iconSrc,
  iconType = "svg",
  iconSize,
  iconGlow = "none",
  iconAlt = "",
  trailingIconSrc,
  trailingIconType = "svg",
  loading = false,
  disabled = false,
  fullWidth = false,
  fabTone = "neon",
  href,
  external = false,
  className = "",
  children,
  ...rest
}: ActionButtonProps) {
  const isDisabled = disabled || loading;
  const resolvedIconSize =
    iconSize ?? (variant === "fab" ? 24 : size === "lg" ? 22 : size === "sm" ? 17 : 20);
  const sizeClass =
    variant === "icon-only" || variant === "fab" ? "" : `jg-btn--${size}`;
  const classes = [
    "jg-btn",
    `jg-btn--${variant}`,
    sizeClass,
    fullWidth ? "w-full" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const inner = (
    <>
      {loading ? (
        <span className="jg-spinner" aria-hidden="true" data-testid="action-btn-spinner" />
      ) : iconSrc ? (
        <AssetIcon
          src={iconSrc}
          type={iconType}
          size={resolvedIconSize}
          glowColor={iconGlow}
          alt={iconAlt}
        />
      ) : null}
      {children != null && variant !== "icon-only" && variant !== "fab" && (
        subLabel ? (
          <span className="jg-btn__copy">
            <span>{children}</span>
            <span className="jg-btn__sub">{subLabel}</span>
          </span>
        ) : (
          <span>{children}</span>
        )
      )}
      {!loading && trailingIconSrc && (
        <AssetIcon
          src={trailingIconSrc}
          type={trailingIconType}
          size={Math.max(16, resolvedIconSize - 2)}
          glowColor="none"
          alt=""
        />
      )}
    </>
  );

  if (href && !isDisabled) {
    const isExternalUrl =
      external ||
      href.startsWith("http://") ||
      href.startsWith("https://") ||
      href.startsWith("tel:");
    if (isExternalUrl) {
      return (
        <a
          href={href}
          target={href.startsWith("tel:") ? undefined : "_blank"}
          rel={href.startsWith("tel:") ? undefined : "noopener noreferrer"}
          className={classes}
          data-tone={variant === "fab" ? fabTone : undefined}
          aria-label={rest["aria-label"]}
        >
          {inner}
        </a>
      );
    }
    return (
      <Link
        href={href}
        className={classes}
        data-tone={variant === "fab" ? fabTone : undefined}
        aria-label={rest["aria-label"]}
      >
        {inner}
      </Link>
    );
  }

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      data-tone={variant === "fab" ? fabTone : undefined}
      className={classes}
      {...rest}
    >
      {inner}
    </button>
  );
}
