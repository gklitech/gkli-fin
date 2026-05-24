type Environment = { label: string; title: string; message: string; emoji: string }

export function GXEnvironmentPanel({ environment }: { environment: Environment }) {
  return (
    <div className="rounded-3xl border border-zinc-800 bg-zinc-950 p-6 text-white">
      <div className="text-4xl">{environment.emoji}</div>
      <p className="mt-4 text-sm font-semibold uppercase tracking-wide text-emerald-400">{environment.label}</p>
      <h3 className="mt-2 text-2xl font-black">{environment.title}</h3>
      <p className="mt-2 text-zinc-400">{environment.message}</p>
    </div>
  )
}
