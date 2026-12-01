"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Sparkles, LayoutGrid, Coins, Home, PlusCircle } from "lucide-react"
import { cn } from "@/lib/utils"

export function Nav() {
  const pathname = usePathname()

  const links = [
    { name: "Home", href: "/", icon: Home },
    { name: "Models", href: "/models", icon: LayoutGrid },
    { name: "Tokens", href: "/tokens", icon: Coins },
  ]

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mt-3 flex h-16 items-center justify-between rounded-2xl border border-white/10 bg-black/40 px-4 shadow-lg shadow-black/20 backdrop-blur-xl sm:px-5">
          <Link
            href="/"
            aria-label="OpenModelHub home"
            className="group flex items-center gap-3"
          >
            <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 shadow-lg shadow-indigo-500/30 transition-transform group-hover:scale-105">
              <Sparkles className="h-5 w-5 text-white" />
            </span>
            <span className="text-lg font-bold tracking-tight">
              Open<span className="text-gradient">Model</span>Hub
            </span>
          </Link>

          <nav className="flex items-center gap-1">
            {links.map((link) => {
              const Icon = link.icon
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href)
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  prefetch
                  className={cn(
                    "flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition-all",
                    isActive
                      ? "bg-white/10 text-white shadow-inner"
                      : "text-zinc-400 hover:bg-white/5 hover:text-white"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span className="hidden sm:inline">{link.name}</span>
                </Link>
              )
            })}
            <Link
              href="/submit"
              prefetch
              className="ml-1 hidden items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-fuchsia-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all hover:brightness-110 sm:flex"
            >
              <PlusCircle className="h-4 w-4" />
              Submit
            </Link>
          </nav>
        </div>
      </div>
    </header>
  )
}
