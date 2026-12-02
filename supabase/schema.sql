-- KASHI POS · Supabase schema
-- Paste this whole file into Supabase → SQL Editor → Run once.
-- The app auto-detects these tables and switches from local demo mode to cloud mode.
-- IMPORTANT: these policies are open so a no-login demo can write orders. Before
-- production, protect writes with Supabase Auth + owner-only RLS policies.

create extension if not exists pgcrypto;

-- MENU -----------------------------------------------------------------------
create table if not exists public.menu_items (
  id text primary key,
  name text not null,
  category text not null,
  description text not null default '',
  price numeric(10, 2) not null check (price > 0),
  image text not null default '',
  available boolean not null default true,
  veg boolean not null default true,
  rating numeric(2, 1) not null default 4.5,
  prep_time text not null default '10-15 min',
  created_at timestamptz not null default now()
);

alter table public.menu_items enable row level security;
drop policy if exists "demo_menu_read" on public.menu_items;
drop policy if exists "demo_menu_write" on public.menu_items;
create policy "demo_menu_read" on public.menu_items for select using (true);
create policy "demo_menu_write" on public.menu_items for all using (true) with check (true);

-- ORDERS ---------------------------------------------------------------------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  token text not null unique,
  customer_name text not null default 'Walk-in guest',
  phone text not null default '',
  order_type text not null default 'takeaway'
    check (order_type in ('dine-in', 'takeaway', 'walk-in')),
  table_note text not null default '',
  table_number text not null default '',
  items jsonb not null default '[]'::jsonb,
  subtotal numeric(10, 2) not null default 0,
  tax numeric(10, 2) not null default 0,
  discount numeric(10, 2) not null default 0,
  tip numeric(10, 2) not null default 0,
  total numeric(10, 2) not null default 0,
  status text not null default 'pending'
    check (status in ('pending', 'preparing', 'ready', 'completed', 'cancelled')),
  source text not null default 'customer'
    check (source in ('customer', 'counter')),
  payment_mode text not null default 'Pay at Counter',
  payment_status text not null default 'pending'
    check (payment_status in ('pending', 'paid')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists orders_created_at_idx on public.orders (created_at desc);
create index if not exists orders_status_idx on public.orders (status);

-- Safe upgrade for projects that already ran an older copy of this file.
alter table public.orders add column if not exists table_number text not null default '';

alter table public.orders enable row level security;
drop policy if exists "demo_orders_read" on public.orders;
drop policy if exists "demo_orders_write" on public.orders;
drop policy if exists "demo_orders_update" on public.orders;
create policy "demo_orders_read" on public.orders for select using (true);
create policy "demo_orders_write" on public.orders for insert with check (true);
create policy "demo_orders_update" on public.orders for update using (true) with check (true);
-- The demo permits delete so Settings → Clear today / Reset works from the
-- browser. In production, remove this and make destructive actions owner-only.
drop policy if exists "demo_orders_delete" on public.orders;
create policy "demo_orders_delete" on public.orders for delete using (true);

-- SETTINGS -------------------------------------------------------------------
create table if not exists public.shop_settings (
  id integer primary key default 1 check (id = 1),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.shop_settings enable row level security;
drop policy if exists "demo_settings_read" on public.shop_settings;
drop policy if exists "demo_settings_write" on public.shop_settings;
create policy "demo_settings_read" on public.shop_settings for select using (true);
create policy "demo_settings_write" on public.shop_settings for all using (true) with check (true);

-- HELD COUNTER BILLS ---------------------------------------------------------
create table if not exists public.held_bills (
  id text primary key,
  data jsonb not null,
  created_at timestamptz not null default now()
);

alter table public.held_bills enable row level security;
drop policy if exists "demo_held_read" on public.held_bills;
drop policy if exists "demo_held_write" on public.held_bills;
create policy "demo_held_read" on public.held_bills for select using (true);
create policy "demo_held_write" on public.held_bills for all using (true) with check (true);

-- TOKEN COUNTER --------------------------------------------------------------
create table if not exists public.chompo_counters (
  id text primary key,
  value bigint not null
);

insert into public.chompo_counters (id, value)
values ('orders', 100)
on conflict (id) do nothing;

alter table public.chompo_counters enable row level security;

create or replace function public.next_order_token()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  next_value bigint;
begin
  insert into public.chompo_counters (id, value)
  values ('orders', 101)
  on conflict (id) do update set value = public.chompo_counters.value + 1
  returning value into next_value;

  return 'ORD-' || next_value::text;
end;
$$;

grant execute on function public.next_order_token() to anon, authenticated;

-- Reset helper for the demo danger-zone button. For production, guard it with
-- auth checks or remove it and clear data from the dashboard instead.
create or replace function public.chompo_clear_orders()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from public.orders;
  insert into public.chompo_counters (id, value)
  values ('orders', 100)
  on conflict (id) do update set value = 100;
end;
$$;

grant execute on function public.chompo_clear_orders() to anon, authenticated;

-- REALTIME -------------------------------------------------------------------
do $$
begin
  begin
    alter publication supabase_realtime add table public.menu_items;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.orders;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.shop_settings;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.held_bills;
  exception when duplicate_object then null;
  end;
end $$;
