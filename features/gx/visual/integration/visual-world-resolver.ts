import type { GXVisualWorldState } from "../worlds/shared/visual-world-types"

export function getFallbackVisualWorldState(world: "farm" | "body"): GXVisualWorldState {
  if (world === "farm") {
    return {
      world_key: "farm",
      visual_mode: "balanced",
      background_key: "farm-sunrise-field",
      ambient_key: "sunny-breeze",
      foreground_key: "growing-field",
      weather_fx: "sunny",
      harvest_fx: "growing",
      visual_score: 50,
      animation_intensity: 1,
    }
  }

  return {
    world_key: "body",
    visual_mode: "balanced",
    background_key: "body-training-room",
    ambient_key: "gym-focus",
    foreground_key: "growing-shape",
    energy_fx: "moderate",
    recovery_fx: null,
    visual_score: 50,
    animation_intensity: 1,
  }
}
