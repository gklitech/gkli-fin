import type { GXBodyRuntime } from "../shared/body-types"
import { buildBodyNarrative, buildCoachMessage } from "../narrative/body-narrative-engine"
import { resolveBodyIntensity, resolveBodyStatus } from "../engine/body-training-engine"

export function renderBodyExperience(runtime: GXBodyRuntime) {
  const status = resolveBodyStatus(runtime)

  return {
    header: {
      title: runtime.gym_name,
      subtitle: buildBodyNarrative(runtime),
      emoji:
        runtime.energy_state === "elite"
          ? "🔥"
          : runtime.energy_state === "high"
          ? "⚡"
          : runtime.energy_state === "moderate"
          ? "💪"
          : "🧘",
    },

    status: {
      ...status,
      intensity: resolveBodyIntensity(runtime),
    },

    coach: {
      mood: runtime.coach_mood,
      message: buildCoachMessage(runtime),
    },
  }
}
