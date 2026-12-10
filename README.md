# Free AI Directory

A free-of-cost web app that lists open-source AI models and providers offering free API tokens. Auto-discovered daily by a web crawler.

## 🆓 Zero-Cost Stack

| Layer | Tool |
|-------|------|
| Frontend | Next.js 14 + Tailwind CSS |
| Database | Supabase (free tier: 500 MB Postgres) |
| Hosting | Vercel (Hobby, free) |
| Crawler | Python + GitHub Actions (free 2,000 min/month) |

## 🚀 Quick Start

### 1. Install dependencies
```bash
cd free-ai-directory
npm install
```

### 2. Set up Supabase
1. Create a free project at [supabase.com](https://supabase.com)
2. Copy `.env.example` to `.env.local` and fill in your Supabase URL and anon key
3. Run the SQL schema below in the Supabase SQL Editor

### 3. Database schema
Run this in your Supabase SQL Editor:

```sql
-- Enable extensions
create extension if not exists pgcrypto;

-- AI Models table
create table ai_models (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  provider text not null,
  category text not null default 'general',
  type text not null default 'open_source' check (type in ('open_source', 'free_api', 'freemium')),
  description text,
  license text,
  tags text[] default '{}',
  download_url text not null,
  is_verified boolean default false,
  discovered_from text,
  created_at timestamptz default now()
);

-- Free Tokens table
create table free_tokens (
  id uuid primary key default gen_random_uuid(),
  provider_name text not null,
  offer_amount text not null,
  validity_period text,
  requirements text,
  claim_url text not null,
  expires_at timestamptz,
  is_active boolean default true,
  discovered_from text,
  created_at timestamptz default now()
);

-- Crawl log
create table crawl_logs (
  id uuid primary key default gen_random_uuid(),
  source_url text,
  status text,
  models_found int default 0,
  tokens_found int default 0,
  crawled_at timestamptz default now()
);

-- Enable Realtime (optional)
alter publication supabase_realtime add table ai_models;
alter publication supabase_realtime add table free_tokens;
```

### 4. Row Level Security (RLS)
```sql
-- Public read access for everyone
alter table ai_models enable row level security;
alter table free_tokens enable row level security;
alter table crawl_logs enable row level security;

create policy "Public read access" on ai_models for select using ( true );
create policy "Public read access" on free_tokens for select using ( true );
create policy "Public read access" on crawl_logs for select using ( true );

-- Only service role / backend can insert (handled by crawler via service key)
```

### 5. Run locally
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000)

### 6. Deploy to Vercel
1. Push this folder to a GitHub repository
2. Import the repo in [Vercel](https://vercel.com)
3. Add the same environment variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`)
4. Deploy — it's free on Vercel Hobby

## 📂 Project Structure

```
app/              # Next.js App Router pages
components/       # Reusable UI components (cards, search, nav)
lib/              # Supabase client + utils
crawler/          # Python crawler + offer discovery
supabase/         # SQL migrations (categories, suggestions)
```

## 🤖 Crawler & Discovery

- `crawler/crawl.py` — pulls top Hugging Face models and refreshes the curated
  provider offers. Runs every 6 hours and on every push to `main`.
- `crawler/discover.py` — finds **new** token offers automatically by parsing
  maintained public directories of free LLM APIs (provider pricing pages are
  mostly JavaScript-rendered, so they are not scraped directly). New rows are
  inserted with `discovered_from` set to the source; hand-curated rows are never
  overwritten. Offers that disappear from the source for two consecutive runs are
  marked expired (red ribbon, "Expired" tab) and auto-revive if they come back.

Preview discovery without writing anything:

```bash
python crawler/discover.py --dry-run
```

## ⚖️ Notes

- We never host model files — all download links point to official sources (Hugging Face, GitHub, provider sites).
- Crawl results land as `is_verified = false` and should be reviewed before going public.
- Respect `robots.txt` and rate-limit crawls.
