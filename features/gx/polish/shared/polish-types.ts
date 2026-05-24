export type GXWorldKey = "classic" | "farm" | "body"
export type GXPerformanceMode = "safe" | "light" | "balanced" | "immersive"

export type GXPolishRuntime = {
  user_id?: string
  carteira_id?: string | null
  reduced_motion_detected?: boolean
  low_power_mode?: boolean
  disable_particles?: boolean
  disable_heavy_blur?: boolean
  prefer_static_cards?: boolean
  performance_mode?: GXPerformanceMode
  available_mobile_actions?: number
  feedback_events_total?: number
  active_emotional_flows?: number
}

export type GXMobileQuickAction = {
  id: string
  action_key: string
  world_key: GXWorldKey
  label: string
  description?: string | null
  action_status: string
  xp_reward: number
  priority?: number
}

export type GXEmotionalFlow = {
  id: string
  flow_key: string
  flow_type: "comeback" | "streak_protection" | "reward" | "world_transition"
  world_key: GXWorldKey
  current_step: number
  total_steps: number
  title: string
  message?: string | null
  completed: boolean
}
