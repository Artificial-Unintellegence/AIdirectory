import { SubmitForm } from "@/components/submit-form"
import { PlusCircle } from "lucide-react"

export const metadata = {
  title: "Submit a resource — OpenModelHub",
  description:
    "Suggest a free AI model, API token offer, or GPU compute credit for OpenModelHub.",
}

export default function SubmitPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-zinc-300">
        <PlusCircle className="h-3.5 w-3.5 text-indigo-300" />
        Community submissions
      </div>
      <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
        Submit a<span className="text-gradient"> free resource</span>
      </h1>
      <p className="mt-3 max-w-xl text-sm text-zinc-400">
        Found a free model, a provider handing out free tokens, or free GPU
        credits? Send it in. Every listing must link to the official source —
        we review before publishing.
      </p>

      <div className="mt-8">
        <SubmitForm />
      </div>
    </div>
  )
}
