"use client";

import { useCallback, useEffect, useState } from "react";
import { MENU } from "./menu-data";

export type StockStatus = "in_stock" | "low_stock" | "out_of_stock";

export type StockMap = Record<string, StockStatus>;

export const STOCK_STORAGE_KEY = "jaguar-menu-stock-v1";
const STOCK_EVENT = "jaguar-stock-change";

export const STOCK_META: Record<
  StockStatus,
  { label: string; shortLabel: string; tone: "emerald" | "gold" | "muted" }
> = {
  in_stock: {
    label: "● พร้อมส่ง",
    shortLabel: "พร้อมส่ง",
    tone: "emerald",
  },
  low_stock: {
    label: "⚡ ใกล้หมด",
    shortLabel: "ใกล้หมด",
    tone: "gold",
  },
  out_of_stock: {
    label: "หมดชั่วคราว",
    shortLabel: "หมดชั่วคราว",
    tone: "muted",
  },
};

function defaultStock(): StockMap {
  const map: StockMap = {};
  for (const item of MENU) {
    map[item.id] = "in_stock";
  }
  return map;
}

function readStock(): StockMap {
  const base = defaultStock();
  try {
    const raw = localStorage.getItem(STOCK_STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    for (const item of MENU) {
      const v = parsed[item.id];
      if (v === "in_stock" || v === "low_stock" || v === "out_of_stock") {
        base[item.id] = v;
      }
    }
    return base;
  } catch {
    return base;
  }
}

function writeStock(next: StockMap) {
  try {
    localStorage.setItem(STOCK_STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable */
  }
  window.dispatchEvent(new Event(STOCK_EVENT));
}

/** Live 3-level menu stock status synced across /order, /cart, /staff, and /owner tabs. */
export function useMenuStock() {
  const [stock, setStockState] = useState<StockMap>(defaultStock);

  useEffect(() => {
    const sync = () => setStockState(readStock());
    sync();
    window.addEventListener(STOCK_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(STOCK_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const setItemStatus = useCallback((id: string, status: StockStatus) => {
    const current = readStock();
    writeStock({ ...current, [id]: status });
  }, []);

  const resetAllInStock = useCallback(() => {
    writeStock(defaultStock());
  }, []);

  const getStatus = useCallback(
    (id: string): StockStatus => stock[id] ?? "in_stock",
    [stock],
  );

  return { stock, getStatus, setItemStatus, resetAllInStock };
}
