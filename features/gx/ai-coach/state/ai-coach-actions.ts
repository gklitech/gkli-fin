"use server"

import { createClient } from "@/lib/supabase/server"
import type { GXWorldKey } from "../shared/ai-coach-types"

export async function generateDailyBriefingAction(input?: {
  worldKey?: GXWorldKey
  consistency?: number
  streak?: number
  riskScore?: number
}) {
  const supabase = await createClient()
  const { data: auth } = await supabase.auth.getUser()
  const userId = auth.user?.id

  if (!userId) {
    throw new Error("Usuário não autenticado.")
  }

  const { data, error } = await supabase.rpc("generate_daily_briefing", {
    p_user_id: userId,
    p_carteira_id: null,
    p_world_key: input?.worldKey ?? "classic",
    p_consistency: input?.consistency ?? 0,
    p_streak: input?.streak ?? 0,
    p_risk_score: input?.riskScore ?? 0,
  })

  if (error) {
    throw new Error(`Erro ao gerar briefing GX: ${error.message}`)
  }

  return data
}

export async function registerCoachInsightAction(input: {
  worldKey: GXWorldKey
  insightType: string
  severity: string
  title: string
  message: string
  actionLabel?: string
  actionKey?: string
}) {
  const supabase = await createClient()
  const { data: auth } = await supabase.auth.getUser()
  const userId = auth.user?.id

  if (!userId) {
    throw new Error("Usuário não autenticado.")
  }

  const { data, error } = await supabase.rpc("register_ai_coach_insight", {
    p_user_id: userId,
    p_carteira_id: null,
    p_world_key: input.worldKey,
    p_insight_type: input.insightType,
    p_severity: input.severity,
    p_title: input.title,
    p_message: input.message,
    p_action_label: input.actionLabel ?? null,
    p_action_key: input.actionKey ?? null,
  })

  if (error) {
    throw new Error(`Erro ao registrar insight GX: ${error.message}`)
  }

  return data
}
