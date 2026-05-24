export type GXWorldKey = "classic" | "farm" | "body"

export type GXCoachSeverity = "info" | "positive" | "warning" | "critical" | "celebration"

export type GXCoachRuntime = {
  user_id: string
  carteira_id: string | null
  active_world: GXWorldKey
  coach_personality: string
  risk_score: number
  opportunity_score: number
  readiness_score: number
  pending_insights: number
  pending_recommendations: number
  last_insight_at: string | null
  last_briefing_at: string | null
  last_risk_detected_at: string | null
}

export type GXCoachInsight = {
  id: string
  user_id: string
  carteira_id: string | null
  world_key: GXWorldKey
  insight_type: string
  severity: GXCoachSeverity
  title: string
  message: string
  action_label: string | null
  action_key: string | null
  confidence_score: number
  priority: number
  created_at: string
}

export type GXCoachRecommendation = {
  id: string
  world_key: GXWorldKey
  recommendation_key: string
  title: string
  description: string
  action_type: string
  estimated_effort: string
  expected_impact: string
  status: string
  created_at: string
}

export type GXDailyBriefing = {
  id: string
  world_key: GXWorldKey
  title: string
  summary: string
  focus_message: string
  mood: string
  risk_level: "low" | "medium" | "high"
  recommended_action: string
  metrics: Record<string, unknown>
  briefing_date: string
}
