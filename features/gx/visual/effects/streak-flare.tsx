import type { GXVisualRuntime, GXWorldKey } from "../shared/visual-types"
import { shouldAnimate } from "../core/motion-guard"

export function GXStreakFlare({
  world = "classic",
  runtime,
  streak = 0,
}: {
  world?: GXWorldKey
  runtime?: GXVisualRuntime | null
  streak?: number
}) {
  if (streak <= 0) return null

  const animated = shouldAnimate(runtime)
  const emoji = world === "farm" ? "🌾" : world === "body" ? "🔥" : "⚡"

  return (
    <div className="rounded-2xl border border-white/10 bg-zinc-950/60 p-4 text-white">
      <div className={`text-3xl ${animated ? "animate-bounce" : ""}`}>
        {emoji}
      </div>
      <div className="mt-2 text-xs uppercase tracking-wide text-zinc-400">
        Streak
      </div>
      <div className="text-2xl font-black">{streak} dias</div>
    </div>
  )
}
