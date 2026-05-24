import type { GXWorldRuntime } from "../shared/world-types"

export function evolveWorld(runtime: GXWorldRuntime) {
  return {
    ...runtime,
    world_level: runtime.world_level + 1,
    vitality_score: runtime.vitality_score + 5,
  }
}
