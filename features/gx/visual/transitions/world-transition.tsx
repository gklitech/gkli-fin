import type { GXVisualRuntime, GXWorldKey } from "../shared/visual-types"
import { shouldAnimate } from "../core/motion-guard"

export function GXWorldTransition({
  world,
  runtime,
  title,
}: {
  world: GXWorldKey
  runtime?: GXVisualRuntime | null
  title?: string
}) {
  if (!runtime?.transition_fx_enabled) return null

  const animated = shouldAnimate(runtime)
  const emoji = world === "farm" ? "🌱" : world === "body" ? "💪" : "✨"

  return (
    <div className={`rounded-3xl border border-white/10 bg-zinc-950/80 p-6 text-white backdrop-blur ${animated ? "transition-all duration-700" : ""}`}>
      <div className="text-4xl">{emoji}</div>
      <div className="mt-3 text-sm uppercase tracking-wide text-zinc-400">
        Entrando no mundo
      </div>
      <div className="mt-1 text-2xl font-black">{title ?? world}</div>
    </div>
  )
}
