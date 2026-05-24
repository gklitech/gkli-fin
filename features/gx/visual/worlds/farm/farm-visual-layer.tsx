import type { GXVisualRuntime } from "@/features/gx/visual/shared/visual-types"
import type { GXVisualWorldState } from "../shared/visual-world-types"
import { GXVisualShell } from "@/features/gx/visual/components/gx-visual-shell"
import { GXRewardBurst } from "@/features/gx/visual/effects/reward-burst"
import { GXStreakFlare } from "@/features/gx/visual/effects/streak-flare"
import { FarmRainLayer } from "./farm-rain-layer"
import { FarmHarvestGlow } from "./farm-harvest-glow"

export function GXFarmVisualLayer({
  state,
  runtime,
  streak = 0,
  children,
}: {
  state: GXVisualWorldState
  runtime?: GXVisualRuntime | null
  streak?: number
  children: React.ReactNode
}) {
  return (
    <GXVisualShell world="farm" runtime={runtime}>
      <div className="relative overflow-hidden rounded-3xl border border-emerald-900/40 bg-gradient-to-br from-emerald-950 via-zinc-950 to-lime-950">
        {(state.weather_fx === "rainy" || state.weather_fx === "storm") && (
          <FarmRainLayer intensity={state.animation_intensity} />
        )}

        {state.harvest_fx === "harvest" && (
          <FarmHarvestGlow intensity={state.animation_intensity} />
        )}

        <GXRewardBurst world="farm" runtime={runtime} label="Cultivo +GX" />

        <div className="relative z-10 p-6">
          {children}
        </div>

        <div className="absolute bottom-6 right-6 z-20 hidden md:block">
          <GXStreakFlare world="farm" runtime={runtime} streak={streak} />
        </div>
      </div>
    </GXVisualShell>
  )
}
