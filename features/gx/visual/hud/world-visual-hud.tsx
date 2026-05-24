import type { GXVisualWorldState } from "../worlds/shared/visual-world-types"

export function GXWorldVisualHUD({ state }: { state: GXVisualWorldState }) {
  const label = state.world_key === "farm" ? "Farm Visual Pack" : "Body Visual Pack"
  const emoji = state.world_key === "farm" ? "🌱" : "💪"

  return (
    <div className="rounded-2xl border border-white/10 bg-zinc-950/70 p-4 text-white backdrop-blur">
      <div className="flex items-center justify-between gap-4">
        <div>
          <div className="text-xs uppercase tracking-wide text-zinc-400">
            {label}
          </div>
          <div className="mt-1 text-xl font-black">
            {emoji} {state.visual_mode}
          </div>
        </div>

        <div className="text-right">
          <div className="text-xs uppercase tracking-wide text-zinc-400">
            Visual
          </div>
          <div className="mt-1 text-2xl font-black">
            {state.visual_score}%
          </div>
        </div>
      </div>
    </div>
  )
}
