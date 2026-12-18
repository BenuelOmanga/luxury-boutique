"use server";

import { createPublicClient } from "@/lib/supabase/server";
import { isUuid, normaliseEmail } from "@/lib/validation";

export type NotifyState =
  | { status: "idle" }
  | { status: "done" }
  | { status: "error"; message: string };

/**
 * Saves a shopper's email for "Notify Me When Back".
 * Uses shopper permissions only: the database accepts the email for a
 * live product and never lets shoppers read the list back.
 */
export async function requestBackInStock(_prev: NotifyState, formData: FormData): Promise<NotifyState> {
  const productId = formData.get("productId");
  const sizeRaw = formData.get("size");
  const email = normaliseEmail(formData.get("email"));
  const size = typeof sizeRaw === "string" ? sizeRaw.trim().slice(0, 30) : "";

  if (!isUuid(productId)) return { status: "error", message: "Please reload the page and try again." };
  if (!email) return { status: "error", message: "Please enter a valid email address." };

  const supabase = createPublicClient();
  const { error } = await supabase
    .from("notify_requests")
    .insert({ product_id: productId, size_label: size || null, email });

  // 23505 = already on the list, which is fine for the shopper.
  if (error && error.code !== "23505") {
    return { status: "error", message: "Sorry, we couldn't save that. Please try again." };
  }
  return { status: "done" };
}
