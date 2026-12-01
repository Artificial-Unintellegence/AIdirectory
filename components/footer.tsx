import Link from "next/link"
import { Sparkles } from "lucide-react"

export function Footer() {
  return (
    <footer className="mt-24 border-t border-white/10 bg-black/20">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500">
              <Sparkles className="h-5 w-5 text-white" />
            </span>
            <div>
              <p className="text-sm font-semibold">
                Free<span className="text-gradient">AI</span>Directory
              </p>
              <p className="text-xs text-zinc-500">
                Open-source models &amp; free tokens, discovered daily.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-6 text-sm text-zinc-400">
            <Link href="/models" className="transition-colors hover:text-white">
              Models
            </Link>
            <Link href="/tokens" className="transition-colors hover:text-white">
              Tokens
            </Link>
            <span className="text-zinc-600">·</span>
            <span className="text-xs text-zinc-500">
              We link to official sources only
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}
