"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { isDemoImage, PRODUCT_IMAGES_BUCKET } from "@/lib/env";
import { slugify } from "@/lib/slug";
import { createSessionClient } from "@/lib/supabase/server";
import { validateAnnouncement } from "@/lib/announcements";
import { isUuid, validateProductInput } from "@/lib/validation";

/** After a change, make sure every page (shop and admin) shows fresh data. */
function refreshEverywhere() {
  revalidatePath("/", "layout");
}

// Every action below checks "is this the owner?" on the server first.
// The database checks again with its own rules.

export type SaveResult = { ok: false; errors: string[] };

export async function saveProduct(raw: unknown): Promise<SaveResult> {
  const { supabase } = await requireAdmin();
  const result = validateProductInput(raw);
  if (!result.ok) return result;
  const p = result.value;

  const base = slugify(`${p.brand} ${p.name}`) || "product";
  const slug = `${base}-${p.id.slice(0, 6)}`;

  const { data: removed, error } = await supabase.rpc("save_product", {
    p_id: p.id,
    p_slug: slug,
    p_name: p.name,
    p_brand: p.brand,
    p_description: p.description,
    p_price_kes: p.priceKes,
    p_status: p.status,
    p_department: p.department,
    p_category: p.category,
    p_size_changes: p.sizes,
    p_images: p.images,
  });

  if (error?.message?.startsWith("STOCK_BELOW_ZERO:")) {
    const size = error.message.slice("STOCK_BELOW_ZERO:".length).slice(0, 30);
    return {
      ok: false,
      errors: [
        `You tried to remove more pieces of size "${size}" than are in stock. Some may have just sold. Please reload the page and try again.`,
      ],
    };
  }
  if (error) {
    console.error("save_product failed", error.code, error.message);
    return { ok: false, errors: ["Sorry, the product could not be saved. Please try again."] };
  }

  const toDelete = ((removed as string[] | null) ?? []).filter((path) => !isDemoImage(path));
  if (toDelete.length > 0) {
    await supabase.storage.from(PRODUCT_IMAGES_BUCKET).remove(toDelete);
  }

  refreshEverywhere();
  redirect(`/admin?saved=${encodeURIComponent(p.name.slice(0, 60))}`);
}

export async function setProductVisibility(id: string, visible: boolean) {
  const { supabase } = await requireAdmin();
  if (!isUuid(id)) return;
  await supabase
    .from("products")
    .update({ status: visible ? "active" : "hidden" })
    .eq("id", id);
  refreshEverywhere();
  redirect("/admin");
}

export async function deleteProduct(id: string) {
  const { supabase } = await requireAdmin();
  if (!isUuid(id)) return;

  const { data: images } = await supabase.from("product_images").select("path").eq("product_id", id);
  const { error } = await supabase.from("products").delete().eq("id", id);
  const uploaded = (images ?? []).map((i) => i.path).filter((p) => !isDemoImage(p));
  if (!error && uploaded.length > 0) {
    await supabase.storage.from(PRODUCT_IMAGES_BUCKET).remove(uploaded);
  }
  refreshEverywhere();
  redirect("/admin?deleted=1");
}

export type SignInState = { error?: string; email?: string };

export async function signIn(_prev: SignInState, formData: FormData): Promise<SignInState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Please enter your email and password.", email };

  const supabase = await createSessionClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) {
    return { error: "That email and password don't match. Please try again.", email };
  }

  // Only accounts listed as the boutique owner may continue.
  const { data: adminRow } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", data.user.id)
    .maybeSingle();
  if (!adminRow) {
    await supabase.auth.signOut();
    return { error: "This account is not allowed to manage the shop.", email };
  }

  redirect("/admin/dashboard");
}

export async function signOut() {
  const supabase = await createSessionClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

export type OrderAction = "delivered" | "refunded" | "erase";

/** Owner updates an order from the Orders tab. The database checks again. */
export async function updateOrder(id: string, action: OrderAction) {
  const { supabase } = await requireAdmin();
  if (!isUuid(id) || !["delivered", "refunded", "erase"].includes(action)) return;
  const { error } = await supabase.rpc("admin_order_action", { p_order_id: id, p_action: action });
  if (error) console.error("admin_order_action failed", error.code, error.message);
  revalidatePath("/admin", "layout");
}

export type AnnouncementState = { error?: string; saved?: number };

export async function addAnnouncement(prev: AnnouncementState, formData: FormData): Promise<AnnouncementState> {
  const { supabase } = await requireAdmin();
  const checked = validateAnnouncement({
    message: formData.get("message"),
    link: formData.get("link"),
    from: formData.get("from"),
    until: formData.get("until"),
  });
  if (!checked.ok) return { error: checked.error };
  const { error } = await supabase.from("announcements").insert(checked.value);
  if (error) {
    console.error("announcement save failed", error.code, error.message);
    return { error: "Sorry, it couldn't be saved. Please try again." };
  }
  refreshEverywhere();
  return { saved: (prev.saved ?? 0) + 1 };
}

export async function setAnnouncementActive(id: string, active: boolean) {
  const { supabase } = await requireAdmin();
  if (!isUuid(id)) return;
  await supabase.from("announcements").update({ is_active: active }).eq("id", id);
  refreshEverywhere();
}

export async function deleteAnnouncement(id: string) {
  const { supabase } = await requireAdmin();
  if (!isUuid(id)) return;
  await supabase.from("announcements").delete().eq("id", id);
  refreshEverywhere();
}

export async function deleteSubscriber(id: string) {
  const { supabase } = await requireAdmin();
  if (!isUuid(id)) return;
  await supabase.from("subscribers").delete().eq("id", id);
  revalidatePath("/admin/subscribers");
}
