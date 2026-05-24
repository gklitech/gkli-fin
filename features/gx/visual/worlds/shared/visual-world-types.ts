export type GXVisualWorldKey = "farm" | "body"

export type GXVisualWorldState = {
  id?: string
  user_id?: string
  carteira_id?: string | null
  world_key: GXVisualWorldKey
  visual_mode: "calm" | "balanced" | "intense" | "recovery" | "celebration"
  background_key: string
  ambient_key: string
  foreground_key: string
  weather_fx?: string | null
  energy_fx?: string | null
  harvest_fx?: string | null
  recovery_fx?: string | null
  visual_score: number
  animation_intensity: number
}
