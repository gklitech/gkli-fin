type Companion = { name: string; title: string; message: string; emoji: string; state: string }

export function GXCompanionPanel({ companion }: { companion: Companion }) {
  return (
    <div className="rounded-3xl border border-zinc-800 bg-zinc-950 p-6 text-white">
      <div className="text-5xl">{companion.emoji}</div>
      <p className="mt-4 text-sm font-semibold uppercase tracking-wide text-cyan-400">{companion.name}</p>
      <h3 className="mt-2 text-2xl font-black">{companion.title}</h3>
      <p className="mt-2 text-zinc-400">{companion.message}</p>
      <div className="mt-5 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-3 text-sm text-zinc-300">Estado: <span className="font-bold text-white">{companion.state}</span></div>
    </div>
  )
}
