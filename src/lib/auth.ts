import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createSessionClient } from "@/lib/supabase/server";

/**
 * The real security check for every admin page and action.
 * Confirms the visitor is signed in AND is listed as the boutique owner.
 * Returns a database client that acts as the owner.
 */
export async function requireAdmin() {
  await connection(); // always check on each request, never from a cache
  const supabase = await createSessionClient();
  const { data: userData, error } = await supabase.auth.getUser();
  const user = userData?.user;
  if (error || !user) redirect("/admin/login");

  const { data: adminRow } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  // Signed in, but not the owner. (Pages can't change cookies, so we only
  // redirect here; the login action signs such accounts out.)
  if (!adminRow) redirect("/admin/login?denied=1");

  return { supabase, user };
}
