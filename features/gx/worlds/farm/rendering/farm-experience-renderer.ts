import type { GXFarmRuntime } from "../shared/farm-types"
import { renderFarmWeather } from "./farm-weather-renderer"
import { buildFarmNarrative, buildFarmCompanionMessage } from "../narrative/farm-narrative-engine"
import { resolveFarmNextAction, resolveFarmStatus, resolveFarmVitality } from "../engine/farm-experience-engine"

export function renderFarmExperience(runtime: GXFarmRuntime) {
  const weather = renderFarmWeather(runtime)
  const status = resolveFarmStatus(runtime)

  return {
    header: {
      title: runtime.farm_name || "Fazenda GX",
      subtitle: buildFarmNarrative(runtime),
      emoji: weather.emoji,
    },
    status: {
      ...status,
      vitality: resolveFarmVitality(runtime),
    },
    weather,
    companion: {
      message: buildFarmCompanionMessage(runtime),
      mood: runtime.companion_mood,
    },
    fields: {
      cropStage: runtime.crop_stage,
      fieldLevel: runtime.field_level,
      barnLevel: runtime.barn_level,
      lakeLevel: runtime.lake_level,
      millLevel: runtime.mill_level,
    },
    nextAction: resolveFarmNextAction(runtime),
  }
}
