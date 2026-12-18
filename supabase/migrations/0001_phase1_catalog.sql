-- =====================================================================
-- Phase 1: product catalogue, per-size stock, photos and "Notify Me".
--
-- How to run: Supabase dashboard -> SQL Editor -> New query -> paste this
-- whole file -> Run. It is safe to run once on a new project.
--
-- Security model (Row Level Security):
--   * Shoppers (anonymous visitors) can only READ products that are live.
--   * Shoppers can leave an email for "Notify Me When Back" and nothing else.
--   * Only accounts listed in public.admins can add, change or delete.
--   * Stock is never changed by shoppers. From Phase 2 it only drops after
--     the payment provider confirms a payment, on the server.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Admins: the boutique owner's login(s).
-- ---------------------------------------------------------------------
create table public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;

-- An admin may see their own row (used to check "am I the owner?").
create policy "admins read own row"
  on public.admins for select
  to authenticated
  using (user_id = (select auth.uid()));
-- No insert/update/delete policies: admins are added only from the
-- Supabase dashboard (SQL editor), never from the website.

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------------------------------------------------------------------
-- Products
-- ---------------------------------------------------------------------
create table public.products (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique
              check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 140),
  name        text not null check (char_length(btrim(name)) between 1 and 120),
  brand       text not null check (char_length(btrim(brand)) between 1 and 80),
  description text not null default '' check (char_length(description) <= 4000),
  -- Whole Kenyan Shillings (no cents), e.g. 18500 = KSh 18,500.
  price_kes   integer not null check (price_kes between 1 and 100000000),
  -- 'active' = visible in the shop, 'hidden' = only the owner can see it.
  status      text not null default 'active' check (status in ('active', 'hidden')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index products_status_created_idx on public.products (status, created_at desc);
create index products_brand_idx on public.products (brand);

-- Stock per size, e.g. "Size 8" -> 3 pieces.
create table public.product_sizes (
  id         uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  label      text not null check (char_length(btrim(label)) between 1 and 30),
  stock      integer not null default 0 check (stock between 0 and 100000),
  sort_order integer not null default 0,
  unique (product_id, label)
);

create index product_sizes_product_idx on public.product_sizes (product_id);

-- Photos live in Supabase Storage; this table stores their paths and order.
create table public.product_images (
  id         uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  path       text not null unique
             check (path ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.(webp|jpg|jpeg|png)$'),
  sort_order integer not null default 0
);

create index product_images_product_idx on public.product_images (product_id);

-- Keep updated_at fresh.
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger products_touch_updated_at
  before update on public.products
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------
-- "Notify Me When Back" requests. Only an email is stored (data
-- minimisation under Kenya's Data Protection Act, 2019).
-- ---------------------------------------------------------------------
create table public.notify_requests (
  id         uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  size_label text check (size_label is null or char_length(size_label) <= 30),
  email      text not null
             check (char_length(email) <= 254
                    and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  created_at timestamptz not null default now()
);

-- One request per email, product and size.
create unique index notify_requests_unique_idx
  on public.notify_requests (product_id, coalesce(size_label, ''), lower(email));

-- ---------------------------------------------------------------------
-- Row Level Security policies
-- ---------------------------------------------------------------------
alter table public.products        enable row level security;
alter table public.product_sizes   enable row level security;
alter table public.product_images  enable row level security;
alter table public.notify_requests enable row level security;

-- Products: everyone reads live products; the owner reads and edits all.
create policy "read live products or admin"
  on public.products for select
  to anon, authenticated
  using (status = 'active' or (select public.is_admin()));

create policy "admin inserts products"
  on public.products for insert
  to authenticated
  with check ((select public.is_admin()));

create policy "admin updates products"
  on public.products for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "admin deletes products"
  on public.products for delete
  to authenticated
  using ((select public.is_admin()));

-- Sizes: readable when the product is readable; only the owner edits.
create policy "read sizes of visible products"
  on public.product_sizes for select
  to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id));

create policy "admin manages sizes"
  on public.product_sizes for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- Photos: same rule as sizes.
create policy "read images of visible products"
  on public.product_images for select
  to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id));

create policy "admin manages images"
  on public.product_images for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- Notify Me: shoppers may only add a request for a live product.
-- They can never read the list; only the owner can.
create policy "shoppers add notify request"
  on public.notify_requests for insert
  to anon, authenticated
  with check (
    exists (select 1 from public.products p
            where p.id = product_id and p.status = 'active')
  );

create policy "admin reads notify requests"
  on public.notify_requests for select
  to authenticated
  using ((select public.is_admin()));

create policy "admin deletes notify requests"
  on public.notify_requests for delete
  to authenticated
  using ((select public.is_admin()));

-- ---------------------------------------------------------------------
-- Photo storage bucket. Public read (so photos load fast for shoppers),
-- but only the owner can upload, replace or delete. Max 5 MB per photo.
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880,
        array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;

create policy "admin reads product photos"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'product-images' and (select public.is_admin()));

create policy "admin uploads product photos"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'product-images' and (select public.is_admin()));

create policy "admin updates product photos"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'product-images' and (select public.is_admin()))
  with check (bucket_id = 'product-images' and (select public.is_admin()));

create policy "admin deletes product photos"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'product-images' and (select public.is_admin()));

-- ---------------------------------------------------------------------
-- save_product: adds or updates a product with its sizes and photos in
-- ONE step, so a failure never leaves a half-saved product behind.
-- Runs with the caller's own permissions (security invoker), so the
-- Row Level Security rules above still apply. Returns the paths of photos
-- that were removed, so the website can delete those files from storage.
-- ---------------------------------------------------------------------
create or replace function public.save_product(
  p_id          uuid,
  p_slug        text,
  p_name        text,
  p_brand       text,
  p_description text,
  p_price_kes   integer,
  p_status      text,
  p_sizes       jsonb,   -- [{"label": "8", "stock": 3}, ...] in display order
  p_images      text[]   -- storage paths in display order (first = cover)
)
returns text[]
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_labels  text[];
  v_removed text[];
begin
  if not public.is_admin() then
    raise exception 'Only the boutique owner can save products'
      using errcode = '42501';
  end if;

  p_images := coalesce(p_images, '{}');
  select coalesce(array_agg(btrim(s ->> 'label')), '{}')
    into v_labels
    from jsonb_array_elements(coalesce(p_sizes, '[]'::jsonb)) as s;

  -- The product itself (the web address "slug" never changes after creation).
  insert into public.products (id, slug, name, brand, description, price_kes, status)
  values (p_id, p_slug, btrim(p_name), btrim(p_brand), coalesce(p_description, ''),
          p_price_kes, p_status)
  on conflict (id) do update
    set name        = excluded.name,
        brand       = excluded.brand,
        description = excluded.description,
        price_kes   = excluded.price_kes,
        status      = excluded.status;

  -- Sizes: remove ones no longer listed, then add/update the rest.
  delete from public.product_sizes
   where product_id = p_id
     and not (label = any (v_labels));

  insert into public.product_sizes (product_id, label, stock, sort_order)
  select p_id, btrim(s ->> 'label'), (s ->> 'stock')::integer, (ord - 1)::integer
    from jsonb_array_elements(coalesce(p_sizes, '[]'::jsonb)) with ordinality as t(s, ord)
  on conflict (product_id, label) do update
    set stock      = excluded.stock,
        sort_order = excluded.sort_order;

  -- Photos: note which were removed, then save the new order.
  select coalesce(array_agg(path), '{}')
    into v_removed
    from public.product_images
   where product_id = p_id
     and not (path = any (p_images));

  delete from public.product_images
   where product_id = p_id
     and not (path = any (p_images));

  insert into public.product_images (product_id, path, sort_order)
  select p_id, img, (ord - 1)::integer
    from unnest(p_images) with ordinality as t(img, ord)
  on conflict (path) do update
    set sort_order = excluded.sort_order
    where public.product_images.product_id = excluded.product_id;

  return v_removed;
end;
$$;

revoke all on function public.save_product(uuid, text, text, text, text, integer, text, jsonb, text[]) from public, anon;
grant execute on function public.save_product(uuid, text, text, text, text, integer, text, jsonb, text[]) to authenticated;
