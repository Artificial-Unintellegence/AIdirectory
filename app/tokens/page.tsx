import { supabase } from "@/lib/supabase"
import { TokensExplorer, type Token } from "@/components/tokens-explorer"
import { SearchBar } from "@/components/search-bar"
import { Coins } from "lucide-react"

// Cached and revalidated every two minutes: instant navigation, fresh data.
export const revalidate = 120

export default async function TokensPage() {
  let tokens: Token[] = []

  try {
    const { data: tokensData } = await supabase
      .from("free_tokens")
      .select("*")
      .order("created_at", { ascending: false })

    tokens = tokensData || []
  } catch (e) {
    console.error("Failed to fetch tokens:", e)
  }

  const liveCount = tokens.filter((t) => {
    if (t.is_active === false) return false
    return t.expires_at ? new Date(t.expires_at) >= new Date() : true
  }).length

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-zinc-300">
            <Coins className="h-3.5 w-3.5 text-emerald-300" />
            {liveCount} live offers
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

      <TokensExplorer tokens={tokens} />
    </div>
  )
}
