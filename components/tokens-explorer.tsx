"use client"

import { useEffect, useMemo, useState } from "react"
import { Database, SearchX } from "lucide-react"
import { TokenCard } from "./token-card"
import { SearchBar } from "./search-bar"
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

const PAGE_SIZE = 18

function isExpired(token: Token) {
  if (token.is_active === false) return true
  return token.expires_at ? new Date(token.expires_at) < new Date() : false
}

export function TokensExplorer({ tokens }: { tokens: Token[] }) {
  const [active, setActive] = useState("")
  const [query, setQuery] = useState("")
  const [limit, setLimit] = useState(PAGE_SIZE)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const category = params.get("category")
    const search = params.get("q")
    if (category) setActive(category)
    if (search) setQuery(search)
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

  const filters = [...CATEGORY_FILTERS, { key: "expired", label: "Expired" }]
  const selected = filters.some((f) => f.key === active) ? active : ""
  const needle = query.trim().toLowerCase()

  const filtered = useMemo(() => {
    const pool =
      selected === "expired"
        ? expired
        : selected
          ? live.filter((t) => (t.category || "api_tokens") === selected)
          : live

    if (!needle) return pool

    return pool.filter((t) =>
      [
        t.provider_name,
        t.offer_amount,
        t.requirements,
        t.validity_period,
        t.category,
      ]
        .join(" ")
        .toLowerCase()
        .includes(needle)
    )
  }, [live, expired, selected, needle])

  const visible = filtered.slice(0, limit)

  function syncUrl(nextCategory: string, nextQuery: string) {
    const params = new URLSearchParams()
    if (nextCategory) params.set("category", nextCategory)
    if (nextQuery.trim()) params.set("q", nextQuery.trim())
    const suffix = params.toString()
    const url = suffix
      ? `${window.location.pathname}?${suffix}`
      : window.location.pathname
    window.history.replaceState(null, "", url)
  }

  function select(key: string) {
    setActive(key)
    setLimit(PAGE_SIZE)
    syncUrl(key, query)
  }

  function search(next: string) {
    setQuery(next)
    setLimit(PAGE_SIZE)
    syncUrl(selected, next)
  }

  function clearSearch() {
    search("")
  }

  return (
    <>
      <div className="mt-8 flex flex-col gap-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <SearchBar
            value={query}
            onChange={search}
            placeholder="Search providers, credits, requirements…"
            className="sm:max-w-md"
          />
          <p className="text-xs text-zinc-500">
            Showing {visible.length} of {filtered.length} offers
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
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
      </div>

      {visible.length > 0 ? (
        <>
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((token) => (
              <TokenCard key={token.id} {...token} />
            ))}
          </div>
          {visible.length < filtered.length && (
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => setLimit((value) => value + PAGE_SIZE)}
                className="rounded-xl border border-white/10 bg-white/5 px-5 py-2.5 text-sm font-medium text-zinc-200 transition-colors hover:bg-white/10"
              >
                Load more ({filtered.length - visible.length} left)
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="mt-10 flex flex-col items-center rounded-3xl border border-dashed border-white/10 bg-white/[0.02] py-20 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/5">
            {needle ? (
              <SearchX className="h-6 w-6 text-zinc-400" />
            ) : (
              <Database className="h-6 w-6 text-zinc-400" />
            )}
          </span>
          <h2 className="mt-5 text-xl font-bold">
            {needle
              ? `No offers match “${query}”`
              : selected === "expired"
                ? "No expired offers"
                : "No offers in this category"}
          </h2>
          <p className="mt-2 max-w-md text-sm text-zinc-400">
            {needle
              ? "Try a shorter term, a provider name, or clear the search."
              : selected === "expired"
                ? "Every listed offer is currently active."
                : "Try another category, or check back soon — the crawler refreshes offers automatically."}
          </p>
          {needle && (
            <button
              type="button"
              onClick={clearSearch}
              className="mt-5 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-zinc-200 transition-colors hover:bg-white/10"
            >
              Clear search
            </button>
          )}
        </div>
      )}
    </>
  )
}
