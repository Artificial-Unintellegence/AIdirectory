"use client"

import Link from "next/link"
import { ArrowUpRight, Coins, Clock, Check } from "lucide-react"
import { cn } from "@/lib/utils"

export type TokenCategory = "api_tokens" | "gpu_compute" | "free_models"

const CATEGORY_META: Record<
  TokenCategory,
  { label: string; className: string }
> = {
  api_tokens: { label: "API tokens", className: "text-emerald-300" },
  gpu_compute: { label: "GPU compute", className: "text-sky-300" },
  free_models: { label: "Free models", className: "text-amber-300" },
}

interface TokenCardProps {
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

export function TokenCard({
  provider_name,
  offer_amount,
  validity_period,
  requirements,
  claim_url,
  expires_at,
  is_active = true,
  category,
}: TokenCardProps) {
  const isExpired = expires_at ? new Date(expires_at) < new Date() : false
  const inactive = isExpired || !is_active
  const initial = provider_name?.charAt(0)?.toUpperCase() ?? "T"
  const meta =
    CATEGORY_META[(category as TokenCategory) ?? "api_tokens"] ??
    CATEGORY_META.api_tokens

  return (
    <div
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl border bg-white/[0.03] p-5 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:bg-white/[0.06] hover:shadow-2xl",
        inactive
          ? "border-rose-400/25 hover:border-rose-400/40 hover:shadow-rose-500/10"
          : "border-white/10 hover:border-white/20 hover:shadow-emerald-500/10"
      )}
    >
      <div className="pointer-events-none absolute -left-16 -top-16 h-40 w-40 rounded-full bg-emerald-500/20 opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100" />

      {inactive && (
        <div className="relative -mx-5 -mt-5 mb-4 border-b border-rose-400/20 bg-rose-500/15 px-5 py-1.5 text-center text-[10px] font-bold uppercase tracking-[0.14em] text-rose-300">
          Offer expired
        </div>
      )}

      <div className="relative flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500/80 via-teal-500/80 to-cyan-500/80 text-base font-bold text-white shadow-lg shadow-emerald-500/20">
            {initial}
          </span>
          <div className="min-w-0">
            <h3 className="truncate text-base font-semibold text-white">
              {provider_name}
            </h3>
            <p className={cn("text-xs font-medium", meta.className)}>
              {meta.label}
            </p>
          </div>
        </div>
        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold",
            inactive
              ? "border-rose-400/30 bg-rose-400/10 text-rose-300"
              : "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
          )}
        >
          {inactive ? "Expired" : "Active"}
        </span>
      </div>

      <div className="relative mt-4">
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-extrabold tracking-tight text-gradient-emerald">
            {offer_amount}
          </span>
          {validity_period && (
            <span className="text-xs font-medium text-zinc-400">
              · {validity_period}
            </span>
          )}
        </div>
        {requirements && (
          <p className="mt-2 line-clamp-1 text-sm text-zinc-400">
            {requirements}
          </p>
        )}
      </div>

      <div className="relative mt-5 flex items-center justify-between border-t border-white/5 pt-4">
        <span className="flex items-center gap-1.5 text-[11px] text-zinc-500">
          <Clock className="h-3 w-3" />
          {expires_at
            ? `Expires ${new Date(expires_at).toLocaleDateString()}`
            : "No expiry listed"}
        </span>
        <Link
          href={claim_url}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold transition-all",
            inactive
              ? "cursor-not-allowed bg-white/5 text-zinc-500"
              : "bg-emerald-500/90 text-white shadow-lg shadow-emerald-500/25 hover:bg-emerald-400"
          )}
        >
          {inactive ? (
            <span>Unavailable</span>
          ) : (
            <>
              <Check className="h-3.5 w-3.5" />
              Claim
            </>
          )}
          {!inactive && <ArrowUpRight className="h-3.5 w-3.5" />}
        </Link>
      </div>
    </div>
  )
}
