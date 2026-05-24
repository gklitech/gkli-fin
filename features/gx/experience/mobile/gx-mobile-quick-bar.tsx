import type { GXExperienceRuntime } from "@/features/gx/shared/gx-experience-types"

type Companion = { emoji: string; title: string }

export function GXMobileQuickBar({ runtime, companion }: { runtime: GXExperienceRuntime; companion: Companion }) {
  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 rounded-3xl border border-zinc-800 bg-zinc-950/95 p-4 text-white shadow-2xl backdrop-blur md:hidden">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="text-3xl">{companion.emoji}</div>
          <div><div className="text-sm font-bold">{companion.title}</div><div className="text-xs text-zinc-400">Streak {runtime.current_streak} • Nível {runtime.current_level}</div></div>
        </div>
        <button className="rounded-2xl bg-emerald-500 px-4 py-2 text-sm font-black text-zinc-950">GX</button>
      </div>
    </div>
  )
}
