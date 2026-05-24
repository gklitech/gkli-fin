import type { GXVisualRuntime, GXWorldKey } from "../shared/visual-types"
import { shouldRenderParticles } from "../core/motion-guard"
import { resolveVisualScale } from "../core/visual-tokens"

export function GXParticleField({
  world = "classic",
  runtime,
}: {
  world?: GXWorldKey
  runtime?: GXVisualRuntime | null
}) {
  if (!shouldRenderParticles(runtime)) return null

  const scale = resolveVisualScale(runtime?.visual_intensity ?? "balanced")
  const amount = scale.particles

  const emoji = world === "farm" ? "·" : world === "body" ? "•" : "·"

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: amount }).map((_, index) => (
        <span
          key={index}
          className="absolute text-white/20"
          style={{
            left: `${(index * 23) % 100}%`,
            top: `${(index * 37) % 100}%`,
            animation: `gx-float ${6 + index}s ease-in-out infinite`,
          }}
        >
          {emoji}
        </span>
      ))}
    </div>
  )
}
