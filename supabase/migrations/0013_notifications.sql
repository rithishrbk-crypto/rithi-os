-- =============================================================
-- 0013: Notifications
-- =============================================================

create type public.notification_type as enum (
  'deadline', 'achievement', 'reminder', 'system', 'streak'
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type public.notification_type not null default 'system',
  title text not null,
  body text,
  read boolean not null default false,
  action_url text,
  created_at timestamptz not null default now()
);

create index idx_notifications_user on public.notifications(user_id);
create index idx_notifications_unread on public.notifications(user_id, read) where read = false;

alter table public.notifications enable row level security;

create policy "notifications_owner" on public.notifications for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Enable realtime for notifications and a few other high-signal tables.
alter publication supabase_realtime add table public.notifications;
alter publication supabase_realtime add table public.tasks;
alter publication supabase_realtime add table public.xp_logs;
