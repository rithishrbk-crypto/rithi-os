-- =============================================================
-- 0012: Developer Hub
-- NOTE: credential values are stored as plain text protected only by
-- row-level security. This is acceptable for a single-user personal
-- vault but should NOT be used to store high-value production secrets
-- without adding application-level encryption (e.g. pgsodium/Vault).
-- =============================================================

create type public.credential_service as enum (
  'github', 'firebase', 'supabase', 'vercel', 'openai', 'anthropic', 'openrouter', 'gemini', 'other'
);

create table public.dev_credentials (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  service public.credential_service not null default 'other',
  label text not null,
  value text not null,
  is_secret boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.dev_links (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  url text not null,
  category text,
  created_at timestamptz not null default now()
);

create type public.deployment_env as enum ('production', 'preview', 'development');

create table public.deployment_status (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  project_id uuid references public.projects(id) on delete cascade,
  environment public.deployment_env not null default 'production',
  status text not null default 'unknown',
  url text,
  last_deployed_at timestamptz,
  created_at timestamptz not null default now()
);

create index idx_dev_credentials_user on public.dev_credentials(user_id);
create index idx_dev_links_user on public.dev_links(user_id);
create index idx_deployment_status_user on public.deployment_status(user_id);

create trigger trg_dev_credentials_updated_at before update on public.dev_credentials
  for each row execute function public.set_updated_at();

alter table public.dev_credentials enable row level security;
alter table public.dev_links enable row level security;
alter table public.deployment_status enable row level security;

create policy "dev_credentials_owner" on public.dev_credentials for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "dev_links_owner" on public.dev_links for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "deployment_status_owner" on public.deployment_status for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
