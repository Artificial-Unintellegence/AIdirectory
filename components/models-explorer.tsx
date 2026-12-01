"use client"

import { useEffect, useMemo, useState } from "react"
import { Database } from "lucide-react"
import { ModelCard } from "./model-card"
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

export function ModelsExplorer({ models }: { models: Model[] }) {
  const [active, setActive] = useState("")

  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("category")
    if (fromUrl) setActive(fromUrl)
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
  const visible = selected
    ? models.filter((m) => m.category === selected)
    : models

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

      {visible.length > 0 ? (
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((model) => (
            <ModelCard key={model.id} {...model} />
          ))}
        </div>
      ) : (
        <div className="mt-10 flex flex-col items-center rounded-3xl border border-dashed border-white/10 bg-white/[0.02] py-20 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/5">
            <Database className="h-6 w-6 text-zinc-400" />
          </span>
          <h2 className="mt-5 text-xl font-bold">No models in this category</h2>
          <p className="mt-2 max-w-md text-sm text-zinc-400">
            Try another category — the crawler keeps discovering new models.
          </p>
        </div>
      )}
    </>
  )
}
