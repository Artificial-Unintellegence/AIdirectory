"use client"

import Link from "next/link"
import { ArrowUpRight, Github, ShieldCheck, Code2, Boxes, Wand2 } from "lucide-react"
import { cn } from "@/lib/utils"

interface ModelCardProps {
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

const typeStyles: Record<string, { badge: string; label: string }> = {
  open_source: {
    badge: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
    label: "Open Source",
  },
  free_api: {
    badge: "border-sky-400/30 bg-sky-400/10 text-sky-300",
    label: "Free API",
  },
  freemium: {
    badge: "border-violet-400/30 bg-violet-400/10 text-violet-300",
    label: "Freemium",
  },
}

const categoryIcon: Record<string, React.ReactNode> = {
  text: <Wand2 className="h-4 w-4" />,
  code: <Code2 className="h-4 w-4" />,
  image: <Wand2 className="h-4 w-4" />,
  audio: <Wand2 className="h-4 w-4" />,
  general: <Boxes className="h-4 w-4" />,
}

export function ModelCard({
  name,
  provider,
  category,
  type,
  description,
  license,
  tags,
  download_url,
  is_verified = false,
}: ModelCardProps) {
  const style = typeStyles[type] ?? typeStyles.open_source
  const initial = provider?.charAt(0)?.toUpperCase() ?? "A"

  return (
    <Link
      href={download_url}
      target="_blank"
      rel="noopener noreferrer"
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-white/20 hover:bg-white/[0.06] hover:shadow-2xl hover:shadow-indigo-500/10"
    >
      {/* hover glow */}
      <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-indigo-500/20 opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100" />

      <div className="relative flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/80 via-violet-500/80 to-fuchsia-500/80 text-base font-bold text-white shadow-lg shadow-indigo-500/20">
            {initial}
          </span>
          <div className="min-w-0">
            <h3 className="truncate text-base font-semibold text-white">
              {name}
            </h3>
            <p className="flex items-center gap-1.5 text-xs text-zinc-400">
              <Github className="h-3 w-3" />
              {provider}
            </p>
          </div>
        </div>
        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold",
            style.badge
          )}
        >
          {is_verified && <ShieldCheck className="h-3 w-3 shrink-0" />}
          {style.label}
        </span>
      </div>

      {description && (
        <p className="relative mt-4 line-clamp-2 text-sm leading-relaxed text-zinc-400">
          {description}
        </p>
      )}

      <div className="relative mt-4 flex flex-wrap items-center gap-1.5">
        <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-zinc-300">
          <span className="text-zinc-500">
            {categoryIcon[category] ?? categoryIcon.general}
          </span>
          {category}
        </span>
        {license && (
          <span className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-zinc-300">
            {license}
          </span>
        )}
        {(tags ?? []).slice(0, 2).map((tag) => (
          <span
            key={tag}
            className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-zinc-400"
          >
            #{tag}
          </span>
        ))}
      </div>

      <div className="relative mt-5 flex items-center justify-between border-t border-white/5 pt-4">
        <span className="text-[11px] font-medium text-zinc-500">
          Official source
        </span>
        <span className="inline-flex items-center gap-1 text-sm font-semibold text-white transition-colors group-hover:text-indigo-300">
          Get Model
          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
    </Link>
  )
}
