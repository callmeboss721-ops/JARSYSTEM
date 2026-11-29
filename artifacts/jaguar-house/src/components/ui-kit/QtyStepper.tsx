"use client";

import { AssetIcon } from "./AssetIcon";
import { JAGUAR_ICON_PATHS } from "@/config/jaguarButtons";

export interface QtyStepperProps {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  tone?: "neon" | "gold";
  itemLabel?: string;
  disabled?: boolean;
  className?: string;
}

export function QtyStepper({
  value,
  onChange,
  min = 0,
  max = 99,
  tone = "neon",
  itemLabel = "สินค้า",
  disabled = false,
  className = "",
}: QtyStepperProps) {
  const canDecrease = !disabled && value > min;
  const canIncrease = !disabled && value < max;

  return (
    <div
      className={`jg-stepper ${className}`.trim()}
      data-tone={tone}
      role="group"
      aria-label={`ปรับจำนวน ${itemLabel}`}
    >
      <button
        type="button"
        className="jg-stepper__btn"
        disabled={!canDecrease}
        aria-label={`ลดจำนวน ${itemLabel}`}
        onClick={() => {
          if (canDecrease) onChange(Math.max(min, value - 1));
        }}
      >
        <AssetIcon src={JAGUAR_ICON_PATHS.svg.minus} type="svg" size={16} />
      </button>
      <output className="jg-stepper__qty" aria-live="polite">
        {value}
      </output>
      <button
        type="button"
        className="jg-stepper__btn jg-stepper__btn--plus"
        disabled={!canIncrease}
        aria-label={`เพิ่มจำนวน ${itemLabel}`}
        onClick={() => {
          if (canIncrease) onChange(Math.min(max, value + 1));
        }}
      >
        <AssetIcon src={JAGUAR_ICON_PATHS.svg.plus} type="svg" size={16} />
      </button>
    </div>
  );
}
