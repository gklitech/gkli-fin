import type { GXExperienceRuntime } from "@/features/gx/shared/gx-experience-types"
import { resolveGXThemeRuntime } from "@/features/gx/themes/runtime/theme-resolver"

export function resolveCompanionState(runtime: GXExperienceRuntime) {
  if (runtime.mood === "alert") return "concerned"
  if (runtime.mood === "recovery") return "recovery"
  if (runtime.current_streak >= 30) return "elite"
  if (runtime.current_streak >= 7) return "motivated"
  if (runtime.last_reward_at) return "celebrating"
  return "supportive"
}

export function buildCompanion(runtime: GXExperienceRuntime) {
  const theme = resolveGXThemeRuntime(runtime.active_theme)
  const rendered = theme.renderCompanion(runtime)
  return { state: resolveCompanionState(runtime), name: theme.copy.companionName, ...rendered }
}
