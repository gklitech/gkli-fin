import type { GXVisualRuntime, GXWorldKey } from "../shared/visual-types"
import { GXAmbientGlow } from "../effects/ambient-glow"
import { GXParticleField } from "../effects/particle-field"

export function GXVisualShell({
  world = "classic",
  runtime,
  children,
}: {
  world?: GXWorldKey
  runtime?: GXVisualRuntime | null
  children: React.ReactNode
}) {
  return (
    <div className="relative overflow-hidden rounded-3xl">
      <GXAmbientGlow world={world} runtime={runtime} />
      <GXParticleField world={world} runtime={runtime} />
      <div className="relative z-10">{children}</div>
    </div>
  )
}
