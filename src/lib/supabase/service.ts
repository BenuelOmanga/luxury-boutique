import "server-only";
import { createClient } from "@supabase/supabase-js";
import { supabaseEnv } from "@/lib/env";

/**
 * Server-only client with the Supabase SECRET key (Vercel env var
 * SUPABASE_SECRET_KEY, starts with sb_secret_). It is used for exactly two
 * jobs: saving a pending order at checkout and confirming a payment from
 * Paystack's webhook. Those database functions refuse every other caller.
 * Never import this file into a "use client" component.
 */
export function createServiceClient() {
  const { url } = supabaseEnv();
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!key) throw new PaymentsNotConfigured("SUPABASE_SECRET_KEY");
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export class PaymentsNotConfigured extends Error {
  constructor(setting: string) {
    super(`Payments are not set up yet: missing ${setting} in Vercel environment variables.`);
    this.name = "PaymentsNotConfigured";
  }
}
