"use client";

import { useCallback, useEffect, useState } from "react";
import { MENU } from "./menu-data";

export const CART_STORAGE_KEY = "jaguar-menu-cart-v1";
const CART_EVENT = "jaguar-cart-change";

export type Cart = Record<string, number>;

function readCart(): Cart {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const clean: Cart = {};
    for (const m of MENU) {
      const q = Number(parsed[m.id]);
      if (Number.isInteger(q) && q > 0 && q <= 99) clean[m.id] = q;
    }
    return clean;
  } catch {
    return {};
  }
}

function writeCart(cart: Cart) {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch {
    /* storage unavailable */
  }
  window.dispatchEvent(new Event(CART_EVENT));
}

export function cartCount(cart: Cart): number {
  return Object.values(cart).reduce((a, b) => a + b, 0);
}

/** Cart persisted in localStorage and synced across components and tabs. */
export function useMenuCart() {
  const [cart, setCartState] = useState<Cart>({});

  useEffect(() => {
    const sync = () => setCartState(readCart());
    sync();
    window.addEventListener(CART_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(CART_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const change = useCallback((id: string, delta: number) => {
    const current = readCart();
    const q = Math.max(0, Math.min(99, (current[id] ?? 0) + delta));
    const next = { ...current };
    if (q === 0) delete next[id];
    else next[id] = q;
    writeCart(next);
  }, []);

  const addMany = useCallback((items: Record<string, number>) => {
    const current = readCart();
    const next = { ...current };
    for (const [id, delta] of Object.entries(items)) {
      if (!Number.isFinite(delta) || delta <= 0) continue;
      const q = Math.max(0, Math.min(99, (next[id] ?? 0) + Math.floor(delta)));
      if (q > 0) next[id] = q;
    }
    writeCart(next);
  }, []);

  const clear = useCallback(() => writeCart({}), []);

  return { cart, change, addMany, clear, count: cartCount(cart) };
}
