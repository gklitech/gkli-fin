import type { GXVisualRuntime } from "@/features/gx/visual/shared/visual-types"
import type { GXVisualWorldState } from "../shared/visual-world-types"
import { GXVisualShell } from "@/features/gx/visual/components/gx-visual-shell"
import { GXRewardBurst } from "@/features/gx/visual/effects/reward-burst"
import { GXStreakFlare } from "@/features/gx/visual/effects/streak-flare"
import { BodyEnergyPulse } from "./body-energy-pulse"
import { BodyRecoveryAura } from "./body-recovery-aura"

export function GXBodyVisualLayer({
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
    <GXVisualShell world="body" runtime={runtime}>
      <div className="relative overflow-hidden rounded-3xl border border-orange-900/40 bg-gradient-to-br from-zinc-950 via-orange-950 to-red-950">
        {state.energy_fx !== "low" && (
          <BodyEnergyPulse intensity={state.animation_intensity} />
        )}

        {state.recovery_fx === "active-recovery" && (
          <BodyRecoveryAura />
        )}

        <GXRewardBurst world="body" runtime={runtime} label="Treino +GX" />

        <div className="relative z-10 p-6">
          {children}
        </div>

        <div className="absolute bottom-6 right-6 z-20 hidden md:block">
          <GXStreakFlare world="body" runtime={runtime} streak={streak} />
        </div>
      </div>
    </GXVisualShell>
  )
}
