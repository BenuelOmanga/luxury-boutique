"use client";

import { updateOrder } from "@/app/actions/admin";
import { ConfirmButton } from "./ConfirmButton";

const btn = "rounded-lg border px-4 py-3 text-base";

export function OrderActions({
  id,
  number,
  canDeliver,
  canRefund,
  canErase,
  pickup,
}: {
  id: string;
  number: string;
  canDeliver: boolean;
  canRefund: boolean;
  canErase: boolean;
  pickup: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {canDeliver && (
        <ConfirmButton
          label={pickup ? "✓ Mark as collected" : "✓ Mark as delivered"}
          question={`Has order ${number} been ${pickup ? "collected" : "delivered"}?`}
          confirmLabel={pickup ? "Yes, collected" : "Yes, delivered"}
          onConfirm={() => updateOrder(id, "delivered")}
          className={`${btn} border-ink bg-ink text-ivory`}
        />
      )}
      {canRefund && (
        <ConfirmButton
          label="Mark as refunded"
          question={`Have you refunded order ${number}?`}
          detail="First refund the customer in your Paystack dashboard (Transactions → open the payment → Refund). Then tap below to close this order."
          confirmLabel="Yes, I refunded it"
          onConfirm={() => updateOrder(id, "refunded")}
          className={`${btn} border-wine text-wine`}
        />
      )}
      {canErase && (
        <ConfirmButton
          label="Erase customer details"
          question="Erase this customer's details?"
          detail="Use this when a customer asks you to delete their data. Their name, email, phone and address are removed for good. The sale itself stays in your reports."
          confirmLabel="Erase details"
          danger
          onConfirm={() => updateOrder(id, "erase")}
          className={`${btn} border-ink/20 text-stone`}
        />
      )}
    </div>
  );
}
