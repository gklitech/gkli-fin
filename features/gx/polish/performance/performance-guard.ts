import type { GXPerformanceMode, GXPolishRuntime } from "../shared/polish-types"

export function resolvePerformanceMode(runtime?: GXPolishRuntime | null): GXPerformanceMode {
  if (!runtime) return "balanced"
  if (runtime.low_power_mode || runtime.reduced_motion_detected || runtime.prefer_static_cards || runtime.performance_mode === "safe") return "safe"
  if (runtime.disable_particles || runtime.disable_heavy_blur || runtime.performance_mode === "light") return "light"
  if (runtime.performance_mode === "immersive") return "immersive"
  return "balanced"
}

export function shouldUseHeavyFx(runtime?: GXPolishRuntime | null) {
  return resolvePerformanceMode(runtime) === "immersive"
}

export function shouldUseParticles(runtime?: GXPolishRuntime | null) {
  const mode = resolvePerformanceMode(runtime)
  if (runtime?.disable_particles) return false
  return mode === "balanced" || mode === "immersive"
}
