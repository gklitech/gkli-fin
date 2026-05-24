import type { GXVisualRuntime, GXWorldKey } from "../shared/visual-types"
import { shouldAnimate } from "../core/motion-guard"

export function GXRewardBurst({
  world = "classic",
  runtime,
  label = "+GX",
}: {
  world?: GXWorldKey
  runtime?: GXVisualRuntime | null
  label?: string
}) {
  if (!runtime?.reward_fx_enabled) return null

  const animated = shouldAnimate(runtime)

  const emoji = world === "farm" ? "🌱" : world === "body" ? "💪" : "✨"

  return (
    <div className="pointer-events-none absolute right-6 top-6 z-20">
      <div
        className={`rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm font-black text-white shadow-2xl backdrop-blur ${
          animated ? "animate-pulse" : ""
        }`}
      >
        {emoji} {label}
      </div>
    </div>
  )
}
