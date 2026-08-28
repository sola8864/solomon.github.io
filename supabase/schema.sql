-- ===========================================================================
--  Abel Barbershop — database schema
--  Run this in the Supabase SQL editor (or `supabase db push`) before seeding.
-- ===========================================================================

create extension if not exists "pgcrypto";
create extension if not exists "btree_gist";

-- ---------------------------------------------------------------------------
-- Admin allow-list. A Supabase Auth user only reaches /admin once their id is
-- in this table, so signing up alone never grants access.
-- ---------------------------------------------------------------------------
create table if not exists public.admin_users (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  email      text not null,
  full_name  text,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admin_users a where a.user_id = auth.uid());
$$;

-- ---------------------------------------------------------------------------
-- Shop settings — one row, edited from the admin panel. Nothing the client may
-- want to change is hardcoded in the app.
-- ---------------------------------------------------------------------------
create table if not exists public.shop_settings (
  id                smallint primary key default 1 check (id = 1),
  shop_name         text not null default 'Abel Barbershop',
  tagline           text not null default 'Sharp. Classic. Precise.',
  hero_heading      text not null default 'ABEL BARBERSHOP',
  hero_subheading   text not null default 'A premium grooming lounge where the classic cut meets a modern edge.',
  hero_image_url    text,
  about_heading     text not null default 'The Shop',
  about_body        text not null default '',
  address_line1     text not null default '',
  address_line2     text not null default '',
  city              text not null default '',
  postcode          text not null default '',
  country           text not null default '',
  phone             text not null default '',
  email             text not null default '',
  maps_embed_url    text,
  instagram_url     text,
  facebook_url      text,
  tiktok_url        text,
  whatsapp_url      text,
  booking_slot_minutes smallint not null default 15,
  booking_lead_hours   smallint not null default 2,
  booking_horizon_days smallint not null default 60,
  timezone          text not null default 'Europe/London',
  currency_code     text not null default 'GBP',
  currency_symbol   text not null default '£',
  updated_at        timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Services
-- ---------------------------------------------------------------------------
create table if not exists public.service_categories (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  slug        text not null unique,
  description text,
  sort_order  int not null default 0
);

create table if not exists public.services (
  id               uuid primary key default gen_random_uuid(),
  category_id      uuid references public.service_categories (id) on delete set null,
  name             text not null,
  description      text,
  price_cents      int not null default 0 check (price_cents >= 0),
  duration_minutes int not null default 30 check (duration_minutes between 5 and 480),
  image_url        text,
  is_active        boolean not null default true,
  is_featured      boolean not null default false,
  sort_order       int not null default 0,
  created_at       timestamptz not null default now()
);
create index if not exists services_category_idx on public.services (category_id);

-- ---------------------------------------------------------------------------
-- Barbers
-- ---------------------------------------------------------------------------
create table if not exists public.barbers (
  id               uuid primary key default gen_random_uuid(),
  name             text not null,
  slug             text not null unique,
  specialty        text,
  bio              text,
  photo_url        text,
  years_experience int check (years_experience >= 0),
  is_active        boolean not null default true,
  sort_order       int not null default 0,
  created_at       timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Availability: shop opening hours, per-barber schedules, and days off.
-- day_of_week follows JS getDay(): 0 = Sunday .. 6 = Saturday.
-- ---------------------------------------------------------------------------
create table if not exists public.working_hours (
  day_of_week smallint primary key check (day_of_week between 0 and 6),
  opens_at    time not null default '09:00',
  closes_at   time not null default '19:00',
  is_closed   boolean not null default false
);

create table if not exists public.barber_schedules (
  id          uuid primary key default gen_random_uuid(),
  barber_id   uuid not null references public.barbers (id) on delete cascade,
  day_of_week smallint not null check (day_of_week between 0 and 6),
  starts_at   time not null default '09:00',
  ends_at     time not null default '19:00',
  is_working  boolean not null default true,
  unique (barber_id, day_of_week)
);

create table if not exists public.time_off (
  id        uuid primary key default gen_random_uuid(),
  barber_id uuid references public.barbers (id) on delete cascade, -- null = whole shop closed
  starts_on date not null,
  ends_on   date not null,
  reason    text,
  check (ends_on >= starts_on)
);

-- ---------------------------------------------------------------------------
-- Bookings
-- ---------------------------------------------------------------------------
do $$ begin
  create type public.booking_status as enum ('pending', 'confirmed', 'completed', 'cancelled', 'no_show');
exception when duplicate_object then null;
end $$;

create table if not exists public.bookings (
  id               uuid primary key default gen_random_uuid(),
  reference        text not null unique,
  customer_name    text not null,
  customer_phone   text not null,
  customer_email   text not null,
  barber_id        uuid references public.barbers (id) on delete set null,
  starts_at        timestamptz not null,
  ends_at          timestamptz not null,
  status           public.booking_status not null default 'confirmed',
  notes            text,
  total_price_cents int not null default 0,
  duration_minutes  int not null default 0,
  created_at       timestamptz not null default now(),
  check (ends_at > starts_at)
);
create index if not exists bookings_starts_at_idx on public.bookings (starts_at);
create index if not exists bookings_barber_idx on public.bookings (barber_id, starts_at);

-- The double-booking guard. Two live bookings can never overlap for the same
-- barber; cancelled and no-show bookings free the slot again.
alter table public.bookings drop constraint if exists bookings_no_overlap;
alter table public.bookings add constraint bookings_no_overlap
  exclude using gist (
    barber_id with =,
    tstzrange(starts_at, ends_at) with &&
  ) where (status in ('pending', 'confirmed', 'completed'));

create table if not exists public.booking_services (
  id               uuid primary key default gen_random_uuid(),
  booking_id       uuid not null references public.bookings (id) on delete cascade,
  service_id       uuid references public.services (id) on delete set null,
  service_name     text not null,          -- snapshot, so history survives a menu edit
  price_cents      int not null default 0,
  duration_minutes int not null default 0
);
create index if not exists booking_services_booking_idx on public.booking_services (booking_id);

-- ---------------------------------------------------------------------------
-- Gallery, testimonials, contact messages
-- ---------------------------------------------------------------------------
create table if not exists public.gallery_images (
  id           uuid primary key default gen_random_uuid(),
  url          text not null,
  storage_path text,                       -- set when the file lives in Supabase Storage
  caption      text,
  alt_text     text not null default 'Haircut at Abel Barbershop',
  sort_order   int not null default 0,
  is_published boolean not null default true,
  created_at   timestamptz not null default now()
);

create table if not exists public.testimonials (
  id            uuid primary key default gen_random_uuid(),
  author_name   text not null,
  quote         text not null,
  rating        smallint not null default 5 check (rating between 1 and 5),
  service_label text,
  is_published  boolean not null default true,
  sort_order    int not null default 0,
  created_at    timestamptz not null default now()
);

create table if not exists public.contact_messages (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  email      text not null,
  phone      text,
  message    text not null,
  is_read    boolean not null default false,
  created_at timestamptz not null default now()
);

-- ===========================================================================
-- Row level security
-- ---------------------------------------------------------------------------
-- Public (anon) traffic may read published content and nothing else. Bookings
-- and contact messages are written by the server with the service role key,
-- which bypasses RLS, so the browser never gets write access.
-- ===========================================================================
alter table public.admin_users      enable row level security;
alter table public.shop_settings    enable row level security;
alter table public.service_categories enable row level security;
alter table public.services         enable row level security;
alter table public.barbers          enable row level security;
alter table public.working_hours    enable row level security;
alter table public.barber_schedules enable row level security;
alter table public.time_off         enable row level security;
alter table public.bookings         enable row level security;
alter table public.booking_services enable row level security;
alter table public.gallery_images   enable row level security;
alter table public.testimonials     enable row level security;
alter table public.contact_messages enable row level security;

-- Read-your-own admin row (used by the layout guard).
drop policy if exists "admins read own row" on public.admin_users;
create policy "admins read own row" on public.admin_users
  for select using (user_id = auth.uid());

-- Public read policies.
drop policy if exists "public read settings" on public.shop_settings;
create policy "public read settings" on public.shop_settings for select using (true);

drop policy if exists "public read categories" on public.service_categories;
create policy "public read categories" on public.service_categories for select using (true);

drop policy if exists "public read services" on public.services;
create policy "public read services" on public.services for select using (is_active or public.is_admin());

drop policy if exists "public read barbers" on public.barbers;
create policy "public read barbers" on public.barbers for select using (is_active or public.is_admin());

drop policy if exists "public read hours" on public.working_hours;
create policy "public read hours" on public.working_hours for select using (true);

drop policy if exists "public read barber schedules" on public.barber_schedules;
create policy "public read barber schedules" on public.barber_schedules for select using (true);

drop policy if exists "public read time off" on public.time_off;
create policy "public read time off" on public.time_off for select using (true);

drop policy if exists "public read gallery" on public.gallery_images;
create policy "public read gallery" on public.gallery_images for select using (is_published or public.is_admin());

drop policy if exists "public read testimonials" on public.testimonials;
create policy "public read testimonials" on public.testimonials for select using (is_published or public.is_admin());

-- Admin write policies. `for all` covers select/insert/update/delete.
do $$
declare t text;
begin
  foreach t in array array[
    'shop_settings', 'service_categories', 'services', 'barbers', 'working_hours',
    'barber_schedules', 'time_off', 'bookings', 'booking_services',
    'gallery_images', 'testimonials', 'contact_messages'
  ] loop
    execute format('drop policy if exists "admins manage %1$s" on public.%1$I', t);
    execute format(
      'create policy "admins manage %1$s" on public.%1$I for all using (public.is_admin()) with check (public.is_admin())',
      t
    );
  end loop;
end $$;

-- ===========================================================================
-- Storage buckets for uploaded images.
-- ===========================================================================
insert into storage.buckets (id, name, public)
values ('gallery', 'gallery', true), ('barbers', 'barbers', true), ('services', 'services', true)
on conflict (id) do nothing;

drop policy if exists "public read shop images" on storage.objects;
create policy "public read shop images" on storage.objects
  for select using (bucket_id in ('gallery', 'barbers', 'services'));

drop policy if exists "admins write shop images" on storage.objects;
create policy "admins write shop images" on storage.objects
  for all
  using (bucket_id in ('gallery', 'barbers', 'services') and public.is_admin())
  with check (bucket_id in ('gallery', 'barbers', 'services') and public.is_admin());
