-- =====================================================================
-- Phase 2: online checkout with Paystack (TEST mode for the prototype).
-- Run in Supabase SQL Editor after 0001–0004. Safe to run once.
--
-- How stock stays correct:
--   * At checkout the website only CREATES a "pending" order. Stock is not
--     touched, and prices are always taken from the database, never from
--     the shopper's browser.
--   * Stock goes down ONLY in finalize_paystack_payment(), which the website
--     calls after Paystack's signed webhook says the money arrived and the
--     website has double-checked with Paystack. It locks the size rows, so
--     two payments for the last piece can never both take it, and it does
--     nothing the second time it sees the same payment.
--   * Both functions can only be run by the website's server (service_role
--     key, kept in Vercel). Shoppers and even the owner's login cannot.
--   * The owner's stock edits become "+ add / − remove" amounts, so an edit
--     can never overwrite a sale that happened while the form was open.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Orders: customer contact details and payment information.
-- Kept to the minimum needed to deliver the order (Data Protection Act).
-- ---------------------------------------------------------------------
alter table public.orders
  add column customer_name       text check (customer_name is null or char_length(customer_name) between 1 and 120),
  add column customer_email      text check (customer_email is null or (char_length(customer_email) <= 254
                                              and customer_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$')),
  add column customer_phone      text check (customer_phone is null or customer_phone ~ '^\+254[17][0-9]{8}$'),
  add column delivery_method     text check (delivery_method is null or delivery_method in ('delivery', 'pickup')),
  add column delivery_address    text check (delivery_address is null or char_length(delivery_address) <= 500),
  add column privacy_accepted_at timestamptz,
  add column payment_provider    text check (payment_provider is null or payment_provider in ('paystack')),
  add column payment_reference   text unique check (payment_reference is null or payment_reference ~ '^rl_[a-z0-9]{24,40}$'),
  add column payment_channel     text check (payment_channel is null or char_length(payment_channel) <= 40),
  add column payment_provider_id text check (payment_provider_id is null or char_length(payment_provider_id) <= 40),
  add column amount_paid_kes     integer check (amount_paid_kes is null or amount_paid_kes >= 0),
  add column problem             text check (problem is null or char_length(problem) <= 500),
  add column fulfilled_at        timestamptz,
  add column refunded_at         timestamptz,
  add column personal_data_erased_at timestamptz;

-- New status "needs_refund": the money arrived but the order can't be
-- fulfilled (sold out meanwhile, or the amount was wrong). Shown to the
-- owner in the Orders tab so she can refund the customer in Paystack.
alter table public.orders drop constraint if exists orders_status_check;
alter table public.orders add constraint orders_status_check
  check (status in ('pending', 'paid', 'needs_refund', 'cancelled', 'refunded'));

create index orders_created_idx on public.orders (created_at desc);

create sequence public.order_number_seq start 1001;

-- A log of payment notifications from Paystack (no card or personal data).
create table public.payment_events (
  id          uuid primary key default gen_random_uuid(),
  provider    text not null default 'paystack',
  event       text not null check (char_length(event) <= 60),
  reference   text check (reference is null or char_length(reference) <= 100),
  outcome     text not null check (char_length(outcome) <= 60),
  received_at timestamptz not null default now()
);
create index payment_events_reference_idx on public.payment_events (reference);

alter table public.payment_events enable row level security;
create policy "admin reads payment events" on public.payment_events for select to authenticated
  using ((select public.is_admin()));
grant select on public.payment_events to authenticated;

-- ---------------------------------------------------------------------
-- create_checkout_order: called by the website's server when a shopper
-- presses "Pay". Checks every item against the live catalogue and stock
-- right now, prices it from the database, and saves a pending order.
-- Raises 'OUT_OF_STOCK:<product name> (<size>)' or 'UNAVAILABLE' so the
-- website can show a friendly message.
-- ---------------------------------------------------------------------
create or replace function public.create_checkout_order(
  p_items           jsonb,   -- [{"product_id": "...", "size": "M", "quantity": 1}, ...]
  p_name            text,
  p_email           text,
  p_phone           text,
  p_delivery_method text,
  p_address         text,
  p_reference       text
)
returns table (order_id uuid, order_number text, total_kes integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order   uuid := gen_random_uuid();
  v_number  text := 'RL-' || nextval('public.order_number_seq')::text;
  v_total   bigint := 0;
  v_count   integer;
  r         record;
begin
  if jsonb_typeof(p_items) <> 'array' then raise exception 'UNAVAILABLE'; end if;

  -- Merge repeated lines (same product and size) and check the basics.
  create temporary table pg_temp._cart on commit drop as
    select (i ->> 'product_id')::uuid as product_id,
           btrim(i ->> 'size') as size_label,
           sum((i ->> 'quantity')::integer)::integer as quantity
      from jsonb_array_elements(p_items) as i
     group by 1, 2;

  select count(*) into v_count from pg_temp._cart;
  if v_count < 1 or v_count > 20 then raise exception 'UNAVAILABLE'; end if;
  if exists (select 1 from pg_temp._cart where quantity is null or quantity < 1 or quantity > 10) then
    raise exception 'UNAVAILABLE';
  end if;

  for r in
    select c.product_id, c.size_label, c.quantity,
           p.name, p.brand, p.category, p.department, p.price_kes, p.status,
           s.stock, s.label
      from pg_temp._cart c
      left join public.products p on p.id = c.product_id
      left join public.product_sizes s on s.product_id = c.product_id and s.label = c.size_label
  loop
    if r.name is null or r.status <> 'active' or r.label is null then
      raise exception 'UNAVAILABLE';
    end if;
    if r.stock < r.quantity then
      raise exception 'OUT_OF_STOCK:% (%)', r.name, r.size_label;
    end if;
    v_total := v_total + r.price_kes::bigint * r.quantity;
  end loop;

  if v_total > 2000000000 then raise exception 'UNAVAILABLE'; end if;

  -- Housekeeping promised in the Privacy Notice: forget unpaid checkouts
  -- after 90 days and "Notify Me" emails after 12 months.
  delete from public.orders where status = 'pending' and created_at < now() - interval '90 days';
  delete from public.notify_requests where created_at < now() - interval '12 months';

  insert into public.orders
    (id, order_number, status, channel, total_kes, is_demo,
     customer_name, customer_email, customer_phone, delivery_method, delivery_address,
     privacy_accepted_at, payment_provider, payment_reference)
  values
    (v_order, v_number, 'pending', 'online', v_total::integer, false,
     btrim(p_name), lower(btrim(p_email)), p_phone, p_delivery_method,
     nullif(btrim(coalesce(p_address, '')), ''),
     now(), 'paystack', p_reference);

  insert into public.order_items
    (order_id, product_id, product_name, brand, category, department, size_label, quantity, unit_price_kes)
  select v_order, p.id, p.name, p.brand, p.category, p.department, c.size_label, c.quantity, p.price_kes
    from pg_temp._cart c
    join public.products p on p.id = c.product_id;

  return query select v_order, v_number, v_total::integer;
end;
$$;

-- ---------------------------------------------------------------------
-- finalize_paystack_payment: the ONLY place stock goes down for online
-- sales. Called by the website's server after a verified Paystack webhook.
-- Returns what happened: paid | already_processed | unknown_order |
-- amount_mismatch | sold_out.
-- ---------------------------------------------------------------------
create or replace function public.finalize_paystack_payment(
  p_reference      text,
  p_amount_subunit bigint,      -- Paystack amounts are in cents (KSh x 100)
  p_currency       text,
  p_channel        text,
  p_provider_id    text,
  p_paid_at        timestamptz,
  p_event          text
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order    public.orders%rowtype;
  v_short    text;
  v_outcome  text;
begin
  -- Lock the order so two copies of the same webhook wait in line.
  select * into v_order from public.orders
   where payment_reference = p_reference
   for update;

  if not found then
    v_outcome := 'unknown_order';
  elsif v_order.status <> 'pending' then
    v_outcome := 'already_processed';
  elsif upper(coalesce(p_currency, '')) <> 'KES'
        or p_amount_subunit is distinct from v_order.total_kes::bigint * 100 then
    update public.orders
       set status = 'needs_refund',
           problem = 'The amount paid did not match the order total. Check it in Paystack and refund the customer.',
           paid_at = coalesce(p_paid_at, now()),
           amount_paid_kes = (p_amount_subunit / 100)::integer,
           payment_channel = left(p_channel, 40),
           payment_provider_id = left(p_provider_id, 40)
     where id = v_order.id;
    v_outcome := 'amount_mismatch';
  else
    -- Lock every size row in this order (in a fixed order, to avoid
    -- deadlocks), then check there is enough of each.
    perform 1
       from public.product_sizes s
       join public.order_items i on i.product_id = s.product_id and i.size_label = s.label
      where i.order_id = v_order.id
      order by s.id
        for update of s;

    select string_agg(i.product_name || ' (' || i.size_label || ')', ', ')
      into v_short
      from (select product_id, product_name, size_label, sum(quantity) as qty
              from public.order_items where order_id = v_order.id
             group by 1, 2, 3) i
      left join public.product_sizes s on s.product_id = i.product_id and s.label = i.size_label
     where s.id is null or s.stock < i.qty;

    if v_short is not null then
      update public.orders
         set status = 'needs_refund',
             problem = 'Sold out before the payment completed: ' || left(v_short, 400)
                       || '. Please refund the customer in Paystack.',
             paid_at = coalesce(p_paid_at, now()),
             amount_paid_kes = (p_amount_subunit / 100)::integer,
             payment_channel = left(p_channel, 40),
             payment_provider_id = left(p_provider_id, 40)
       where id = v_order.id;
      v_outcome := 'sold_out';
    else
      update public.product_sizes s
         set stock = s.stock - i.qty
        from (select product_id, size_label, sum(quantity) as qty
                from public.order_items where order_id = v_order.id
               group by 1, 2) i
       where s.product_id = i.product_id and s.label = i.size_label;

      update public.orders
         set status = 'paid',
             paid_at = coalesce(p_paid_at, now()),
             amount_paid_kes = (p_amount_subunit / 100)::integer,
             payment_channel = left(p_channel, 40),
             payment_provider_id = left(p_provider_id, 40)
       where id = v_order.id;
      v_outcome := 'paid';
    end if;
  end if;

  insert into public.payment_events (event, reference, outcome)
  values (left(coalesce(p_event, 'unknown'), 60), left(p_reference, 100), v_outcome);

  return v_outcome;
end;
$$;

-- What the shopper's confirmation page may see: no address, email or phone.
create or replace function public.order_confirmation(p_reference text)
returns table (order_number text, status text, total_kes integer, delivery_method text,
               created_at timestamptz, paid_at timestamptz, items jsonb)
language sql
stable
security definer
set search_path = ''
as $$
  select o.order_number, o.status, o.total_kes, o.delivery_method, o.created_at, o.paid_at,
         coalesce((select jsonb_agg(jsonb_build_object(
                     'name', i.product_name, 'brand', i.brand, 'size', i.size_label,
                     'quantity', i.quantity, 'unit_price_kes', i.unit_price_kes))
                     from public.order_items i where i.order_id = o.id), '[]'::jsonb)
    from public.orders o
   where o.payment_reference = p_reference;
$$;

revoke all on function public.create_checkout_order(jsonb, text, text, text, text, text, text) from public, anon, authenticated;
revoke all on function public.finalize_paystack_payment(text, bigint, text, text, text, timestamptz, text) from public, anon, authenticated;
revoke all on function public.order_confirmation(text) from public, anon, authenticated;
grant usage on schema public to service_role;
grant usage on sequence public.order_number_seq to service_role;
grant execute on function public.create_checkout_order(jsonb, text, text, text, text, text, text) to service_role;
grant execute on function public.finalize_paystack_payment(text, bigint, text, text, text, timestamptz, text) to service_role;
grant execute on function public.order_confirmation(text) to service_role;

-- ---------------------------------------------------------------------
-- Owner actions on an order (Orders tab).
--   delivered  : mark a paid order as delivered / collected
--   refunded   : after refunding in Paystack, close a "needs refund" order
--   erase      : remove the customer's name, email, phone and address
--                (a customer's right to deletion). Sales totals stay.
-- ---------------------------------------------------------------------
create or replace function public.admin_order_action(p_order_id uuid, p_action text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then raise exception 'not allowed' using errcode = '42501'; end if;

  if p_action = 'delivered' then
    update public.orders set fulfilled_at = now()
     where id = p_order_id and status = 'paid' and fulfilled_at is null;
  elsif p_action = 'refunded' then
    update public.orders set status = 'refunded', refunded_at = now()
     where id = p_order_id and status = 'needs_refund';
  elsif p_action = 'erase' then
    update public.orders
       set customer_name = null, customer_email = null, customer_phone = null,
           delivery_address = null, personal_data_erased_at = now()
     where id = p_order_id and status <> 'pending' and personal_data_erased_at is null;
  else
    raise exception 'unknown action';
  end if;
end;
$$;

revoke all on function public.admin_order_action(uuid, text) from public, anon;
grant execute on function public.admin_order_action(uuid, text) to authenticated;

-- ---------------------------------------------------------------------
-- save_product now takes stock CHANGES ("delta") instead of totals.
--   p_size_changes: [{"label": "M", "delta": 3}, {"label": "L", "delta": -1}]
--   * existing size: stock = current stock + delta (never below zero)
--   * new size:      stock = delta (must be 0 or more)
--   * a positive delta is also recorded as stock bought in (dashboard)
-- Raises 'STOCK_BELOW_ZERO:<size>' if a removal is more than is left.
-- ---------------------------------------------------------------------
drop function if exists public.save_product(uuid, text, text, text, text, integer, text, text, text, jsonb, text[]);

create or replace function public.save_product(
  p_id           uuid,
  p_slug         text,
  p_name         text,
  p_brand        text,
  p_description  text,
  p_price_kes    integer,
  p_status       text,
  p_department   text,
  p_category     text,
  p_size_changes jsonb,
  p_images       text[]
)
returns text[]
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_labels  text[];
  v_removed text[];
  v_current integer;
  r         record;
begin
  if not public.is_admin() then
    raise exception 'Only the boutique owner can save products'
      using errcode = '42501';
  end if;

  p_images := coalesce(p_images, '{}');
  select coalesce(array_agg(btrim(s ->> 'label')), '{}')
    into v_labels
    from jsonb_array_elements(coalesce(p_size_changes, '[]'::jsonb)) as s;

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

  for r in
    select btrim(s ->> 'label') as label, (s ->> 'delta')::integer as delta, (ord - 1)::integer as sort_order
      from jsonb_array_elements(coalesce(p_size_changes, '[]'::jsonb)) with ordinality as t(s, ord)
  loop
    select stock into v_current from public.product_sizes
     where product_id = p_id and label = r.label
       for update;

    if not found then
      if r.delta < 0 then raise exception 'STOCK_BELOW_ZERO:%', r.label; end if;
      insert into public.product_sizes (product_id, label, stock, sort_order)
      values (p_id, r.label, r.delta, r.sort_order);
    else
      if v_current + r.delta < 0 then raise exception 'STOCK_BELOW_ZERO:%', r.label; end if;
      update public.product_sizes
         set stock = v_current + r.delta, sort_order = r.sort_order
       where product_id = p_id and label = r.label;
    end if;

    if r.delta > 0 then
      insert into public.stock_receipts (product_id, size_label, quantity, note)
      values (p_id, r.label, r.delta, 'Added in shop manager');
    end if;
  end loop;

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

  return array(select r2 from unnest(v_removed) r2 where r2 not like 'demo/%');
end;
$$;

revoke all on function public.save_product(uuid, text, text, text, text, integer, text, text, text, jsonb, text[]) from public, anon;
grant execute on function public.save_product(uuid, text, text, text, text, integer, text, text, text, jsonb, text[]) to authenticated;
