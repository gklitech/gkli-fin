import type { GXExperienceRuntime } from "@/features/gx/shared/gx-experience-types"

export function GXStreakPanel({ runtime }: { runtime: GXExperienceRuntime }) {
  return (
    <div className="rounded-3xl border border-zinc-800 bg-zinc-950 p-6 text-white">
      <p className="text-sm font-semibold uppercase tracking-wide text-orange-400">Hábito</p>
      <h3 className="mt-2 text-3xl font-black">{runtime.current_streak} dias</h3>
      <p className="mt-2 text-zinc-400">Sequência atual de presença financeira.</p>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4"><div className="text-xs uppercase text-zinc-500">Melhor</div><div className="mt-1 text-2xl font-black">{runtime.best_streak}</div></div>
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4"><div className="text-xs uppercase text-zinc-500">Proteção</div><div className="mt-1 text-lg font-bold">{runtime.streak_protection_available ? "Ativa" : "Não ativa"}</div></div>
      </div>
    </div>
  )
}
