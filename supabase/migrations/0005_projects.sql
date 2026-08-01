-- =============================================================
-- 0005: Project Manager
-- =============================================================

create type public.project_status as enum (
  'idea', 'planning', 'in_progress', 'on_hold', 'completed', 'archived'
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  description text,
  tech_stack text[] not null default '{}',
  status public.project_status not null default 'planning',
  priority public.priority_level not null default 'medium',
  deadline timestamptz,
  progress numeric(5,2) not null default 0 check (progress between 0 and 100),
  github_url text,
  live_url text,
  cover_image_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.tasks
  add constraint fk_tasks_project foreign key (linked_project_id)
  references public.projects(id) on delete set null;

create table public.project_milestones (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  due_date date,
  completed boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.project_kanban_columns (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.project_kanban_cards (
  id uuid primary key default gen_random_uuid(),
  column_id uuid not null references public.project_kanban_columns(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text,
  priority public.priority_level not null default 'medium',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.project_bugs (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text,
  severity public.priority_level not null default 'medium',
  status public.task_status not null default 'todo',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.project_ideas (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now()
);

create table public.project_notes (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now()
);

create table public.project_images (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  image_path text not null,
  caption text,
  created_at timestamptz not null default now()
);

create table public.project_versions (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  version_label text not null,
  changelog text,
  released_at timestamptz default now(),
  created_at timestamptz not null default now()
);

create index idx_projects_user on public.projects(user_id);
create index idx_milestones_project on public.project_milestones(project_id);
create index idx_kanban_cards_column on public.project_kanban_cards(column_id);
create index idx_bugs_project on public.project_bugs(project_id);

create trigger trg_projects_updated_at before update on public.projects
  for each row execute function public.set_updated_at();
create trigger trg_kanban_cards_updated_at before update on public.project_kanban_cards
  for each row execute function public.set_updated_at();
create trigger trg_bugs_updated_at before update on public.project_bugs
  for each row execute function public.set_updated_at();

alter table public.projects enable row level security;
alter table public.project_milestones enable row level security;
alter table public.project_kanban_columns enable row level security;
alter table public.project_kanban_cards enable row level security;
alter table public.project_bugs enable row level security;
alter table public.project_ideas enable row level security;
alter table public.project_notes enable row level security;
alter table public.project_images enable row level security;
alter table public.project_versions enable row level security;

create policy "projects_owner" on public.projects for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "milestones_owner" on public.project_milestones for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "kanban_columns_owner" on public.project_kanban_columns for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "kanban_cards_owner" on public.project_kanban_cards for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "bugs_owner" on public.project_bugs for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "ideas_owner" on public.project_ideas for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "project_notes_owner" on public.project_notes for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "project_images_owner" on public.project_images for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "project_versions_owner" on public.project_versions for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
