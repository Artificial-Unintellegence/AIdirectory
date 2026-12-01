"use client"

import { useEffect, useMemo, useState } from "react"
import { Database } from "lucide-react"
import { TokenCard } from "./token-card"
import { cn } from "@/lib/utils"

export type Token = {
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

const CATEGORY_FILTERS = [
  { key: "", label: "All" },
  { key: "api_tokens", label: "API tokens" },
  { key: "gpu_compute", label: "GPU compute" },
  { key: "free_models", label: "Free models" },
]

function isExpired(token: Token) {
  if (token.is_active === false) return true
  return token.expires_at ? new Date(token.expires_at) < new Date() : false
}

export function TokensExplorer({ tokens }: { tokens: Token[] }) {
  const [active, setActive] = useState("")

  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("category")
    if (fromUrl) setActive(fromUrl)
  }, [])

  const { live, expired } = useMemo(() => {
    const liveTokens: Token[] = []
    const expiredTokens: Token[] = []
    for (const token of tokens) {
      if (isExpired(token)) expiredTokens.push(token)
      else liveTokens.push(token)
    }
    return { live: liveTokens, expired: expiredTokens }
  }, [tokens])

  const counts = useMemo(() => {
    const result: Record<string, number> = {
      "": live.length,
      expired: expired.length,
    }
    for (const token of live) {
      const key = token.category || "api_tokens"
      result[key] = (result[key] ?? 0) + 1
    }
    return result
  }, [live, expired])

  const filters = [
    ...CATEGORY_FILTERS,
    { key: "expired", label: "Expired" },
  ]

  const selected = filters.some((f) => f.key === active) ? active : ""
  const visible =
    selected === "expired"
      ? expired
      : selected
        ? live.filter((t) => (t.category || "api_tokens") === selected)
        : live

  function select(key: string) {
    setActive(key)
    const url = key
      ? `${window.location.pathname}?category=${encodeURIComponent(key)}`
      : window.location.pathname
    window.history.replaceState(null, "", url)
  }

  return (
    <>
      <div className="mt-8 flex flex-wrap gap-2">
        {filters.map((filter) => {
          const isExpiredTab = filter.key === "expired"
          const isSelected = selected === filter.key
          return (
            <button
              key={filter.key || "all"}
              type="button"
              onClick={() => select(filter.key)}
              className={cn(
                "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
                isSelected
                  ? isExpiredTab
                    ? "border-rose-400/30 bg-rose-400/10 text-rose-200"
                    : "border-emerald-400/30 bg-emerald-400/10 text-emerald-200"
                  : "border-white/10 bg-white/5 text-zinc-300 hover:border-white/20 hover:bg-white/10"
              )}
            >
              {filter.label}
              <span className="ml-1.5 text-xs text-zinc-500">
                {counts[filter.key] ?? 0}
              </span>
            </button>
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
          <h2 className="mt-5 text-xl font-bold">
            {selected === "expired" ? "No expired offers" : "No offers in this category"}
          </h2>
          <p className="mt-2 max-w-md text-sm text-zinc-400">
            {selected === "expired"
              ? "Every listed offer is currently active."
              : "Try another category, or check back soon — the crawler refreshes offers automatically."}
          </p>
        </div>
      )}
    </>
  )
}
