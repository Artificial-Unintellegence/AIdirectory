"use client"

import { useState } from "react"
import { supabase } from "@/lib/supabase"
import { CheckCircle2, Loader2, Send } from "lucide-react"

const KINDS = [
  { value: "model", label: "Open-source model" },
  { value: "api_tokens", label: "Free API tokens" },
  { value: "gpu_compute", label: "GPU compute credits" },
  { value: "free_models", label: "Free hosted models" },
]

export function SubmitForm() {
  const [kind, setKind] = useState("model")
  const [name, setName] = useState("")
  const [url, setUrl] = useState("")
  const [note, setNote] = useState("")
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">(
    "idle"
  )
  const [error, setError] = useState("")

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return

    setStatus("sending")
    setError("")

    const { error: insertError } = await supabase.from("suggestions").insert({
      kind,
      name: name.trim(),
      url: url.trim() || null,
      note: note.trim() || null,
    })

    if (insertError) {
      setStatus("error")
      setError(insertError.message)
      return
    }

    setStatus("done")
    setName("")
    setUrl("")
    setNote("")
  }

  if (status === "done") {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.06] px-6 py-12 text-center">
        <CheckCircle2 className="h-10 w-10 text-emerald-300" />
        <h2 className="mt-4 text-xl font-bold">Thanks — submission received</h2>
        <p className="mt-2 max-w-sm text-sm text-zinc-400">
          We review suggestions before they go live. If it checks out, the
          crawler will pick it up and it will appear in the directory.
        </p>
        <button
          onClick={() => setStatus("idle")}
          className="mt-6 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-zinc-200 transition-colors hover:bg-white/10"
        >
          Submit another
        </button>
      </div>
    )
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block sm:col-span-2">
          <span className="text-xs font-medium uppercase tracking-wide text-zinc-400">
            What are you submitting?
          </span>
          <select
            value={kind}
            onChange={(e) => setKind(e.target.value)}
            className="mt-2 h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 text-sm text-white outline-none transition-all focus:border-indigo-400/40 focus:ring-2 focus:ring-indigo-500/20"
          >
            {KINDS.map((k) => (
              <option key={k.value} value={k.value} className="bg-zinc-900">
                {k.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="text-xs font-medium uppercase tracking-wide text-zinc-400">
            Name
          </span>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Llama 3.3 70B"
            className="mt-2 h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 text-sm text-white placeholder:text-zinc-500 outline-none transition-all focus:border-indigo-400/40 focus:ring-2 focus:ring-indigo-500/20"
          />
        </label>

        <label className="block">
          <span className="text-xs font-medium uppercase tracking-wide text-zinc-400">
            Official link
          </span>
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://…"
            className="mt-2 h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 text-sm text-white placeholder:text-zinc-500 outline-none transition-all focus:border-indigo-400/40 focus:ring-2 focus:ring-indigo-500/20"
          />
        </label>

        <label className="block sm:col-span-2">
          <span className="text-xs font-medium uppercase tracking-wide text-zinc-400">
            Notes <span className="normal-case text-zinc-600">(optional)</span>
          </span>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            placeholder="What makes it free? Any limits or expiry?"
            className="mt-2 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none transition-all focus:border-indigo-400/40 focus:ring-2 focus:ring-indigo-500/20"
          />
        </label>
      </div>

      {status === "error" && (
        <p className="mt-4 rounded-xl border border-rose-400/20 bg-rose-400/10 px-3 py-2 text-sm text-rose-200">
          Could not send: {error}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "sending" || !name.trim()}
        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-fuchsia-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {status === "sending" ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Send className="h-4 w-4" />
        )}
        {status === "sending" ? "Sending…" : "Send suggestion"}
      </button>
    </form>
  )
}
