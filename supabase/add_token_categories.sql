-- Run this once in the Supabase SQL editor.
-- Adds the category column used by the Free AI Directory UI.

alter table public.free_tokens
  add column if not exists category text not null default 'api_tokens';

-- Backfill categories for rows that already exist.
update public.free_tokens
set category = 'gpu_compute'
where provider_name in (
  'AMD AI Developer Program',
  'Modal',
  'Lightning AI',
  'Google Colab',
  'Kaggle'
);

update public.free_tokens
set category = 'free_models'
where provider_name in ('OpenRouter', 'Z.ai (Zhipu GLM)');

-- Keep read access for the website and write access for the crawler.
grant select on public.free_tokens to anon;
grant select, insert, update, delete on public.free_tokens to service_role;

create index if not exists free_tokens_category_idx
  on public.free_tokens (category);
