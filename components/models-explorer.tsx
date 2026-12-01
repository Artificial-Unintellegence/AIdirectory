"use client"

import { useEffect, useMemo, useState } from "react"
import { Database, SearchX } from "lucide-react"
import { ModelCard } from "./model-card"
import { SearchBar } from "./search-bar"
import { cn } from "@/lib/utils"

export type Model = {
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

const PAGE_SIZE = 24

export function ModelsExplorer({ models }: { models: Model[] }) {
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

  const counts = useMemo(() => {
    const result: Record<string, number> = { "": models.length }
    for (const m of models) {
      const key = m.category || "general"
      result[key] = (result[key] ?? 0) + 1
    }
    return result
  }, [models])

  const categories = useMemo(
    () =>
      Object.keys(counts)
        .filter((key) => key !== "")
        .sort((a, b) => counts[b] - counts[a]),
    [counts]
  )

  const selected = categories.includes(active) ? active : ""
  const needle = query.trim().toLowerCase()

  const filtered = useMemo(() => {
    return models.filter((m) => {
      if (selected && m.category !== selected) return false
      if (!needle) return true
      const haystack = [
        m.name,
        m.provider,
        m.category,
        m.description,
        m.license,
        ...(m.tags ?? []),
      ]
        .join(" ")
        .toLowerCase()
      return haystack.includes(needle)
    })
  }, [models, selected, needle])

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
            placeholder="Search models, providers, licenses…"
            className="sm:max-w-md"
          />
          <p className="text-xs text-zinc-500">
            Showing {visible.length} of {filtered.length} models
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => select("")}
            className={cn(
              "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
              selected === ""
                ? "border-indigo-400/30 bg-indigo-400/10 text-indigo-200"
                : "border-white/10 bg-white/5 text-zinc-300 hover:border-white/20 hover:bg-white/10"
            )}
          >
            All
            <span className="ml-1.5 text-xs text-zinc-500">{models.length}</span>
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => select(cat)}
              className={cn(
                "rounded-full border px-4 py-1.5 text-sm font-medium capitalize transition-colors",
                selected === cat
                  ? "border-indigo-400/30 bg-indigo-400/10 text-indigo-200"
                  : "border-white/10 bg-white/5 text-zinc-300 hover:border-white/20 hover:bg-white/10"
              )}
            >
              {cat}
              <span className="ml-1.5 text-xs text-zinc-500">{counts[cat]}</span>
            </button>
          ))}
        </div>
      </div>

      {visible.length > 0 ? (
        <>
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((model) => (
              <ModelCard key={model.id} {...model} />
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
            {needle ? `No models match “${query}”` : "No models in this category"}
          </h2>
          <p className="mt-2 max-w-md text-sm text-zinc-400">
            {needle
              ? "Try a shorter term, a provider name, or clear the search."
              : "Try another category — the crawler keeps discovering new models."}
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
