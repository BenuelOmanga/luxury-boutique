"use client";

import { useSyncExternalStore } from "react";
import { BAG_LIMITS, cleanBagItems, type BagItem } from "./checkout";

/*
 * The shopping bag lives in the shopper's own browser (localStorage), so no
 * account is needed. It only holds product ids, sizes and quantities;
 * prices and stock are always re-read from the database.
 */
const KEY = "redlady-bag-v1";
const EMPTY: BagItem[] = [];
const listeners = new Set<() => void>();
let cache: { raw: string | null; items: BagItem[] } = { raw: null, items: EMPTY };

function read(): BagItem[] {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    return EMPTY;
  }
  if (raw === cache.raw) return cache.items;
  let items = EMPTY;
  try {
    items = raw ? cleanBagItems(JSON.parse(raw)) : EMPTY;
  } catch {
    items = EMPTY;
  }
  cache = { raw, items };
  return items;
}

function write(items: BagItem[]) {
  try {
    if (items.length === 0) window.localStorage.removeItem(KEY);
    else window.localStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    // Private browsing with storage blocked: the bag just won't persist.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useBag(): BagItem[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function addToBag(productId: string, size: string, quantity = 1) {
  const items = read().map((i) => ({ ...i }));
  const line = items.find((i) => i.productId === productId && i.size === size);
  if (line) line.quantity = Math.min(BAG_LIMITS.maxQuantity, line.quantity + quantity);
  else items.push({ productId, size, quantity });
  write(cleanBagItems(items));
}

export function setBagQuantity(productId: string, size: string, quantity: number) {
  const items = read()
    .map((i) => (i.productId === productId && i.size === size ? { ...i, quantity } : i))
    .filter((i) => i.quantity > 0);
  write(cleanBagItems(items));
}

export function clearBag() {
  write([]);
}

export function bagCount(items: BagItem[]): number {
  return items.reduce((n, i) => n + i.quantity, 0);
}
