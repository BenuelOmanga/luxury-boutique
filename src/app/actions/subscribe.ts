"use server";

import { normaliseKenyanPhone } from "@/lib/checkout";
import { createPublicClient } from "@/lib/supabase/server";
import { normaliseEmail } from "@/lib/validation";

export type SubscribeState =
  | { status: "idle" }
  | { status: "done" }
  | { status: "error"; message: string; email?: string; phone?: string };

/**
 * "Get updates" sign-up. Saved with shopper permissions only: the database
 * lets shoppers add themselves and never lets them read the list.
 */
export async function subscribe(_prev: SubscribeState, formData: FormData): Promise<SubscribeState> {
  // Hidden "website" box: people never fill it in, simple spam bots do.
  if (String(formData.get("website") ?? "") !== "") return { status: "done" };

  const rawEmail = String(formData.get("email") ?? "").trim();
  const rawPhone = String(formData.get("phone") ?? "").trim();
  const keep = { email: rawEmail.slice(0, 254), phone: rawPhone.slice(0, 20) };

  const email = rawEmail ? normaliseEmail(rawEmail) : null;
  const phone = rawPhone ? normaliseKenyanPhone(rawPhone) : null;
  if (!rawEmail && !rawPhone) return { status: "error", message: "Please enter your email or WhatsApp number.", ...keep };
  if (rawEmail && !email) return { status: "error", message: "Please check your email address.", ...keep };
  if (rawPhone && !phone) return { status: "error", message: "Please enter a Kenyan number, for example 0712 345 678.", ...keep };
  if (formData.get("consent") !== "on") {
    return { status: "error", message: "Please tick the box to agree to receive updates.", ...keep };
  }

  const { error } = await createPublicClient().from("subscribers").insert({ email, phone });
  // 23505 = already subscribed, which is fine for the shopper.
  if (error && error.code !== "23505") {
    console.error("subscribe failed", error.code, error.message);
    return { status: "error", message: "Sorry, we couldn't save that. Please try again.", ...keep };
  }
  return { status: "done" };
}
