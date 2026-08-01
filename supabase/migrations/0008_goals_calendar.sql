-- =============================================================
-- 0008: Goal Tracker + Calendar
-- =============================================================

create type public.goal_timeframe as enum ('daily', 'weekly', 'monthly', 'yearly');

create table public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text,
  timeframe public.goal_timeframe not null default 'monthly',
  deadline date,
  completion_percent numeric(5,2) not null default 0 check (completion_percent between 0 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.goal_milestones (
  id uuid primary key default gen_random_uuid(),
  goal_id uuid not null references public.goals(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  completed boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create type public.event_type as enum (
  'assignment', 'meeting', 'hackathon', 'project_deadline', 'goal', 'personal', 'exam'
);

create table public.calendar_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text,
  event_type public.event_type not null default 'personal',
  start_at timestamptz not null,
  end_at timestamptz,
  all_day boolean not null default false,
  location text,
  color text default '#7C3AED',
  -- Optional soft links back to source records for deep-linking
  linked_assignment_id uuid references public.assignments(id) on delete cascade,
  linked_project_id uuid references public.projects(id) on delete cascade,
  linked_goal_id uuid references public.goals(id) on delete cascade,
  linked_meeting_id uuid references public.meetings(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_goals_user on public.goals(user_id);
create index idx_goal_milestones_goal on public.goal_milestones(goal_id);
create index idx_calendar_events_user on public.calendar_events(user_id);
create index idx_calendar_events_start on public.calendar_events(start_at);

create trigger trg_goals_updated_at before update on public.goals
  for each row execute function public.set_updated_at();
create trigger trg_calendar_events_updated_at before update on public.calendar_events
  for each row execute function public.set_updated_at();

alter table public.goals enable row level security;
alter table public.goal_milestones enable row level security;
alter table public.calendar_events enable row level security;

create policy "goals_owner" on public.goals for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "goal_milestones_owner" on public.goal_milestones for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "calendar_events_owner" on public.calendar_events for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
