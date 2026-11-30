-- Run once in Supabase SQL Editor before deploying this BalanceKu version.
-- Existing records are assigned the currency currently saved in each user's preferences.

alter table public.transactions add column if not exists currency text;
alter table public.budgets add column if not exists currency text;

update public.transactions as t
set currency = coalesce(s.currency, 'IDR')
from public.settings as s
where s.user_id = t.user_id
  and s.id = 'preferences'
  and t.currency is null;

update public.transactions set currency = 'IDR' where currency is null;
update public.budgets as b
set currency = coalesce(s.currency, 'IDR')
from public.settings as s
where s.user_id = b.user_id
  and s.id = 'preferences'
  and b.currency is null;

update public.budgets set currency = 'IDR' where currency is null;

alter table public.transactions alter column currency set default 'IDR';
alter table public.transactions alter column currency set not null;
alter table public.budgets alter column currency set default 'IDR';
alter table public.budgets alter column currency set not null;
