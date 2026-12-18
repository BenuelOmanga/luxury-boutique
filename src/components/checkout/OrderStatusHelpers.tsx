"use client";

import { useEffect } from "react";
import { clearBag } from "@/lib/bag-store";

/** Empties the shopper's bag once their payment is confirmed. */
export function ClearBagOnce() {
  useEffect(() => {
    clearBag();
  }, []);
  return null;
}
