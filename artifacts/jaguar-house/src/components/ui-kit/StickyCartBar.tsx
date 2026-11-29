"use client";

import { ActionButton } from "./ActionButton";
import { AssetIcon } from "./AssetIcon";
import { JAGUAR_ICON_PATHS } from "@/config/jaguarButtons";

export interface StickyCartBarProps {
  itemCount: number;
  totalBaht: number;
  goalItems?: number;
  unitLabel?: string;
  goalTitle?: string;
  goalReachedText?: string;
  ctaLabel?: string;
  ctaSubLabel?: string;
  checkoutHref?: string;
  loading?: boolean;
  disabled?: boolean;
  onCheckout?: () => void;
  className?: string;
}

export function StickyCartBar({
  itemCount,
  totalBaht,
  goalItems = 3,
  unitLabel = "ขวด",
  goalTitle = "ความคืบหน้าครบ 3 ขวด (UI Sandbox)",
  goalReachedText = "ครบเป้าหมายแล้ว ✓",
  ctaLabel = "สั่งซื้อทันที",
  ctaSubLabel = "CHECKOUT",
  checkoutHref,
  loading = false,
  disabled = false,
  onCheckout,
  className = "",
}: StickyCartBarProps) {
  const safeGoal = Math.max(1, goalItems);
  const progressPct = Math.min(100, Math.round((itemCount / safeGoal) * 100));
  const remaining = Math.max(0, safeGoal - itemCount);

  return (
    <aside
      aria-label="แถบสรุปตะกร้าสินค้า"
      className={`jg-sticky-cart ${className}`.trim()}
      data-testid="jaguar-sticky-cart-bar"
    >
      <div className="jg-sticky-cart__top">
        <div className="jg-sticky-cart__summary">
          <div className="jg-sticky-cart__icon-box">
            <AssetIcon
              src={JAGUAR_ICON_PATHS.svg.cart}
              type="svg"
              size={22}
              glowColor="neon"
            />
            {itemCount > 0 && (
              <span className="jg-sticky-cart__badge" data-testid="sticky-cart-badge">
                {itemCount}
              </span>
            )}
          </div>
          <div className="min-w-0">
            <p className="text-xs text-[var(--text-2)]">
              ตะกร้าของคุณ ({itemCount} {unitLabel})
            </p>
            <p
              className="font-mono text-lg font-extrabold tabular-nums text-[var(--gold-2)]"
              data-testid="sticky-cart-total"
            >
              ฿{totalBaht.toLocaleString("th-TH")}
            </p>
          </div>
        </div>

        <ActionButton
          variant="primary"
          size="md"
          subLabel={ctaSubLabel}
          href={checkoutHref}
          loading={loading}
          disabled={disabled || itemCount <= 0}
          onClick={onCheckout}
          data-testid="sticky-cart-cta"
        >
          {ctaLabel}
        </ActionButton>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-[var(--gold-2)]">{goalTitle}</span>
          <span className="font-mono text-[var(--text-2)]" data-testid="sticky-cart-goal-status">
            {remaining === 0 ? goalReachedText : `อีก ${remaining} ${unitLabel}`}
          </span>
        </div>
        <div
          className="jg-sticky-cart__progress-track"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={safeGoal}
          aria-valuenow={Math.min(itemCount, safeGoal)}
          aria-label={goalTitle}
        >
          <div
            className="jg-sticky-cart__progress-fill"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>
    </aside>
  );
}
