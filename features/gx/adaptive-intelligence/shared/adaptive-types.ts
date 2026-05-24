export type GXBehaviorProfile =
  | "explorer"
  | "builder"
  | "consistent"
  | "recovering"
  | "performer"
  | "elite"

export type GXWorldKey = "classic" | "farm" | "body"

export type GXAdaptiveRuntime = {
  user_id: string
  carteira_id: string | null
  behavior_profile: GXBehaviorProfile
  confidence_score: number
  consistency_baseline: number
  engagement_baseline: number
  recovery_baseline: number
  momentum_baseline: number
  preferred_intensity: string
  emotional_sensitivity: string
  current_difficulty: string
  mission_size: string
  reward_multiplier: number
  friction_level: number
  churn_risk_score: number | null
  comeback_probability: number | null
  streak_loss_risk: number | null
  engagement_forecast: string | null
  recommended_intervention: string | null
}

export type GXAdaptiveMission = {
  id: string
  world_key: GXWorldKey
  mission_key: string
  title: string
  description: string
  mission_type: string
  difficulty: string
  estimated_minutes: number
  xp_reward: number
  status: string
  generated_reason: string | null
  created_at: string
}

export type GXLongTermMemory = {
  id: string
  memory_key: string
  memory_type: string
  title: string
  description: string
  importance: number
  confidence_score: number
  times_observed: number
  last_seen_at: string
}

export type GXEvolutionPoint = {
  id: string
  point_date: string
  consistency_score: number
  engagement_score: number
  momentum_score: number
  recovery_score: number
  emotional_score: number
  world_score: number
  active_profile: GXBehaviorProfile
  active_world: GXWorldKey
}
