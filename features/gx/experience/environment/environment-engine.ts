import type { GXExperienceRuntime } from "@/features/gx/shared/gx-experience-types"
import { resolveGXThemeRuntime } from "@/features/gx/themes/runtime/theme-resolver"

export function buildEnvironment(runtime: GXExperienceRuntime) {
  const theme = resolveGXThemeRuntime(runtime.active_theme)
  return { label: theme.copy.environmentLabel, ...theme.renderEnvironment(runtime) }
}
