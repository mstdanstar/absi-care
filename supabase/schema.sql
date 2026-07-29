-- FIXIFOOT schema
-- Run this in the Supabase SQL editor after creating a new project.

create type public.user_role as enum ('admin', 'user');
create type public.transaction_type as enum ('income', 'expense');

-- Profiles: one row per auth.users, holds role
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  role public.user_role not null default 'user',
  created_at timestamptz not null default now()
);

-- Transactions
create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  type public.transaction_type not null,
  amount numeric(14, 2) not null check (amount >= 0),
  category text not null,
  note text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

-- Trigger: create profile on signup, promote the founding admin by email
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, role)
  values (
    new.id,
    new.email,
    case when new.email = 'mstdanstar@gmail.com' then 'admin'::public.user_role
         else 'user'::public.user_role end
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Helper: is the current user an admin?
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- RLS
alter table public.profiles enable row level security;
alter table public.transactions enable row level security;

-- Profiles policies
create policy "read own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "admin reads all profiles"
  on public.profiles for select
  using (public.is_admin());

create policy "admin updates any profile role"
  on public.profiles for update
  using (public.is_admin())
  with check (public.is_admin());

-- Transactions policies: admin only, all operations
create policy "admin reads transactions"
  on public.transactions for select
  using (public.is_admin());

create policy "admin inserts transactions"
  on public.transactions for insert
  with check (public.is_admin());

create policy "admin updates transactions"
  on public.transactions for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "admin deletes transactions"
  on public.transactions for delete
  using (public.is_admin());
