-- =============================================================
-- 0001: Extensions & shared helpers
-- =============================================================

create extension if not exists "pgcrypto";
create extension if not exists "pg_trgm";

-- Generic updated_at trigger, reused by every table below.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Shared enum types --------------------------------------------------------

create type public.priority_level as enum ('low', 'medium', 'high', 'urgent');

create type public.task_status as enum ('todo', 'in_progress', 'done', 'archived');

create type public.task_category as enum (
  'college', 'project', 'freelance', 'startup', 'personal', 'health', 'other'
);

create type public.recurrence_rule as enum (
  'none', 'daily', 'weekdays', 'weekly', 'monthly'
);
