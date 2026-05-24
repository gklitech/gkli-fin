export type GXFarmWeather = "sunny" | "cloudy" | "rainy" | "storm" | "golden"
export type GXFarmSeason = "spring" | "summer" | "autumn" | "winter" | "recovery"
export type GXCropStage = "seed" | "sprout" | "growing" | "flowering" | "harvest" | "resting"

export type GXFarmRuntime = {
  user_id: string
  carteira_id: string | null
  farm_name: string
  weather: GXFarmWeather
  season: GXFarmSeason
  crop_stage: GXCropStage
  soil_quality: number
  water_level: number
  harvest_score: number
  prosperity_score: number
  barn_level: number
  lake_level: number
  mill_level: number
  field_level: number
  companion_mood: string
  world_level?: number
  vitality_score?: number
  immersion_score?: number
}
