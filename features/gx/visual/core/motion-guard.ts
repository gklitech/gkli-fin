import type { GXVisualRuntime } from "../shared/visual-types"

export function shouldAnimate(runtime?: GXVisualRuntime | null) {
  if (!runtime) return true
  if (!runtime.motion_enabled) return false
  if (runtime.reduced_motion) return false
  return true
}

export function shouldRenderParticles(runtime?: GXVisualRuntime | null) {
  if (!runtime) return true
  if (!shouldAnimate(runtime)) return false
  return runtime.particles_enabled
}

export function shouldRenderGlow(runtime?: GXVisualRuntime | null) {
  if (!runtime) return true
  return runtime.glow_enabled
}

export function getSafeVisualRuntime(runtime?: Partial<GXVisualRuntime> | null): GXVisualRuntime {
  return {
    motion_enabled: runtime?.motion_enabled ?? true,
    reduced_motion: runtime?.reduced_motion ?? false,
    visual_intensity: runtime?.visual_intensity ?? "balanced",
    particles_enabled: runtime?.particles_enabled ?? true,
    glow_enabled: runtime?.glow_enabled ?? true,
    reward_fx_enabled: runtime?.reward_fx_enabled ?? true,
    transition_fx_enabled: runtime?.transition_fx_enabled ?? true,
    active_visual_pack: runtime?.active_visual_pack ?? "classic",
    pending_fx_events: runtime?.pending_fx_events ?? 0,
  }
}
