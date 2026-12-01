"use client"

import { Search } from "lucide-react"
import { cn } from "@/lib/utils"

interface SearchBarProps {
  placeholder?: string
  className?: string
}

export function SearchBar({
  placeholder = "Search models, tokens…",
  className,
}: SearchBarProps) {
  return (
    <div className={cn("relative w-full", className)}>
      <Search className="pointer-events-none absolute left-4 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-zinc-500" />
      <input
        type="text"
        placeholder={placeholder}
        className={cn(
          "relative h-12 w-full rounded-2xl border border-white/10 bg-white/[0.04] pl-12 pr-4 text-sm text-white placeholder:text-zinc-500",
          "backdrop-blur-xl transition-all focus:border-indigo-400/40 focus:bg-white/[0.06] focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        )}
      />
    </div>
  )
}
