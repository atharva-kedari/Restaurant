"use client";
import { useSyncExternalStore } from "react";

export type CartLine = { key: string; itemId: string; optionIds: string[]; quantity: number };

const STORAGE = "cart-v1";
const empty: CartLine[] = [];
let lines: CartLine[] | undefined;
const listeners = new Set<() => void>();

function read(): CartLine[] {
  if (lines) return lines;
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE) ?? "[]");
    lines = Array.isArray(saved) ? (saved as CartLine[]) : [];
  } catch {
    lines = [];
  }
  return lines;
}

export function setCart(next: CartLine[]) {
  lines = next;
  try { localStorage.setItem(STORAGE, JSON.stringify(next)); } catch { /* storage blocked: keep in memory */ }
  listeners.forEach((notify) => notify());
}

export function addToCart(itemId: string, optionIds: string[]) {
  const key = `${itemId}:${[...optionIds].sort().join(",")}`;
  const found = read().find((l) => l.key === key);
  setCart(found
    ? read().map((l) => (l === found ? { ...l, quantity: Math.min(20, l.quantity + 1) } : l))
    : [...read(), { key, itemId, optionIds, quantity: 1 }]);
}

export function useCart() {
  return useSyncExternalStore((notify) => { listeners.add(notify); return () => { listeners.delete(notify); }; }, read, () => empty);
}
