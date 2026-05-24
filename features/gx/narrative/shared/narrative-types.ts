export type GXWorldKey = "classic" | "farm" | "body"

export type GXEmotionalTone =
  | "positive"
  | "calm"
  | "warning"
  | "recovery"
  | "celebration"
  | "discipline"

export type GXNarrativeMemory = {
  id: string
  user_id: string
  carteira_id: string | null
  memory_type: string
  world_key: GXWorldKey
  title: string
  description: string
  emotional_tone: GXEmotionalTone
  importance: number
  is_pinned: boolean
  remembered_at: string
  created_at: string
}

export type GXNarrativeRuntime = {
  user_id: string
  carteira_id: string | null
  active_world: GXWorldKey
  current_chapter: string
  current_arc: string
  narrative_depth: number
  emotional_continuity: number
  comeback_count: number
  memories_total: number
  milestones_total: number
  last_memory_at: string | null
  last_recovery_at: string | null
  last_milestone_at: string | null
}
