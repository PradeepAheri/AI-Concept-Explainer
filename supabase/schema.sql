create table if not exists public.saved_concepts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  topic text not null,
  level text not null,
  lesson jsonb not null,
  created_at timestamptz not null default now()
);

create unique index if not exists saved_concepts_user_topic_idx
  on public.saved_concepts(user_id, topic);

alter table public.saved_concepts enable row level security;

drop policy if exists "Users read their saved concepts" on public.saved_concepts;
create policy "Users read their saved concepts"
  on public.saved_concepts for select
  using (auth.uid() = user_id);

drop policy if exists "Users insert their saved concepts" on public.saved_concepts;
create policy "Users insert their saved concepts"
  on public.saved_concepts for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users update their saved concepts" on public.saved_concepts;
create policy "Users update their saved concepts"
  on public.saved_concepts for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users delete their saved concepts" on public.saved_concepts;
create policy "Users delete their saved concepts"
  on public.saved_concepts for delete
  using (auth.uid() = user_id);

grant update on public.saved_concepts to authenticated;

create table if not exists public.search_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  query text not null check (char_length(btrim(query)) between 1 and 500),
  level text not null check (level in ('Beginner', 'Intermediate', 'Advanced')),
  created_at timestamptz not null default now()
);

create index if not exists search_history_user_created_idx
  on public.search_history(user_id, created_at desc);

alter table public.search_history enable row level security;

drop policy if exists "Users read their search history" on public.search_history;
create policy "Users read their search history"
  on public.search_history for select
  using (auth.uid() = user_id);

drop policy if exists "Users insert their search history" on public.search_history;
create policy "Users insert their search history"
  on public.search_history for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users delete their search history" on public.search_history;
create policy "Users delete their search history"
  on public.search_history for delete
  using (auth.uid() = user_id);

grant select, insert, delete on public.search_history to authenticated;
