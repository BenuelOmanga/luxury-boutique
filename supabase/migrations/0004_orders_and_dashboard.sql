-- =====================================================================
-- Owner dashboard: stock received, orders, and report functions.
-- Run in Supabase SQL Editor after 0001–0003. Safe to run once.
--
-- Orders are written only by the server after a confirmed payment
-- (Phase 2). Shoppers can never read or write these tables.
-- =====================================================================

-- Stock bought in (deliveries from suppliers).
create table public.stock_receipts (
  id            uuid primary key default gen_random_uuid(),
  product_id    uuid not null references public.products (id) on delete cascade,
  size_label    text not null check (char_length(size_label) between 1 and 30),
  quantity      integer not null check (quantity between 1 and 100000),
  unit_cost_kes integer check (unit_cost_kes is null or unit_cost_kes >= 0),
  note          text check (note is null or char_length(note) <= 200),
  is_demo       boolean not null default false,
  received_at   timestamptz not null default now()
);
create index stock_receipts_product_idx on public.stock_receipts (product_id, size_label);

-- Orders. No customer personal data here yet (customer accounts: Phase 3).
create table public.orders (
  id           uuid primary key default gen_random_uuid(),
  order_number text not null unique check (char_length(order_number) <= 40),
  status       text not null default 'paid'
               check (status in ('pending', 'paid', 'cancelled', 'refunded')),
  channel      text not null default 'online' check (channel in ('online', 'in_store')),
  total_kes    integer not null check (total_kes >= 0),
  is_demo      boolean not null default false,
  created_at   timestamptz not null default now(),
  paid_at      timestamptz
);
create index orders_paid_idx on public.orders (status, paid_at);

-- Order lines keep a copy of the product details at the time of sale,
-- so reports stay correct even if a product is later edited or deleted.
create table public.order_items (
  id             uuid primary key default gen_random_uuid(),
  order_id       uuid not null references public.orders (id) on delete cascade,
  product_id     uuid references public.products (id) on delete set null,
  product_name   text not null,
  brand          text not null,
  category       text not null,
  department     text not null,
  size_label     text not null,
  quantity       integer not null check (quantity between 1 and 1000),
  unit_price_kes integer not null check (unit_price_kes >= 0)
);
create index order_items_order_idx on public.order_items (order_id);
create index order_items_product_idx on public.order_items (product_id, size_label);

alter table public.stock_receipts enable row level security;
alter table public.orders         enable row level security;
alter table public.order_items    enable row level security;

create policy "admin manages receipts" on public.stock_receipts for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin reads orders" on public.orders for select to authenticated
  using ((select public.is_admin()));
create policy "admin reads order items" on public.order_items for select to authenticated
  using ((select public.is_admin()));

grant select, insert, update, delete on public.stock_receipts to authenticated;
grant select on public.orders, public.order_items to authenticated;

-- ---------------------------------------------------------------------
-- Report functions (owner only). Times are counted in Nairobi time.
-- ---------------------------------------------------------------------

-- Sales totals for a period.
create or replace function public.report_sales_total(p_from timestamptz, p_to timestamptz)
returns table (revenue_kes bigint, orders bigint, items bigint)
language plpgsql stable security invoker set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
  return query
    select coalesce(sum(o.total_kes), 0)::bigint,
           count(*)::bigint,
           coalesce((select sum(i.quantity) from public.order_items i
                      join public.orders o2 on o2.id = i.order_id
                     where o2.status = 'paid' and o2.paid_at >= p_from and o2.paid_at < p_to), 0)::bigint
      from public.orders o
     where o.status = 'paid' and o.paid_at >= p_from and o.paid_at < p_to;
end; $$;

-- Sales per hour / day / week / month for the chart.
create or replace function public.report_sales_series(p_from timestamptz, p_to timestamptz, p_bucket text)
returns table (bucket_start timestamptz, revenue_kes bigint, orders bigint)
language plpgsql stable security invoker set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
  if p_bucket not in ('hour', 'day', 'week', 'month') then raise exception 'bad bucket'; end if;
  return query
    with buckets as (
      select generate_series(
               date_trunc(p_bucket, p_from at time zone 'Africa/Nairobi'),
               date_trunc(p_bucket, (p_to - interval '1 second') at time zone 'Africa/Nairobi'),
               ('1 ' || p_bucket)::interval) as b
    )
    select (bk.b at time zone 'Africa/Nairobi'),
           coalesce(sum(o.total_kes), 0)::bigint,
           count(o.id)::bigint
      from buckets bk
      left join public.orders o
        on o.status = 'paid' and o.paid_at >= p_from and o.paid_at < p_to
       and date_trunc(p_bucket, o.paid_at at time zone 'Africa/Nairobi') = bk.b
     group by bk.b
     order by bk.b;
end; $$;

-- Best sellers by product, brand, category or department.
create or replace function public.report_top(p_from timestamptz, p_to timestamptz, p_dimension text, p_limit integer default 5)
returns table (label text, revenue_kes bigint, quantity bigint)
language plpgsql stable security invoker set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
  if p_dimension not in ('product', 'brand', 'category', 'department') then raise exception 'bad dimension'; end if;
  return query
    select case p_dimension
             when 'product' then i.brand || ' · ' || i.product_name
             when 'brand' then i.brand
             when 'category' then i.category
             else i.department end,
           sum(i.quantity * i.unit_price_kes)::bigint,
           sum(i.quantity)::bigint
      from public.order_items i
      join public.orders o on o.id = i.order_id
     where o.status = 'paid' and o.paid_at >= p_from and o.paid_at < p_to
     group by 1
     order by 2 desc
     limit greatest(1, least(p_limit, 50));
end; $$;

-- Inventory per product and size: received, sold, remaining, recent sales.
create or replace function public.report_inventory()
returns table (
  product_id uuid, name text, brand text, category text, department text, status text,
  price_kes integer, size_label text, size_order integer,
  received bigint, sold bigint, remaining integer,
  sold_30d bigint, sold_90d bigint, last_sold_at timestamptz, waiting bigint
)
language plpgsql stable security invoker set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
  return query
    select p.id, p.name, p.brand, p.category, p.department, p.status, p.price_kes,
           s.label, s.sort_order,
           coalesce((select sum(r.quantity) from public.stock_receipts r
                      where r.product_id = p.id and r.size_label = s.label), 0)::bigint,
           coalesce(sl.sold, 0)::bigint,
           s.stock,
           coalesce(sl.sold_30d, 0)::bigint,
           coalesce(sl.sold_90d, 0)::bigint,
           sl.last_sold_at,
           (select count(*) from public.notify_requests n
             where n.product_id = p.id and coalesce(n.size_label, s.label) = s.label)::bigint
      from public.products p
      join public.product_sizes s on s.product_id = p.id
      left join lateral (
        select sum(i.quantity) as sold,
               sum(i.quantity) filter (where o.paid_at >= now() - interval '30 days') as sold_30d,
               sum(i.quantity) filter (where o.paid_at >= now() - interval '90 days') as sold_90d,
               max(o.paid_at) as last_sold_at
          from public.order_items i
          join public.orders o on o.id = i.order_id and o.status = 'paid'
         where i.product_id = p.id and i.size_label = s.label
      ) sl on true
     order by p.brand, p.name, s.sort_order;
end; $$;

revoke all on function public.report_sales_total(timestamptz, timestamptz) from public, anon;
revoke all on function public.report_sales_series(timestamptz, timestamptz, text) from public, anon;
revoke all on function public.report_top(timestamptz, timestamptz, text, integer) from public, anon;
revoke all on function public.report_inventory() from public, anon;
grant execute on function public.report_sales_total(timestamptz, timestamptz) to authenticated;
grant execute on function public.report_sales_series(timestamptz, timestamptz, text) to authenticated;
grant execute on function public.report_top(timestamptz, timestamptz, text, integer) to authenticated;
grant execute on function public.report_inventory() to authenticated;
