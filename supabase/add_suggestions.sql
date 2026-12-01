-- Run once in the Supabase SQL editor.
-- Stores "Submit a resource" suggestions from the /submit page.

create table if not exists public.suggestions (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'model',
  name text not null,
  url text,
  note text,
  created_at timestamptz not null default now()
);

alter table public.suggestions enable row level security;

-- Anyone may submit, nobody may read the queue from the browser.
drop policy if exists "anon can insert suggestions" on public.suggestions;
create policy "anon can insert suggestions"
  on public.suggestions
  for insert
  to anon
  with check (true);

grant insert on public.suggestions to anon;
grant select, insert, update, delete on public.suggestions to service_role;

create index if not exists suggestions_created_at_idx
  on public.suggestions (created_at desc);
