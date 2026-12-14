-- FuelWatch Malawi: planned Supabase schema (NOT YET APPLIED).
-- Mirrors src/types/domain.ts. Apply when connecting the real database.

create type public.fuel_type as enum ('petrol', 'diesel', 'paraffin');
create type public.app_role as enum ('admin', 'staff');

create table public.districts (
  id text primary key,
  name text not null,
  region text not null check (region in ('northern', 'central', 'southern'))
);

create table public.stations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  brand text not null default '',
  district_id text not null references public.districts(id),
  area text not null default '',
  landmark text not null default '',
  phone text not null default '',
  opening_hours text not null default '',
  latitude double precision check (latitude between -90 and 90),
  longitude double precision check (longitude between -180 and 180),
  is_sample boolean not null default false,
  created_at timestamptz not null default now()
);
create index stations_district_idx on public.stations (district_id);

-- One row per (station, fuel).
create table public.fuel_stock (
  station_id uuid not null references public.stations(id) on delete cascade,
  fuel public.fuel_type not null,
  available boolean not null default false,
  litres integer check (litres >= 0),
  next_delivery timestamptz,
  last_ran_out timestamptz,
  updated_at timestamptz not null default now(),
  primary key (station_id, fuel)
);

-- Links an auth user to a role and (for staff) a station.
create table public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  role public.app_role not null default 'staff',
  station_id uuid references public.stations(id) on delete set null
);

create table public.status_events (
  id bigint generated always as identity primary key,
  station_id uuid not null references public.stations(id) on delete cascade,
  fuel public.fuel_type not null,
  available boolean not null,
  litres integer,
  at timestamptz not null default now(),
  by_user uuid references auth.users(id) on delete set null
);
create index status_events_station_idx on public.status_events (station_id, at desc);

-- Set last_ran_out automatically and log every status change.
create function public.on_fuel_stock_update() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if old.available and not new.available then
    new.last_ran_out := now();
  end if;
  if not new.available then
    new.litres := 0;
  end if;
  new.updated_at := now();
  insert into status_events (station_id, fuel, available, litres, by_user)
  values (new.station_id, new.fuel, new.available, new.litres, auth.uid());
  return new;
end $$;
create trigger fuel_stock_update before update on public.fuel_stock
  for each row execute function public.on_fuel_stock_update();

-- Helpers for policies.
create function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where user_id = auth.uid() and role = 'admin');
$$;
create function public.my_station() returns uuid
language sql stable security definer set search_path = public as $$
  select station_id from profiles where user_id = auth.uid();
$$;

-- Row-level security: public read; staff write their own station; admins everything.
alter table public.districts enable row level security;
alter table public.stations enable row level security;
alter table public.fuel_stock enable row level security;
alter table public.profiles enable row level security;
alter table public.status_events enable row level security;

create policy "read districts" on public.districts for select using (true);
create policy "read stations" on public.stations for select using (true);
create policy "read stock" on public.fuel_stock for select using (true);
create policy "read events" on public.status_events for select using (true);

create policy "admin manages stations" on public.stations for all
  using (public.is_admin()) with check (public.is_admin());
create policy "staff edit own station" on public.stations for update
  using (id = public.my_station()) with check (id = public.my_station());

create policy "admin manages stock" on public.fuel_stock for all
  using (public.is_admin()) with check (public.is_admin());
create policy "staff update own stock" on public.fuel_stock for update
  using (station_id = public.my_station()) with check (station_id = public.my_station());

create policy "read own profile" on public.profiles for select
  using (user_id = auth.uid() or public.is_admin());
create policy "admin manages profiles" on public.profiles for all
  using (public.is_admin()) with check (public.is_admin());

-- Note: staff must not change district_id. Enforce with a column-level
-- grant or trigger when this is applied.

-- Live updates for the public pages.
alter publication supabase_realtime add table public.fuel_stock;
