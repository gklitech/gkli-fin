import type { GXExperienceRuntime } from "@/features/gx/shared/gx-experience-types"

export function GXLevelPanel({ runtime }: { runtime: GXExperienceRuntime }) {
  const progress = Math.min(100, runtime.total_xp % 100)
  return (
    <div className="rounded-3xl border border-zinc-800 bg-zinc-950 p-6 text-white">
      <p className="text-sm font-semibold uppercase tracking-wide text-emerald-400">Evolução</p>
      <h2 className="mt-2 text-3xl font-black">Nível {runtime.current_level}</h2>
      <p className="mt-2 text-zinc-400">A evolução aqui nasce da consistência, não do valor financeiro.</p>
      <div className="mt-6"><div className="mb-2 flex justify-between text-sm text-zinc-400"><span>Próximo nível</span><span>{progress}%</span></div><div className="h-4 overflow-hidden rounded-full bg-zinc-800"><div className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400" style={{ width: `${progress}%` }} /></div></div>
    </div>
  )
}
