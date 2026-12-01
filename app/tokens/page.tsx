import { supabase } from "@/lib/supabase"
import { TokenCard } from "@/components/token-card"
import { SearchBar } from "@/components/search-bar"
import { Coins, Database } from "lucide-react"
import Link from "next/link"

export const dynamic = "force-dynamic"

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

const FILTERS = [
  { key: "", label: "All" },
  { key: "api_tokens", label: "API tokens" },
  { key: "gpu_compute", label: "GPU compute" },
  { key: "free_models", label: "Free models" },
]

export default async function TokensPage({
  searchParams,
}: {
  searchParams?: Promise<{ category?: string }> | { category?: string }
}) {
  const params = await Promise.resolve(searchParams ?? {})
  const requested = params.category ?? ""

  let tokens: Token[] = []

  try {
    const { data: tokensData } = await supabase
      .from("free_tokens")
      .select("*")
      .eq("is_active", true)
      .order("created_at", { ascending: false })

    tokens = tokensData || []
  } catch (e) {
    console.error("Failed to fetch tokens:", e)
  }

  const categoryOf = (t: Token) => t.category || "api_tokens"

  const counts: Record<string, number> = { "": tokens.length }
  for (const t of tokens) {
    const key = categoryOf(t)
    counts[key] = (counts[key] ?? 0) + 1
  }

  const active = FILTERS.some((f) => f.key === requested) ? requested : ""
  const visible = active ? tokens.filter((t) => categoryOf(t) === active) : tokens

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-zinc-300">
            <Coins className="h-3.5 w-3.5 text-emerald-300" />
            {visible.length} offers
          </div>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Free <span className="text-gradient-emerald">AI credits</span>
          </h1>
          <p className="mt-2 max-w-xl text-sm text-zinc-400">
            Free API tokens, GPU compute credits, and hosted models — every offer
            links to the official source.
          </p>
        </div>
        <div className="w-full sm:max-w-sm">
          <SearchBar placeholder="Search providers…" />
        </div>
      </div>

      {/* Category filter */}
      <div className="mt-8 flex flex-wrap gap-2">
        {FILTERS.map((filter) => {
          const isActive = filter.key === active
          const count = counts[filter.key] ?? 0
          return (
            <Link
              key={filter.key || "all"}
              href={filter.key ? `/tokens?category=${filter.key}` : "/tokens"}
              className={
                isActive
                  ? "rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-1.5 text-sm font-medium text-emerald-200 transition-colors hover:bg-emerald-400/20"
                  : "rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm font-medium text-zinc-300 transition-colors hover:border-white/20 hover:bg-white/10"
              }
            >
              {filter.label}
              <span className="ml-1.5 text-xs text-zinc-500">{count}</span>
            </Link>
          )
        })}
      </div>

      {visible.length > 0 ? (
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((token) => (
            <TokenCard key={token.id} {...token} />
          ))}
        </div>
      ) : (
        <div className="mt-10 flex flex-col items-center rounded-3xl border border-dashed border-white/10 bg-white/[0.02] py-20 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/5">
            <Database className="h-6 w-6 text-zinc-400" />
          </span>
          <h2 className="mt-5 text-xl font-bold">No offers in this category</h2>
          <p className="mt-2 max-w-md text-sm text-zinc-400">
            Try another category, or check back soon — the crawler refreshes
            offers automatically.
          </p>
        </div>
      )}
    </div>
  )
}
