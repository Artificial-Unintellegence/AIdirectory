import { supabase } from "@/lib/supabase"
import { SearchBar } from "@/components/search-bar"
import { ModelCard } from "@/components/model-card"
import { TokenCard } from "@/components/token-card"
import { ArrowRight, Sparkles, Database, Coins, Boxes } from "lucide-react"

// Cached and revalidated every two minutes: instant loads, fresh counts.
export const revalidate = 120

type Model = {
  id: string
  name: string
  provider: string
  category: string
  type: string
  description?: string
  license?: string
  tags?: string[]
  download_url: string
  is_verified?: boolean
}

type Token = {
  id: string
  provider_name: string
  offer_amount: string
  validity_period?: string
  requirements?: string
  claim_url: string
  expires_at?: string
  is_active?: boolean
  category?: string
}

export default async function Home() {
  let models: Model[] = []
  let tokens: Token[] = []
  let modelCount = 0
  let tokenCount = 0

  try {
    const [modelsResult, tokensResult, modelCountResult, tokenCountResult] =
      await Promise.all([
        supabase
          .from("ai_models")
          .select("*")
          .eq("is_verified", true)
          .order("created_at", { ascending: false })
          .limit(6),
        supabase
          .from("free_tokens")
          .select("*")
          .eq("is_active", true)
          .order("created_at", { ascending: false })
          .limit(4),
        supabase
          .from("ai_models")
          .select("*", { count: "exact", head: true })
          .eq("is_verified", true),
        supabase
          .from("free_tokens")
          .select("*", { count: "exact", head: true })
          .eq("is_active", true),
      ])
    models = modelsResult.data || []
    tokens = tokensResult.data || []
    modelCount = modelCountResult.count ?? models.length
    tokenCount = tokenCountResult.count ?? tokens.length
  } catch (e) {
    console.error("Failed to fetch initial data:", e)
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.02] px-4 py-14 sm:px-10 sm:py-20">
        {/* glow orbs */}
        <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 animate-float rounded-full bg-indigo-500/25 blur-[100px]" />
        <div className="pointer-events-none absolute -right-16 top-10 h-72 w-72 animate-float-slow rounded-full bg-fuchsia-500/20 blur-[100px]" />
        <div className="pointer-events-none absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-sky-500/15 blur-[100px]" />

        <div className="relative z-10 flex flex-col items-center text-center">
          <span className="animate-fade-in-up inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-zinc-300">
            <Sparkles className="h-3.5 w-3.5 text-indigo-300" />
            Updated daily by our web crawler
          </span>

          <h1 className="animate-fade-in-up mt-6 max-w-3xl text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-6xl">
            Discover <span className="text-gradient">free AI models</span> &amp;
            <br className="hidden sm:block" /> free API tokens
          </h1>

          <p className="animate-fade-in-up mt-5 max-w-xl text-base text-zinc-400 sm:text-lg">
            A curated collection of open-source models you can download and
            providers giving away free API credits — all in one place.
          </p>

          <div className="animate-fade-in-up mt-8 w-full max-w-2xl">
            <SearchBar
              action="/models"
              placeholder="Search models, providers, or tokens…"
            />
          </div>

          {/* Stats */}
          <div className="animate-fade-in-up mt-12 grid w-full max-w-3xl grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 text-left backdrop-blur-xl">
              <div className="flex items-center gap-2 text-indigo-300">
                <Boxes className="h-4 w-4" />
                <span className="text-xs font-medium uppercase tracking-wide">
                  Models available
                </span>
              </div>
              <p className="mt-2 text-3xl font-extrabold">{modelCount}</p>
              <p className="text-xs text-zinc-500">Free &amp; open-source</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 text-left backdrop-blur-xl">
              <div className="flex items-center gap-2 text-emerald-300">
                <Coins className="h-4 w-4" />
                <span className="text-xs font-medium uppercase tracking-wide">
                  Token providers
                </span>
              </div>
              <p className="mt-2 text-3xl font-extrabold">{tokenCount}</p>
              <p className="text-xs text-zinc-500">Offering free credits</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 text-left backdrop-blur-xl">
              <div className="flex items-center gap-2 text-sky-300">
                <Database className="h-4 w-4" />
                <span className="text-xs font-medium uppercase tracking-wide">
                  Sources
                </span>
              </div>
              <p className="mt-2 text-3xl font-extrabold">Daily</p>
              <p className="text-xs text-zinc-500">HF, GitHub &amp; more</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Models */}
      {models.length > 0 && (
        <section className="mt-16">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">
                Featured models
              </h2>
              <p className="mt-1 text-sm text-zinc-400">
                Open-source and free API models worth a look.
              </p>
            </div>
            <a
              href="/models"
              className="group hidden items-center gap-1 text-sm font-medium text-indigo-300 transition-colors hover:text-indigo-200 sm:flex"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </a>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {models.map((model) => (
              <ModelCard key={model.id} {...model} />
            ))}
          </div>
        </section>
      )}

      {/* Featured Tokens */}
      {tokens.length > 0 && (
        <section className="mt-16">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">
                Active free token offers
              </h2>
              <p className="mt-1 text-sm text-zinc-400">
                Providers currently handing out free API credits.
              </p>
            </div>
            <a
              href="/tokens"
              className="group hidden items-center gap-1 text-sm font-medium text-emerald-300 transition-colors hover:text-emerald-200 sm:flex"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </a>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {tokens.map((token) => (
              <TokenCard key={token.id} {...token} />
            ))}
          </div>
        </section>
      )}

      {/* Empty state */}
      {models.length === 0 && tokens.length === 0 && (
        <section className="mt-20 flex flex-col items-center rounded-3xl border border-dashed border-white/10 bg-white/[0.02] py-20 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/5">
            <Database className="h-6 w-6 text-zinc-400" />
          </span>
          <h2 className="mt-5 text-2xl font-bold">No data yet</h2>
          <p className="mt-2 max-w-md text-sm text-zinc-400">
            The crawler hasn&apos;t found any verified models or tokens yet.
            Check back soon — new items appear automatically.
          </p>
        </section>
      )}
    </div>
  )
}
