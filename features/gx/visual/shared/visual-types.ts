export type GXVisualIntensity = "minimal" | "balanced" | "immersive"
export type GXWorldKey = "classic" | "farm" | "body"
export type GXVisualFxType = "glow" | "reward" | "streak" | "transition" | "ambient" | "particle"

export type GXVisualRuntime = {
  user_id?: string
  carteira_id?: string | null
  motion_enabled: boolean
  reduced_motion: boolean
  visual_intensity: GXVisualIntensity
  particles_enabled: boolean
  glow_enabled: boolean
  reward_fx_enabled: boolean
  transition_fx_enabled: boolean
  active_visual_pack: GXWorldKey
  pending_fx_events?: number
}

export type GXVisualFxEvent = {
  id: string
  fx_key: string
  fx_type: GXVisualFxType
  world_key: GXWorldKey
  intensity: number
  payload: Record<string, unknown>
  created_at: string
}
