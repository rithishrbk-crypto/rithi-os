-- =============================================================
-- 0011: AI Assistant
-- Provider-agnostic: no API keys or vendor-specific fields here.
-- The `model_provider` / `model_name` columns are free text so the
-- pluggable backend abstraction can point at any provider later.
-- =============================================================

create type public.ai_role as enum ('user', 'assistant', 'system');

create table public.ai_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null default 'New conversation',
  model_provider text,
  model_name text,
  pinned boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.ai_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.ai_conversations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role public.ai_role not null default 'user',
  content text not null,
  created_at timestamptz not null default now()
);

create table public.prompt_library (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  prompt_text text not null,
  category text,
  favorite boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_ai_conversations_user on public.ai_conversations(user_id);
create index idx_ai_messages_conversation on public.ai_messages(conversation_id);
create index idx_prompt_library_user on public.prompt_library(user_id);

create trigger trg_ai_conversations_updated_at before update on public.ai_conversations
  for each row execute function public.set_updated_at();
create trigger trg_prompt_library_updated_at before update on public.prompt_library
  for each row execute function public.set_updated_at();

alter table public.ai_conversations enable row level security;
alter table public.ai_messages enable row level security;
alter table public.prompt_library enable row level security;

create policy "ai_conversations_owner" on public.ai_conversations for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "ai_messages_owner" on public.ai_messages for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "prompt_library_owner" on public.prompt_library for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
