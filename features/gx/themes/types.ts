export type GXThemeKey = 'classic' | 'farm' | 'body'

export type GXVisualState =
  | 'resting'
  | 'first_cultivation'
  | 'consistent_day'
  | 'strong_harvest'
  | 'growing_season'

export type GXThemeViewModel = {
  key: GXThemeKey
  title: string
  eyebrow: string
  headline: string
  description: string
  visualState: GXVisualState
  stateLabel: string
  stateMessage: string
  primaryActionLabel: string
}

export type GXThemeInput = {
  gxToday: number
  streak: number
  totalEvents: number
}
