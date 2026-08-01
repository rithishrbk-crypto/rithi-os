-- =============================================================
-- 0010: Finance
-- =============================================================

create type public.transaction_type as enum ('income', 'expense', 'savings');

create table public.finance_categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  type public.transaction_type not null default 'expense',
  color text default '#06B6D4',
  icon text,
  created_at timestamptz not null default now()
);

create table public.finance_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  category_id uuid references public.finance_categories(id) on delete set null,
  type public.transaction_type not null default 'expense',
  amount numeric(12,2) not null,
  currency text not null default 'INR',
  description text,
  occurred_on date not null default current_date,
  source text, -- e.g. 'freelance', 'salary', 'project'
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_finance_categories_user on public.finance_categories(user_id);
create index idx_finance_transactions_user on public.finance_transactions(user_id);
create index idx_finance_transactions_date on public.finance_transactions(occurred_on);

create trigger trg_finance_transactions_updated_at before update on public.finance_transactions
  for each row execute function public.set_updated_at();

alter table public.finance_categories enable row level security;
alter table public.finance_transactions enable row level security;

create policy "finance_categories_owner" on public.finance_categories for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "finance_transactions_owner" on public.finance_transactions for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
