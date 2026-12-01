import { supabase } from "@/lib/supabase"
import { ModelCard } from "@/components/model-card"
import { SearchBar } from "@/components/search-bar"
import { LayoutGrid, Database } from "lucide-react"
import Link from "next/link"

export const dynamic = "force-dynamic"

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

export default async function ModelsPage({
  searchParams,
}: {
  searchParams?: Promise<{ category?: string }> | { category?: string }
}) {
  const params = await Promise.resolve(searchParams ?? {})
  const requested = params.category ?? ""

  let models: Model[] = []

  try {
    const { data: modelsData } = await supabase
      .from("ai_models")
      .select("*")
      .eq("is_verified", true)
      .order("created_at", { ascending: false })

    models = modelsData || []
  } catch (e) {
    console.error("Failed to fetch models:", e)
  }

  const counts: Record<string, number> = { "": models.length }
  for (const m of models) {
    const key = m.category || "general"
    counts[key] = (counts[key] ?? 0) + 1
  }

  const categories = Object.keys(counts)
    .filter((key) => key !== "")
    .sort((a, b) => counts[b] - counts[a])

  const active = categories.includes(requested) ? requested : ""
  const visible = active ? models.filter((m) => m.category === active) : models

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-zinc-300">
            <LayoutGrid className="h-3.5 w-3.5 text-indigo-300" />
            {visible.length} models
          </div>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Free <span className="text-gradient">AI models</span>
          </h1>
          <p className="mt-2 max-w-xl text-sm text-zinc-400">
            Open-source models and free API models you can download or use — all
            linking to their official source.
          </p>
        </div>
        <div className="w-full sm:max-w-sm">
          <SearchBar placeholder="Search models…" />
        </div>
      </div>

      {/* Category filter */}
      <div className="mt-8 flex flex-wrap gap-2">
        <Link
          href="/models"
          className={
            active === ""
              ? "rounded-full border border-indigo-400/30 bg-indigo-400/10 px-4 py-1.5 text-sm font-medium text-indigo-200 transition-colors hover:bg-indigo-400/20"
              : "rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm font-medium text-zinc-300 transition-colors hover:border-white/20 hover:bg-white/10"
          }
        >
          All
          <span className="ml-1.5 text-xs text-zinc-500">{models.length}</span>
        </Link>
        {categories.map((cat) => (
          <Link
            key={cat}
            href={`/models?category=${encodeURIComponent(cat)}`}
            className={
              active === cat
                ? "rounded-full border border-indigo-400/30 bg-indigo-400/10 px-4 py-1.5 text-sm font-medium capitalize text-indigo-200 transition-colors hover:bg-indigo-400/20"
                : "rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm font-medium capitalize text-zinc-300 transition-colors hover:border-white/20 hover:bg-white/10"
            }
          >
            {cat}
            <span className="ml-1.5 text-xs text-zinc-500">{counts[cat]}</span>
          </Link>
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
          <h2 className="mt-5 text-xl font-bold">No models found</h2>
          <p className="mt-2 max-w-md text-sm text-zinc-400">
            Check back later — our crawler discovers new models daily.
          </p>
        </div>
      )}
    </div>
  )
}
