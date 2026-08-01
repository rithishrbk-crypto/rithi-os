-- =============================================================
-- 0006: Freelance CRM
-- =============================================================

create type public.lead_stage as enum (
  'new', 'contacted', 'proposal_sent', 'negotiating', 'won', 'lost'
);

create type public.proposal_status as enum (
  'draft', 'sent', 'viewed', 'accepted', 'rejected'
);

create type public.payment_status as enum ('pending', 'partial', 'paid', 'overdue');

create table public.clients (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  company text,
  email text,
  phone text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  client_id uuid references public.clients(id) on delete set null,
  title text not null,
  source text,
  stage public.lead_stage not null default 'new',
  estimated_value numeric(12,2),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.meetings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  client_id uuid references public.clients(id) on delete set null,
  lead_id uuid references public.leads(id) on delete set null,
  title text not null,
  scheduled_at timestamptz not null,
  location text,
  notes text,
  created_at timestamptz not null default now()
);

create table public.proposals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  client_id uuid references public.clients(id) on delete set null,
  lead_id uuid references public.leads(id) on delete set null,
  title text not null,
  amount numeric(12,2),
  status public.proposal_status not null default 'draft',
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  client_id uuid references public.clients(id) on delete set null,
  proposal_id uuid references public.proposals(id) on delete set null,
  amount numeric(12,2) not null,
  status public.payment_status not null default 'pending',
  due_date date,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.follow_ups (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  client_id uuid references public.clients(id) on delete set null,
  lead_id uuid references public.leads(id) on delete set null,
  note text not null,
  due_date date,
  completed boolean not null default false,
  created_at timestamptz not null default now()
);

create index idx_clients_user on public.clients(user_id);
create index idx_leads_user on public.leads(user_id);
create index idx_meetings_user on public.meetings(user_id);
create index idx_proposals_user on public.proposals(user_id);
create index idx_payments_user on public.payments(user_id);
create index idx_follow_ups_user on public.follow_ups(user_id);

create trigger trg_clients_updated_at before update on public.clients
  for each row execute function public.set_updated_at();
create trigger trg_leads_updated_at before update on public.leads
  for each row execute function public.set_updated_at();
create trigger trg_proposals_updated_at before update on public.proposals
  for each row execute function public.set_updated_at();

alter table public.clients enable row level security;
alter table public.leads enable row level security;
alter table public.meetings enable row level security;
alter table public.proposals enable row level security;
alter table public.payments enable row level security;
alter table public.follow_ups enable row level security;

create policy "clients_owner" on public.clients for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "leads_owner" on public.leads for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "meetings_owner" on public.meetings for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "proposals_owner" on public.proposals for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "payments_owner" on public.payments for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "follow_ups_owner" on public.follow_ups for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
