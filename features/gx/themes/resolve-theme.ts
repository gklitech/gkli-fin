import { buildClassicTheme } from './classic'
import { buildFarmLightTheme } from './farm-light'
import type { GXThemeInput, GXThemeKey } from './types'

export function resolveGXTheme(themeKey: GXThemeKey | null | undefined, input: GXThemeInput) {
  if (themeKey === 'farm') return buildFarmLightTheme(input)
  return buildClassicTheme(input)
}
