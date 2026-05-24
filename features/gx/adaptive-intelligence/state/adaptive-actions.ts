"use server"

import { createClient } from "@/lib/supabase/server"

export async function processAdaptiveIntelligenceAction(input?: {
  consistency?: number
  engagement?: number
  recovery?: number
  momentum?: number
  streak?: number
  daysInactive?: number
  worldKey?: string
}) {
  const supabase = await createClient()
  const { data: auth } = await supabase.auth.getUser()
  const userId = auth.user?.id

  if (!userId) {
    throw new Error("Usuário não autenticado.")
  }

  const consistency = input?.consistency ?? 0
  const engagement = input?.engagement ?? 0
  const recovery = input?.recovery ?? 0
  const momentum = input?.momentum ?? 0
  const streak = input?.streak ?? 0
  const worldKey = input?.worldKey ?? "classic"

  const { data: profile, error: profileError } = await supabase.rpc("process_adaptive_profile", {
    p_user_id: userId,
    p_carteira_id: null,
    p_consistency: consistency,
    p_engagement: engagement,
    p_recovery: recovery,
    p_momentum: momentum,
    p_streak: streak,
  })

  if (profileError) throw new Error(profileError.message)

  const { error: retentionError } = await supabase.rpc("generate_retention_prediction", {
    p_user_id: userId,
    p_carteira_id: null,
    p_consistency: consistency,
    p_engagement: engagement,
    p_days_inactive: input?.daysInactive ?? 0,
    p_streak: streak,
  })

  if (retentionError) throw new Error(retentionError.message)

  const { error: difficultyError } = await supabase.rpc("adjust_dynamic_difficulty", {
    p_user_id: userId,
    p_carteira_id: null,
    p_profile: profile,
    p_risk_score: 0,
  })

  if (difficultyError) throw new Error(difficultyError.message)

  const { error: missionError } = await supabase.rpc("generate_adaptive_mission", {
    p_user_id: userId,
    p_carteira_id: null,
    p_world_key: worldKey,
    p_profile: profile,
    p_difficulty: "easy",
    p_risk_score: 0,
  })

  if (missionError) throw new Error(missionError.message)

  await supabase.rpc("record_evolution_point", {
    p_user_id: userId,
    p_carteira_id: null,
    p_consistency: consistency,
    p_engagement: engagement,
    p_momentum: momentum,
    p_recovery: recovery,
    p_emotional: engagement,
    p_world: momentum,
    p_profile: profile,
    p_world_key: worldKey,
  })

  return profile
}
