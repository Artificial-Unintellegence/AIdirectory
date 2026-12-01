"use client"

import { Search } from "lucide-react"
import { cn } from "@/lib/utils"

interface SearchBarProps {
  placeholder?: string
  className?: string
  /** Controlled value (used on list pages). */
  value?: string
  onChange?: (value: string) => void
  /** When set, renders a GET form that navigates to this path. */
  action?: string
  name?: string
}

const inputClass =
  "relative h-12 w-full rounded-2xl border border-white/10 bg-white/[0.04] pl-12 pr-4 text-sm text-white placeholder:text-zinc-500 backdrop-blur-xl transition-all focus:border-indigo-400/40 focus:bg-white/[0.06] focus:outline-none focus:ring-2 focus:ring-indigo-500/20"

export function SearchBar({
  placeholder = "Search models, tokens…",
  className,
  value,
  onChange,
  action,
  name = "q",
}: SearchBarProps) {
  const icon = (
    <Search className="pointer-events-none absolute left-4 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-zinc-500" />
  )

  if (action) {
    return (
      <form
        action={action}
        method="get"
        className={cn("relative w-full", className)}
      >
        {icon}
        <input
          type="search"
          name={name}
          placeholder={placeholder}
          className={inputClass}
        />
      </form>
    )
  }

  return (
    <div className={cn("relative w-full", className)}>
      {icon}
      <input
        type="search"
        value={value ?? ""}
        onChange={(event) => onChange?.(event.target.value)}
        placeholder={placeholder}
        className={inputClass}
      />
    </div>
  )
}
