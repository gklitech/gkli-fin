import type { GXThemeKey } from "@/features/gx/shared/gx-experience-types"
import type { GXThemeRuntime } from "./gx-theme-contract"
import { classicThemeRuntime } from "@/features/gx/themes/classic/classic-runtime"
import { farmThemeRuntime } from "@/features/gx/themes/farm/farm-runtime"
import { bodyThemeRuntime } from "@/features/gx/themes/body/body-runtime"

const registry: Record<GXThemeKey, GXThemeRuntime> = {
  classic: classicThemeRuntime,
  farm: farmThemeRuntime,
  body: bodyThemeRuntime,
}

export function resolveGXThemeRuntime(theme?: string | null): GXThemeRuntime {
  if (theme === "farm" || theme === "body" || theme === "classic") return registry[theme]
  return registry.classic
}
