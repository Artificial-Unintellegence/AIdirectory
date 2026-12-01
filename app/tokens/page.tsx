import { supabase } from "@/lib/supabase"
import { TokenCard } from "@/components/token-card"
import { SearchBar } from "@/components/search-bar"
import { Coins, Database } from "lucide-react"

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
}

export default async function TokensPage() {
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

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-zinc-300">
            <Coins className="h-3.5 w-3.5 text-emerald-300" />
            {tokens.length} offers
          </div>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Free <span className="text-gradient-emerald">token offers</span>
          </h1>
          <p className="mt-2 max-w-xl text-sm text-zinc-400">
            Providers currently giving free API credits or tokens to new users.
          </p>
        </div>
        <div className="w-full sm:max-w-sm">
          <SearchBar placeholder="Search providers…" />
        </div>
      </div>

      {tokens.length > 0 ? (
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {tokens.map((token) => (
            <TokenCard key={token.id} {...token} />
          ))}
        </div>
      ) : (
        <div className="mt-10 flex flex-col items-center rounded-3xl border border-dashed border-white/10 bg-white/[0.02] py-20 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/5">
            <Database className="h-6 w-6 text-zinc-400" />
          </span>
          <h2 className="mt-5 text-xl font-bold">No active offers</h2>
          <p className="mt-2 max-w-md text-sm text-zinc-400">
            No free token offers are currently listed. Check back soon!
          </p>
        </div>
      )}
    </div>
  )
}
