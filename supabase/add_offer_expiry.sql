-- Run once in the Supabase SQL editor.
-- Lets discovery retire offers that disappear from the source instead of
-- deleting them (they show a red "Offer expired" ribbon and can auto-revive).

alter table public.free_tokens
  add column if not exists miss_count integer not null default 0;

alter table public.free_tokens
  add column if not exists last_seen_at timestamptz;

update public.free_tokens
set last_seen_at = now()
where last_seen_at is null and is_active = true;

create index if not exists free_tokens_active_idx
  on public.free_tokens (is_active);
