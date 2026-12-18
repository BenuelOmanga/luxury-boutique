-- =====================================================================
-- DEMO SALES for the portfolio prototype: about 12 months of imaginary
-- paid orders (ending today) and matching stock deliveries, so the
-- dashboard has something to show. All rows are marked is_demo = true.
-- Run after 0004 and seed_demo.sql. Running it again replaces the demo
-- sales with a fresh set ending on the day you run it.
--
-- To remove all demo sales later, run:
--   delete from public.orders where is_demo;
--   delete from public.stock_receipts where is_demo;
-- =====================================================================

begin;

delete from public.orders where is_demo;
delete from public.stock_receipts where is_demo;

do $$
declare
  v_today    date := (now() at time zone 'Africa/Nairobi')::date;
  v_day      date;
  v_n        integer;
  v_lines    integer;
  v_order    uuid;
  v_paid     timestamptz;
  v_total    integer;
  v_seq      integer := 0;
  v_size     record;
  v_qty      integer;
  v_growth   numeric;
  v_season   numeric;
begin
  perform setseed(0.2026);
  for d in reverse 364..0 loop
    v_day := v_today - d;
    v_growth := 0.6 + 0.8 * (364 - d) / 364.0;                      -- business grows over the year
    v_season := case when extract(month from v_day) in (11, 12) then 1.3
                     when extract(month from v_day) in (2) then 1.25  -- Valentine's
                     else 1.0 end;
    if extract(isodow from v_day) in (5, 6) then v_season := v_season * 1.2; end if;  -- Fri/Sat
    v_n := floor(random() * 5 * v_growth * v_season + 2 * v_growth)::integer;

    for k in 1..v_n loop
      v_paid := (v_day + time '09:00' + (random() * interval '12 hours')) at time zone 'Africa/Nairobi';
      continue when v_paid > now();
      v_seq := v_seq + 1;
      v_order := gen_random_uuid();
      insert into public.orders (id, order_number, status, channel, total_kes, is_demo, created_at, paid_at)
      values (v_order, 'DEMO-' || to_char(v_day, 'YYMMDD') || '-' || lpad(v_seq::text, 5, '0'),
              'paid', case when random() < 0.3 then 'in_store' else 'online' end,
              0, true, v_paid, v_paid);

      v_lines := 1 + floor(random() * random() * 3)::integer;
      v_total := 0;
      for l in 1..v_lines loop
        -- cheaper pieces sell more often than very expensive ones
        select p.id, p.name, p.brand, p.category, p.department, p.price_kes, s.label
          into v_size
          from public.products p
          join public.product_sizes s on s.product_id = p.id
          join public.product_images im on im.product_id = p.id and im.path like 'demo/%'
         order by random() * (p.price_kes / 5000.0 + 1)
         limit 1;
        v_qty := case when random() < 0.9 then 1 else 2 end;
        insert into public.order_items (order_id, product_id, product_name, brand, category, department,
                                        size_label, quantity, unit_price_kes)
        values (v_order, v_size.id, v_size.name, v_size.brand, v_size.category, v_size.department,
                v_size.label, v_qty, v_size.price_kes);
        v_total := v_total + v_qty * v_size.price_kes;
      end loop;
      update public.orders set total_kes = v_total where id = v_order;
    end loop;
  end loop;
end $$;

-- Deliveries that explain today's stock: received = sold + what is left now.
-- Split into an opening delivery a year ago and a restock about 4 months ago.
insert into public.stock_receipts (product_id, size_label, quantity, unit_cost_kes, note, is_demo, received_at)
select t.product_id, t.label, q.qty, round(t.price_kes * 0.45), q.note, true, q.at
  from (
    select s.product_id, s.label, p.price_kes,
           s.stock + coalesce((select sum(i.quantity) from public.order_items i
                                 join public.orders o on o.id = i.order_id
                                where o.is_demo and i.product_id = s.product_id and i.size_label = s.label), 0) as total
      from public.product_sizes s
      join public.products p on p.id = s.product_id
      join public.product_images im on im.product_id = p.id and im.path like 'demo/%'
  ) t
  cross join lateral (
    values (ceil(t.total * 0.6)::integer, 'Opening stock (demo)', now() - interval '366 days'),
           ((t.total - ceil(t.total * 0.6))::integer, 'Restock (demo)', now() - interval '120 days')
  ) as q(qty, note, at)
 where q.qty > 0;

commit;
