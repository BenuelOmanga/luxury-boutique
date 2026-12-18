"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cleanBagItems, newPaymentReference, validateCheckout } from "@/lib/checkout";
import { initializeTransaction, paymentsMode } from "@/lib/paystack";
import { createPublicClient } from "@/lib/supabase/server";
import { createServiceClient, PaymentsNotConfigured } from "@/lib/supabase/service";

export type BagLine = {
  productId: string;
  slug: string;
  name: string;
  brand: string;
  size: string;
  quantity: number;
  priceKes: number;
  stock: number;
  imagePath?: string;
  available: boolean;
};

/**
 * Fresh details for the lines in a shopper's bag: name, live price, stock
 * and photo. Shopper permissions only (hidden products are never returned).
 */
export async function getBagDetails(raw: unknown): Promise<BagLine[]> {
  const items = cleanBagItems(raw);
  if (items.length === 0) return [];
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("products")
    .select("id, slug, name, brand, price_kes, status, product_sizes (label, stock), product_images (path, sort_order)")
    .in("id", [...new Set(items.map((i) => i.productId))]);
  if (error) throw new Error("Could not load your bag.");

  type Row = {
    id: string; slug: string; name: string; brand: string; price_kes: number; status: string;
    product_sizes: { label: string; stock: number }[];
    product_images: { path: string; sort_order: number }[];
  };
  const byId = new Map((data as unknown as Row[]).map((p) => [p.id, p]));
  return items.map((i) => {
    const p = byId.get(i.productId);
    const size = p?.product_sizes.find((s) => s.label === i.size);
    const cover = p ? [...p.product_images].sort((a, b) => a.sort_order - b.sort_order)[0] : undefined;
    return {
      productId: i.productId,
      slug: p?.slug ?? "",
      name: p?.name ?? "This item is no longer available",
      brand: p?.brand ?? "",
      size: i.size,
      quantity: i.quantity,
      priceKes: p?.price_kes ?? 0,
      stock: size?.stock ?? 0,
      imagePath: cover?.path,
      available: Boolean(p && p.status === "active" && size),
    };
  });
}

export type CheckoutState = {
  errors?: Record<string, string>;
  message?: string;
  values?: Record<string, string>;
};

/** The public address of this website, used for Paystack's return link. */
async function siteUrl(): Promise<string> {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  const h = await headers();
  const host = h.get("host") ?? "localhost:3000";
  const proto = host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https";
  return `${proto}://${host}`;
}

/**
 * The shopper pressed "Pay". We check their details, save a PENDING order
 * (priced from the database), then send them to Paystack's secure page.
 * Stock is NOT reduced here: only when Paystack confirms the payment.
 */
export async function startCheckout(_prev: CheckoutState, formData: FormData): Promise<CheckoutState> {
  const values = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    deliveryMethod: String(formData.get("deliveryMethod") ?? "delivery"),
    address: String(formData.get("address") ?? ""),
  };
  let items: unknown = [];
  try {
    items = JSON.parse(String(formData.get("items") ?? "[]"));
  } catch {
    items = [];
  }

  const checked = validateCheckout({ ...values, consent: formData.get("consent"), items });
  if (!checked.ok) return { errors: checked.errors, values };
  const d = checked.value;
  const reference = newPaymentReference();
  const mode = paymentsMode();
  if (mode === "off") {
    return { values, message: "Online payment isn't switched on yet. Please contact us on WhatsApp to order." };
  }

  let authorizationUrl: string;
  try {
    const supabase = createServiceClient();
    const { data, error } = await supabase.rpc("create_checkout_order", {
      p_items: d.items.map((i) => ({ product_id: i.productId, size: i.size, quantity: i.quantity })),
      p_name: d.name,
      p_email: d.email,
      p_phone: d.phone,
      p_delivery_method: d.deliveryMethod,
      p_address: d.address,
      p_reference: reference,
    });
    if (error) {
      if (error.message?.startsWith("OUT_OF_STOCK:")) {
        const what = error.message.slice("OUT_OF_STOCK:".length).slice(0, 160);
        return {
          values,
          message: `Sorry, we don't have enough of ${what} left. Please go back to your bag and change the quantity.`,
        };
      }
      if (error.message === "UNAVAILABLE") {
        return { values, message: "Something in your bag is no longer available. Please check your bag." };
      }
      console.error("create_checkout_order failed", error.code, error.message);
      return { values, message: "Sorry, we couldn't start your checkout. Please try again." };
    }
    const order = (data as { order_id: string; order_number: string; total_kes: number }[])[0];
    if (mode === "demo") {
      authorizationUrl = `/pay/demo/${reference}`;
    } else {
      const base = await siteUrl();
      ({ authorizationUrl } = await initializeTransaction({
        email: d.email,
        amountKes: order.total_kes,
        reference,
        callbackUrl: `${base}/order/${reference}`,
        orderNumber: order.order_number,
        phone: d.phone,
      }));
    }
  } catch (e) {
    if (e instanceof PaymentsNotConfigured) {
      console.error(e.message);
      return { values, message: "Online payment isn't switched on yet. Please contact us on WhatsApp to order." };
    }
    console.error("checkout failed", e instanceof Error ? e.message : e);
    return { values, message: "Sorry, we couldn't reach the payment service. Please try again in a moment." };
  }

  redirect(authorizationUrl);
}
