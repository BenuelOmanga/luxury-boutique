-- =====================================================================
-- Phase 1 fix: let the website's API reach the tables.
--
-- Newer Supabase projects no longer give the website roles (anon =
-- shoppers, authenticated = signed-in owner) access to new tables
-- automatically. Without these lines every request is refused.
-- These grants only open the door; the Row Level Security rules in 0001
-- still decide exactly which rows each person can see or change.
-- Safe to run more than once.
-- =====================================================================

grant usage on schema public to anon, authenticated;

-- Shoppers: read the catalogue, leave a Notify Me email.
grant select on public.products, public.product_sizes, public.product_images to anon, authenticated;
grant insert on public.notify_requests to anon, authenticated;

-- Owner (still checked by RLS as an admin): manage the catalogue.
grant insert, update, delete on public.products, public.product_sizes, public.product_images to authenticated;
grant select, delete on public.notify_requests to authenticated;
grant select on public.admins to authenticated;

grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.save_product(uuid, text, text, text, text, integer, text, jsonb, text[]) to authenticated;
