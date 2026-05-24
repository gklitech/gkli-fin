import type { GXWorldRuntime } from "../shared/world-types"

export function resolveWorldRuntime(
  runtime: GXWorldRuntime
) {
  return {
    ...runtime,
    immersive: runtime.immersion_score > 50,
  }
}
