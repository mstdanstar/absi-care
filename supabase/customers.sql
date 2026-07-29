-- ABSI Care — Customers CRM migration
-- Run this in the Supabase SQL editor (after schema.sql has already been applied).

-- 1. customers table
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text,
  phone text,
  photo_path text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists customers_created_at_idx
  on public.customers (created_at desc);

alter table public.customers enable row level security;

drop policy if exists "admin reads customers" on public.customers;
drop policy if exists "admin inserts customers" on public.customers;
drop policy if exists "admin updates customers" on public.customers;
drop policy if exists "admin deletes customers" on public.customers;

create policy "admin reads customers"
  on public.customers for select
  using (public.is_admin());

create policy "admin inserts customers"
  on public.customers for insert
  with check (public.is_admin());

create policy "admin updates customers"
  on public.customers for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "admin deletes customers"
  on public.customers for delete
  using (public.is_admin());

-- 2. storage bucket for foot photos (private)
insert into storage.buckets (id, name, public)
values ('customer-photos', 'customer-photos', false)
on conflict (id) do nothing;

-- 3. storage RLS — admin only, scoped to this bucket
drop policy if exists "admin reads customer photos" on storage.objects;
drop policy if exists "admin uploads customer photos" on storage.objects;
drop policy if exists "admin updates customer photos" on storage.objects;
drop policy if exists "admin deletes customer photos" on storage.objects;

create policy "admin reads customer photos"
  on storage.objects for select
  using (bucket_id = 'customer-photos' and public.is_admin());

create policy "admin uploads customer photos"
  on storage.objects for insert
  with check (bucket_id = 'customer-photos' and public.is_admin());

create policy "admin updates customer photos"
  on storage.objects for update
  using (bucket_id = 'customer-photos' and public.is_admin());

create policy "admin deletes customer photos"
  on storage.objects for delete
  using (bucket_id = 'customer-photos' and public.is_admin());
