export type GXWorldKey = "classic" | "farm" | "body"

export type GXWorldRuntime = {
  world_key: GXWorldKey
  environment_state: string
  weather_state?: string | null
  energy_state?: string | null
  world_level: number
  vitality_score: number
  immersion_score: number
  companion_visual_state: string
}
