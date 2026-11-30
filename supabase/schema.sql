-- Run this entire script in Supabase Dashboard > SQL Editor.
-- All rows are owned by one authenticated user and protected by RLS.

create table if not exists public.transactions (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  type text not null check (type in ('income','expense')),
  "categoryId" text,
  amount numeric(14,2) not null check (amount > 0),
  currency text not null default 'IDR',
  date date not null,
  note text,
  "createdAt" timestamptz default now(),
  "updatedAt" timestamptz default now()
);

create table if not exists public.categories (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  type text not null check (type in ('income','expense')),
  color text not null default '#78836A',
  icon text not null default 'Tag',
  "isDefault" boolean not null default false
);

create table if not exists public.budgets (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  "categoryId" text not null,
  amount numeric(14,2) not null check (amount > 0),
  currency text not null default 'IDR',
  month integer not null check (month between 1 and 12),
  year integer not null,
  "monthYear" text not null
);

create table if not exists public.settings (
  id text not null default 'preferences',
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null default '',
  currency text not null default 'IDR',
  "dateFormat" text not null default 'dd MMM yyyy',
  theme text not null default 'system' check (theme in ('system','light','dark')),
  primary key (user_id, id)
);

create index if not exists transactions_user_date_idx on public.transactions(user_id, date desc);
create index if not exists categories_user_idx on public.categories(user_id);
create index if not exists budgets_user_month_idx on public.budgets(user_id, "monthYear");

alter table public.transactions enable row level security;
alter table public.categories enable row level security;
alter table public.budgets enable row level security;
alter table public.settings enable row level security;

drop policy if exists "Users manage their own transactions" on public.transactions;
create policy "Users manage their own transactions" on public.transactions
  for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "Users manage their own categories" on public.categories;
create policy "Users manage their own categories" on public.categories
  for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "Users manage their own budgets" on public.budgets;
create policy "Users manage their own budgets" on public.budgets
  for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "Users manage their own settings" on public.settings;
create policy "Users manage their own settings" on public.settings
  for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.transactions, public.categories, public.budgets, public.settings to authenticated;
