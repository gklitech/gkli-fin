"use server"

import { createClient } from "@/lib/supabase/server"
import type { GXWorldKey } from "../shared/polish-types"

export async function registerGXUXFeedbackAction(input: { eventKey: string; eventType: string; worldKey?: GXWorldKey; title: string; message?: string; severity?: string }) {
  const supabase = await createClient()
  const { data: auth } = await supabase.auth.getUser()
  const userId = auth.user?.id
  if (!userId) throw new Error("Usuário não autenticado.")

  const { data, error } = await supabase.rpc("register_ux_feedback_event", {
    p_user_id: userId, p_carteira_id: null, p_event_key: input.eventKey,
    p_event_type: input.eventType, p_world_key: input.worldKey ?? "classic",
    p_title: input.title, p_message: input.message ?? null, p_severity: input.severity ?? "info", p_metadata: {},
  })

  if (error) throw new Error(error.message)
  return data
}

export async function registerMobileQuickActionAction(input: { actionKey: string; worldKey?: GXWorldKey; label: string; description?: string; xpReward?: number; priority?: number }) {
  const supabase = await createClient()
  const { data: auth } = await supabase.auth.getUser()
  const userId = auth.user?.id
  if (!userId) throw new Error("Usuário não autenticado.")

  const { data, error } = await supabase.rpc("register_mobile_quick_action", {
    p_user_id: userId, p_carteira_id: null, p_action_key: input.actionKey,
    p_world_key: input.worldKey ?? "classic", p_label: input.label,
    p_description: input.description ?? null, p_xp_reward: input.xpReward ?? 0,
    p_priority: input.priority ?? 1, p_metadata: {},
  })

  if (error) throw new Error(error.message)
  return data
}
