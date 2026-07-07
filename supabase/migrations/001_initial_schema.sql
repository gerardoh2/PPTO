-- MVP Presupuesto Personal - Esquema inicial
-- Ejecutar en Supabase SQL Editor o con Supabase CLI

create extension if not exists "pgcrypto";

create table public.categories (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users(id) on delete cascade,
  name        text not null,
  type        text not null check (type in ('expense', 'income')),
  color       text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  constraint categories_name_type_user_unique
    unique nulls not distinct (user_id, name, type)
);

create table public.monthly_incomes (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users(id) on delete cascade,
  name        text not null,
  amount      numeric(12, 2) not null check (amount >= 0),
  month       date not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  constraint monthly_incomes_name_month_user_unique
    unique nulls not distinct (user_id, name, month)
);

create table public.budget_allocations (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid references auth.users(id) on delete cascade,
  category_id   uuid not null references public.categories(id) on delete cascade,
  month         date not null,
  amount_limit  numeric(12, 2) not null check (amount_limit >= 0),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  constraint budget_allocations_category_month_user_unique
    unique nulls not distinct (user_id, category_id, month)
);

create table public.transactions (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid references auth.users(id) on delete cascade,
  category_id      uuid not null references public.categories(id) on delete restrict,
  type             text not null check (type in ('expense', 'income')),
  amount           numeric(12, 2) not null check (amount > 0),
  transaction_date date not null default current_date,
  description      text,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create index idx_categories_user_type on public.categories (user_id, type);
create index idx_monthly_incomes_user_month on public.monthly_incomes (user_id, month);
create index idx_budget_allocations_user_month on public.budget_allocations (user_id, month);
create index idx_transactions_user_date on public.transactions (user_id, transaction_date desc);
create index idx_transactions_user_category on public.transactions (user_id, category_id);
create index idx_transactions_user_type_date on public.transactions (user_id, type, transaction_date desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_categories_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

create trigger trg_monthly_incomes_updated_at
  before update on public.monthly_incomes
  for each row execute function public.set_updated_at();

create trigger trg_budget_allocations_updated_at
  before update on public.budget_allocations
  for each row execute function public.set_updated_at();

create trigger trg_transactions_updated_at
  before update on public.transactions
  for each row execute function public.set_updated_at();

create or replace view public.budget_vs_actual
with (security_invoker = true)
as
select
  ba.user_id,
  ba.month,
  c.id            as category_id,
  c.name          as category_name,
  c.color         as category_color,
  ba.amount_limit as budgeted,
  coalesce(
    sum(t.amount) filter (where t.type = 'expense'),
    0
  )               as spent,
  ba.amount_limit - coalesce(
    sum(t.amount) filter (where t.type = 'expense'),
    0
  )               as remaining
from public.budget_allocations ba
join public.categories c on c.id = ba.category_id
left join public.transactions t
  on t.category_id = ba.category_id
 and t.user_id is not distinct from ba.user_id
 and t.type = 'expense'
 and date_trunc('month', t.transaction_date) = date_trunc('month', ba.month)
group by
  ba.user_id, ba.month, c.id, c.name, c.color, ba.amount_limit;

alter table public.categories enable row level security;
alter table public.monthly_incomes enable row level security;
alter table public.budget_allocations enable row level security;
alter table public.transactions enable row level security;

create policy "mvp_categories_all"
  on public.categories for all
  using (true) with check (true);

create policy "mvp_monthly_incomes_all"
  on public.monthly_incomes for all
  using (true) with check (true);

create policy "mvp_budget_allocations_all"
  on public.budget_allocations for all
  using (true) with check (true);

create policy "mvp_transactions_all"
  on public.transactions for all
  using (true) with check (true);

insert into public.categories (name, type, color) values
  ('Comida', 'expense', '#ef4444'),
  ('Transporte', 'expense', '#3b82f6'),
  ('Entretenimiento', 'expense', '#a855f7'),
  ('Servicios', 'expense', '#f97316'),
  ('Salario', 'income', '#22c55e'),
  ('Trabajo extra', 'income', '#14b8a6');
