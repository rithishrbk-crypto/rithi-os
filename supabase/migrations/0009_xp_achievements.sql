-- =============================================================
-- 0009: XP System & Achievements
-- =============================================================

create type public.xp_source as enum (
  'task', 'assignment', 'project_milestone', 'goal', 'pomodoro', 'streak_bonus', 'manual'
);

create table public.xp_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  amount integer not null,
  source public.xp_source not null default 'task',
  reference_id uuid, -- id of the task/assignment/etc that granted XP
  note text,
  created_at timestamptz not null default now()
);

create table public.achievements (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  description text,
  icon text,
  xp_reward integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.user_achievements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  achievement_id uuid not null references public.achievements(id) on delete cascade,
  unlocked_at timestamptz not null default now(),
  unique (user_id, achievement_id)
);

create type public.challenge_period as enum ('weekly', 'monthly');

create table public.challenges (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text,
  period public.challenge_period not null default 'weekly',
  target_count integer not null default 1,
  progress_count integer not null default 0,
  xp_reward integer not null default 50,
  starts_on date not null default current_date,
  ends_on date,
  completed boolean not null default false,
  created_at timestamptz not null default now()
);

create index idx_xp_logs_user on public.xp_logs(user_id);
create index idx_user_achievements_user on public.user_achievements(user_id);
create index idx_challenges_user on public.challenges(user_id);

alter table public.xp_logs enable row level security;
alter table public.achievements enable row level security;
alter table public.user_achievements enable row level security;
alter table public.challenges enable row level security;

create policy "xp_logs_owner" on public.xp_logs for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
-- Achievement catalog is readable by all authenticated users, not owned per-user.
create policy "achievements_read_all" on public.achievements for select
  using (auth.role() = 'authenticated');
create policy "user_achievements_owner" on public.user_achievements for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "challenges_owner" on public.challenges for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Keep profiles.xp_total / level in sync whenever an XP log is inserted.
create or replace function public.apply_xp_log()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  update public.profiles
    set xp_total = greatest(0, xp_total + new.amount)
    where id = new.user_id;
  return new;
end;
$$;

create trigger trg_apply_xp_log
  after insert on public.xp_logs
  for each row execute function public.apply_xp_log();
