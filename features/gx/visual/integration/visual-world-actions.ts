"use server"

import { createClient } from "@/lib/supabase/server"

export async function updateFarmVisualPackAction(input?: {
  weather?: string
  cropStage?: string
  vitality?: number
}) {
  const supabase = await createClient()
  const { data: auth } = await supabase.auth.getUser()
  const userId = auth.user?.id

  if (!userId) {
    throw new Error("Usuário não autenticado.")
  }

  const { data, error } = await supabase.rpc("update_farm_visual_pack", {
    p_user_id: userId,
    p_carteira_id: null,
    p_weather: input?.weather ?? "sunny",
    p_crop_stage: input?.cropStage ?? "growing",
    p_vitality: input?.vitality ?? 50,
  })

  if (error) throw new Error(error.message)
  return data
}

export async function updateBodyVisualPackAction(input?: {
  energy?: string
  bodyStage?: string
  intensity?: number
}) {
  const supabase = await createClient()
  const { data: auth } = await supabase.auth.getUser()
  const userId = auth.user?.id

  if (!userId) {
    throw new Error("Usuário não autenticado.")
  }

  const { data, error } = await supabase.rpc("update_body_visual_pack", {
    p_user_id: userId,
    p_carteira_id: null,
    p_energy: input?.energy ?? "moderate",
    p_body_stage: input?.bodyStage ?? "growing",
    p_intensity: input?.intensity ?? 50,
  })

  if (error) throw new Error(error.message)
  return data
}
