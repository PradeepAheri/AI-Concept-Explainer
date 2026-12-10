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

drop policy if exists "Users delete their saved concepts" on public.saved_concepts;
create policy "Users delete their saved concepts"
  on public.saved_concepts for delete
  using (auth.uid() = user_id);
