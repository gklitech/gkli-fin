import type { GXVisualRuntime, GXWorldKey } from "../shared/visual-types"
import { shouldRenderGlow } from "../core/motion-guard"
import { resolveVisualScale, resolveWorldVisualTokens } from "../core/visual-tokens"

export function GXAmbientGlow({
  world = "classic",
  runtime,
}: {
  world?: GXWorldKey
  runtime?: GXVisualRuntime | null
}) {
  if (!shouldRenderGlow(runtime)) return null

  const scale = resolveVisualScale(runtime?.visual_intensity ?? "balanced")
  const tokens = resolveWorldVisualTokens(world)

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        className={`absolute -right-20 -top-20 h-72 w-72 rounded-full bg-gradient-to-br ${tokens.glow} ${scale.blur} ${scale.opacity}`}
      />
      <div
        className={`absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-gradient-to-tr ${tokens.glow} ${scale.blur} opacity-40`}
      />
    </div>
  )
}
