-- =============================================================
-- 0003: College Hub
-- =============================================================

create table public.subjects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  code text,
  instructor text,
  color text default '#7C3AED',
  credits numeric(3,1),
  semester text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.assignments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subject_id uuid references public.subjects(id) on delete set null,
  title text not null,
  description text,
  priority public.priority_level not null default 'medium',
  status public.task_status not null default 'todo',
  deadline timestamptz,
  ai_summary text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.assignment_attachments (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignments(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  file_name text not null,
  file_path text not null, -- Supabase Storage object path
  file_size integer,
  mime_type text,
  created_at timestamptz not null default now()
);

create table public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subject_id uuid references public.subjects(id) on delete set null,
  title text not null,
  content text,
  pdf_path text, -- Supabase Storage object path for uploaded PDF
  pinned boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.attendance_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subject_id uuid not null references public.subjects(id) on delete cascade,
  class_date date not null,
  attended boolean not null default true,
  note text,
  created_at timestamptz not null default now(),
  unique (subject_id, class_date)
);

create table public.exam_countdowns (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subject_id uuid references public.subjects(id) on delete set null,
  title text not null,
  exam_date timestamptz not null,
  location text,
  syllabus_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.internal_marks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subject_id uuid not null references public.subjects(id) on delete cascade,
  assessment_name text not null,
  marks_obtained numeric(6,2) not null,
  marks_total numeric(6,2) not null,
  assessment_date date,
  created_at timestamptz not null default now()
);

-- Indexes -------------------------------------------------------------
create index idx_subjects_user on public.subjects(user_id);
create index idx_assignments_user on public.assignments(user_id);
create index idx_assignments_subject on public.assignments(subject_id);
create index idx_notes_user on public.notes(user_id);
create index idx_attendance_user on public.attendance_records(user_id);
create index idx_exam_countdowns_user on public.exam_countdowns(user_id);
create index idx_internal_marks_user on public.internal_marks(user_id);

-- updated_at triggers ---------------------------------------------------
create trigger trg_subjects_updated_at before update on public.subjects
  for each row execute function public.set_updated_at();
create trigger trg_assignments_updated_at before update on public.assignments
  for each row execute function public.set_updated_at();
create trigger trg_notes_updated_at before update on public.notes
  for each row execute function public.set_updated_at();
create trigger trg_exam_countdowns_updated_at before update on public.exam_countdowns
  for each row execute function public.set_updated_at();

-- RLS ---------------------------------------------------------------------
alter table public.subjects enable row level security;
alter table public.assignments enable row level security;
alter table public.assignment_attachments enable row level security;
alter table public.notes enable row level security;
alter table public.attendance_records enable row level security;
alter table public.exam_countdowns enable row level security;
alter table public.internal_marks enable row level security;

create policy "subjects_owner" on public.subjects for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "assignments_owner" on public.assignments for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "assignment_attachments_owner" on public.assignment_attachments for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "notes_owner" on public.notes for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "attendance_owner" on public.attendance_records for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "exam_countdowns_owner" on public.exam_countdowns for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "internal_marks_owner" on public.internal_marks for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
