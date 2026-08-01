-- =============================================================
-- 0004: Daily Planner
-- =============================================================

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text,
  category public.task_category not null default 'personal',
  priority public.priority_level not null default 'medium',
  status public.task_status not null default 'todo',
  scheduled_date date,
  scheduled_time time,
  duration_minutes integer,
  recurrence public.recurrence_rule not null default 'none',
  parent_task_id uuid references public.tasks(id) on delete cascade,
  sort_order integer not null default 0,
  xp_value integer not null default 10,
  completed_at timestamptz,
  linked_project_id uuid, -- soft link, FK added once projects table exists
  linked_assignment_id uuid references public.assignments(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.pomodoro_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  task_id uuid references public.tasks(id) on delete set null,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  focus_minutes integer not null default 25,
  break_minutes integer not null default 5,
  completed boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.daily_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  review_date date not null,
  wins text,
  challenges text,
  tomorrow_focus text,
  mood_rating smallint check (mood_rating between 1 and 5),
  productivity_score smallint check (productivity_score between 0 and 100),
  created_at timestamptz not null default now(),
  unique (user_id, review_date)
);

create index idx_tasks_user on public.tasks(user_id);
create index idx_tasks_scheduled_date on public.tasks(scheduled_date);
create index idx_pomodoro_user on public.pomodoro_sessions(user_id);
create index idx_daily_reviews_user on public.daily_reviews(user_id);

create trigger trg_tasks_updated_at before update on public.tasks
  for each row execute function public.set_updated_at();

alter table public.tasks enable row level security;
alter table public.pomodoro_sessions enable row level security;
alter table public.daily_reviews enable row level security;

create policy "tasks_owner" on public.tasks for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "pomodoro_owner" on public.pomodoro_sessions for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "daily_reviews_owner" on public.daily_reviews for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
