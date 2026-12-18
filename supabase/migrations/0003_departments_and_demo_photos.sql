-- =====================================================================
-- Phase 1.1: Women / Men departments, categories, and demo photos.
-- Run in Supabase SQL Editor after 0001 and 0002. Safe to run once.
-- =====================================================================

alter table public.products
  add column if not exists department text not null default 'women'
    check (department in ('women', 'men')),
  add column if not exists category text not null default 'Dresses'
    check (char_length(btrim(category)) between 1 and 40);

create index if not exists products_department_category_idx
  on public.products (department, category);

-- Photos may also be built-in demo photos shipped with the website
-- (path "demo/<name>.jpg"), so the shop looks complete before real photos.
alter table public.product_images drop constraint if exists product_images_path_check;
alter table public.product_images add constraint product_images_path_check
  check (path ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.(webp|jpg|jpeg|png)$'
      or path ~ '^demo/[a-z0-9-]{1,140}\.jpg$');

-- save_product gains department and category.
drop function if exists public.save_product(uuid, text, text, text, text, integer, text, jsonb, text[]);

create or replace function public.save_product(
  p_id          uuid,
  p_slug        text,
  p_name        text,
  p_brand       text,
  p_description text,
  p_price_kes   integer,
  p_status      text,
  p_department  text,
  p_category    text,
  p_sizes       jsonb,
  p_images      text[]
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

  insert into public.products
    (id, slug, name, brand, description, price_kes, status, department, category)
  values (p_id, p_slug, btrim(p_name), btrim(p_brand), coalesce(p_description, ''),
          p_price_kes, p_status, p_department, btrim(p_category))
  on conflict (id) do update
    set name        = excluded.name,
        brand       = excluded.brand,
        description = excluded.description,
        price_kes   = excluded.price_kes,
        status      = excluded.status,
        department  = excluded.department,
        category    = excluded.category;

  delete from public.product_sizes
   where product_id = p_id
     and not (label = any (v_labels));

  insert into public.product_sizes (product_id, label, stock, sort_order)
  select p_id, btrim(s ->> 'label'), (s ->> 'stock')::integer, (ord - 1)::integer
    from jsonb_array_elements(coalesce(p_sizes, '[]'::jsonb)) with ordinality as t(s, ord)
  on conflict (product_id, label) do update
    set stock      = excluded.stock,
        sort_order = excluded.sort_order;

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

  -- Demo photos are part of the website, not uploaded files: never delete them.
  return array(select r from unnest(v_removed) r where r not like 'demo/%');
end;
$$;

revoke all on function public.save_product(uuid, text, text, text, text, integer, text, text, text, jsonb, text[]) from public, anon;
grant execute on function public.save_product(uuid, text, text, text, text, integer, text, text, text, jsonb, text[]) to authenticated;
