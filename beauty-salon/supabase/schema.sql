-- ============================================================
-- BEAUTY SALON — Supabase Schema
-- Run this in Supabase SQL Editor (Settings → SQL Editor)
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ============================================================
-- 1. PROFILES (extends auth.users)
-- ============================================================
create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  role        text not null default 'client' check (role in ('client', 'master', 'admin')),
  full_name   text,
  phone       text,
  avatar_url  text,
  created_at  timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "Public profiles are viewable by everyone"
  on public.profiles for select using (true);

create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'role', 'client')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- 2. MASTERS
-- ============================================================
create table public.masters (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid unique references public.profiles(id) on delete cascade,
  bio         text,
  photo_url   text,
  is_active   boolean default true,
  created_at  timestamptz default now()
);

alter table public.masters enable row level security;

create policy "Masters viewable by all" on public.masters for select using (true);
create policy "Admins manage masters" on public.masters for all
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));
create policy "Masters update own" on public.masters for update
  using (user_id = auth.uid());

-- ============================================================
-- 3. SERVICES
-- ============================================================
create table public.services (
  id          uuid primary key default uuid_generate_v4(),
  name        text not null,
  description text,
  price       numeric(10,2) not null,
  duration    int not null, -- minutes
  category    text,
  is_active   boolean default true,
  deleted_at  timestamptz,
  created_at  timestamptz default now()
);

alter table public.services enable row level security;

create policy "Services viewable by all" on public.services for select using (deleted_at is null);
create policy "Admins manage services" on public.services for all
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- ============================================================
-- 4. SERVICE ↔ MASTER (many-to-many)
-- ============================================================
create table public.service_masters (
  service_id  uuid references public.services(id) on delete cascade,
  master_id   uuid references public.masters(id) on delete cascade,
  primary key (service_id, master_id)
);

alter table public.service_masters enable row level security;

create policy "Service-masters viewable by all" on public.service_masters for select using (true);
create policy "Admins manage service_masters" on public.service_masters for all
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- ============================================================
-- 5. AVAILABLE SLOTS (мастер выставляет свободное время)
-- ============================================================
create table public.available_slots (
  id          uuid primary key default uuid_generate_v4(),
  master_id   uuid references public.masters(id) on delete cascade,
  slot_date   date not null,
  start_time  time not null,
  end_time    time not null,
  is_blocked  boolean default false,
  created_at  timestamptz default now(),
  unique (master_id, slot_date, start_time)
);

alter table public.available_slots enable row level security;

create policy "Slots viewable by all" on public.available_slots for select using (true);
create policy "Masters manage own slots" on public.available_slots for all
  using (
    master_id in (select id from public.masters where user_id = auth.uid())
    or exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- ============================================================
-- 6. BOOKINGS
-- ============================================================
create table public.bookings (
  id           uuid primary key default uuid_generate_v4(),
  client_id    uuid references public.profiles(id) on delete set null,
  master_id    uuid references public.masters(id) on delete set null,
  service_id   uuid references public.services(id) on delete set null,
  slot_id      uuid references public.available_slots(id) on delete set null,
  booking_date date not null,
  start_time   time not null,
  end_time     time not null,
  status       text not null default 'pending'
               check (status in ('pending','confirmed','cancelled','completed','refunded')),
  notes        text,
  created_at   timestamptz default now()
);

alter table public.bookings enable row level security;

create policy "Clients see own bookings" on public.bookings for select
  using (client_id = auth.uid());
create policy "Masters see their bookings" on public.bookings for select
  using (master_id in (select id from public.masters where user_id = auth.uid()));
create policy "Admins see all bookings" on public.bookings for select
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));
create policy "Clients create bookings" on public.bookings for insert
  with check (client_id = auth.uid());
create policy "Clients cancel own pending bookings" on public.bookings for update
  using (client_id = auth.uid() and status = 'pending');
create policy "Admins update all bookings" on public.bookings for update
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- ============================================================
-- 7. PAYMENTS
-- ============================================================
create table public.payments (
  id              uuid primary key default uuid_generate_v4(),
  booking_id      uuid references public.bookings(id) on delete cascade,
  amount          numeric(10,2) not null,
  status          text not null default 'pending'
                  check (status in ('pending','paid','failed','refunded')),
  payment_method  text default 'kaspi',
  kaspi_phone     text,
  confirmed_at    timestamptz,
  created_at      timestamptz default now()
);

alter table public.payments enable row level security;

create policy "Clients see own payments" on public.payments for select
  using (booking_id in (select id from public.bookings where client_id = auth.uid()));
create policy "Admins manage payments" on public.payments for all
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));
create policy "Clients create payments" on public.payments for insert
  with check (booking_id in (select id from public.bookings where client_id = auth.uid()));

-- ============================================================
-- 8. REVIEWS
-- ============================================================
create table public.reviews (
  id          uuid primary key default uuid_generate_v4(),
  booking_id  uuid unique references public.bookings(id) on delete cascade,
  client_id   uuid references public.profiles(id) on delete set null,
  master_id   uuid references public.masters(id) on delete cascade,
  rating      int not null check (rating between 1 and 5),
  comment     text,
  is_visible  boolean default true,
  created_at  timestamptz default now()
);

alter table public.reviews enable row level security;

create policy "Visible reviews public" on public.reviews for select using (is_visible = true);
create policy "Clients create review for own completed booking" on public.reviews for insert
  with check (
    client_id = auth.uid()
    and booking_id in (
      select id from public.bookings
      where client_id = auth.uid() and status = 'completed'
    )
  );
create policy "Admins manage reviews" on public.reviews for all
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- ============================================================
-- 9. PORTFOLIO
-- ============================================================
create table public.portfolio (
  id          uuid primary key default uuid_generate_v4(),
  master_id   uuid references public.masters(id) on delete cascade,
  image_url   text not null,
  description text,
  service_id  uuid references public.services(id) on delete set null,
  created_at  timestamptz default now()
);

alter table public.portfolio enable row level security;

create policy "Portfolio viewable by all" on public.portfolio for select using (true);
create policy "Masters manage own portfolio" on public.portfolio for all
  using (master_id in (select id from public.masters where user_id = auth.uid()));
create policy "Admins manage all portfolio" on public.portfolio for all
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- ============================================================
-- Storage buckets
-- ============================================================
insert into storage.buckets (id, name, public) values ('avatars', 'avatars', true) on conflict do nothing;
insert into storage.buckets (id, name, public) values ('portfolio', 'portfolio', true) on conflict do nothing;

create policy "Avatar upload by owner" on storage.objects for insert
  with check (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "Avatars public read" on storage.objects for select
  using (bucket_id = 'avatars');

create policy "Portfolio upload by master" on storage.objects for insert
  with check (bucket_id = 'portfolio');
create policy "Portfolio public read" on storage.objects for select
  using (bucket_id = 'portfolio');
