"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Reloads the dashboard's numbers every minute while the page is open. */
export function AutoRefresh({ seconds = 60 }: { seconds?: number }) {
  const router = useRouter();
  useEffect(() => {
    const id = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, seconds * 1000);
    return () => clearInterval(id);
  }, [router, seconds]);
  return null;
}
