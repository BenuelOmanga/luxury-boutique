"use client";

import { deleteProduct, setProductVisibility } from "@/app/actions/admin";
import { ConfirmButton } from "./ConfirmButton";

const btn = "rounded-lg border px-4 py-3 text-base";

export function ProductActions({ id, name, visible }: { id: string; name: string; visible: boolean }) {
  return (
    <>
      <ConfirmButton
        label={visible ? "Hide from shop" : "Show in shop"}
        question={visible ? `Hide "${name}"?` : `Show "${name}" in the shop?`}
        detail={
          visible
            ? "Shoppers won't see it. You can show it again any time."
            : "Shoppers will be able to see and buy it."
        }
        confirmLabel={visible ? "Yes, hide it" : "Yes, show it"}
        onConfirm={() => setProductVisibility(id, !visible)}
        className={`${btn} border-ink/20`}
      />
      <ConfirmButton
        label="Delete"
        question={`Delete "${name}" forever?`}
        detail="Its photos will be deleted too. This can't be undone. If you might sell it again, choose Hide instead."
        confirmLabel="Yes, delete forever"
        onConfirm={() => deleteProduct(id)}
        danger
        className={`${btn} border-wine/30 text-wine`}
      />
    </>
  );
}
