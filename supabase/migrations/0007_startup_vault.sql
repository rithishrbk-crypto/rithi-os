-- =============================================================
-- 0007: Startup Vault
-- =============================================================

create table public.startup_ideas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  problem text,
  solution text,
  target_users text,
  competitors text,
  revenue_model text,
  mvp_notes text,
  roadmap text,
  research_notes text,
  priority public.priority_level not null default 'medium',
  status public.project_status not null default 'idea',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_startup_ideas_user on public.startup_ideas(user_id);

create trigger trg_startup_ideas_updated_at before update on public.startup_ideas
  for each row execute function public.set_updated_at();

alter table public.startup_ideas enable row level security;

create policy "startup_ideas_owner" on public.startup_ideas for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
