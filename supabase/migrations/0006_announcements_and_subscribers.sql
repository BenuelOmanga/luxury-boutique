-- =====================================================================
-- Homepage: announcement bar messages and "Get updates" subscribers.
-- Run in Supabase SQL Editor after 0001–0005. Safe to run once.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Announcements: short messages that slide across the top of every page
-- (discounts, holiday opening hours...). The owner writes them in the
-- shop manager. Optional start/end times make them appear and disappear
-- on their own. Shoppers only ever see the ones that are switched on and
-- currently within their dates.
-- ---------------------------------------------------------------------
create table public.announcements (
  id         uuid primary key default gen_random_uuid(),
  message    text not null check (char_length(btrim(message)) between 1 and 140),
  link_path  text check (link_path is null or link_path ~ '^/[A-Za-z0-9/_?=&%.#-]{0,200}$'),
  starts_at  timestamptz,
  ends_at    timestamptz,
  is_active  boolean not null default true,
  created_at timestamptz not null default now(),
  check (ends_at is null or starts_at is null or ends_at > starts_at)
);

alter table public.announcements enable row level security;

create policy "shoppers read current announcements" on public.announcements for select
  to anon, authenticated
  using (
    (is_active and (starts_at is null or starts_at <= now()) and (ends_at is null or ends_at > now()))
    or (select public.is_admin())
  );
create policy "admin manages announcements" on public.announcements for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

grant select on public.announcements to anon, authenticated;
grant insert, update, delete on public.announcements to authenticated;

-- ---------------------------------------------------------------------
-- Subscribers: shoppers who ask for news by email and/or WhatsApp.
-- Stored only with their consent (Data Protection Act, 2019). Shoppers can
-- add themselves but can never read the list; only the owner can.
-- ---------------------------------------------------------------------
create table public.subscribers (
  id         uuid primary key default gen_random_uuid(),
  email      text check (email is null or (char_length(email) <= 254 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$')),
  phone      text check (phone is null or phone ~ '^\+254[17][0-9]{8}$'),
  consent_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  check (email is not null or phone is not null)
);
create unique index subscribers_email_idx on public.subscribers (lower(email)) where email is not null;
create unique index subscribers_phone_idx on public.subscribers (phone) where phone is not null;

alter table public.subscribers enable row level security;

create policy "shoppers subscribe" on public.subscribers for insert to anon, authenticated
  with check (consent_at is not null);
create policy "admin reads subscribers" on public.subscribers for select to authenticated
  using ((select public.is_admin()));
create policy "admin removes subscribers" on public.subscribers for delete to authenticated
  using ((select public.is_admin()));

grant insert on public.subscribers to anon, authenticated;
grant select, delete on public.subscribers to authenticated;
