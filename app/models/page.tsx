import { supabase } from "@/lib/supabase"
import { ModelsExplorer, type Model } from "@/components/models-explorer"
import { SearchBar } from "@/components/search-bar"
import { LayoutGrid } from "lucide-react"

// Cached and revalidated every two minutes: instant navigation, fresh data.
export const revalidate = 120

export default async function ModelsPage() {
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

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-zinc-300">
            <LayoutGrid className="h-3.5 w-3.5 text-indigo-300" />
            {models.length} models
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

      <ModelsExplorer models={models} />
    </div>
  )
}
