export type GXThemeKey = "classic" | "farm" | "body"
export type GXCompanionState = "idle" | "supportive" | "motivated" | "celebrating" | "concerned" | "recovery" | "elite"
export type GXMood = "neutral" | "stable" | "strong" | "alert" | "recovery" | "celebrating"

export type GXExperienceRuntime = {
  user_id: string
  carteira_id: string | null
  active_theme: GXThemeKey
  companion_state: GXCompanionState
  mood: GXMood
  environment_state: string
  emotional_phase: string
  streak_protection_available: boolean
  current_streak: number
  best_streak: number
  total_xp: number
  current_level: number
  engagement_score: number
  consistency_score: number
  momentum_score: number
  recovery_score: number
  rewards_total?: number
  timeline_total?: number
  last_reward_at?: string | null
}

export type GXReward = {
  id?: string
  reward_type: string
  reward_label: string
  reward_message?: string | null
  xp: number
  animation_key?: string
  theme_key?: GXThemeKey
  created_at?: string
}

export type GXTimelineEvent = {
  id?: string
  event_type: string
  title: string
  description?: string | null
  mood?: GXMood
  theme_key?: GXThemeKey
  emotional_weight?: number
  created_at?: string
}
