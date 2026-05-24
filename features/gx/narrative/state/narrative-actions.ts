"use server"

import { createClient } from "@/lib/supabase/server"
import type { GXWorldKey } from "../shared/narrative-types"

export async function registerMemoryAction(input: {
  memoryType: string
  worldKey: GXWorldKey
  title: string
  description: string
  emotionalTone?: string
  importance?: number
}) {
  const supabase = await createClient()
  const { data: auth } = await supabase.auth.getUser()
  const userId = auth.user?.id

  if (!userId) {
    throw new Error("Usuário não autenticado.")
  }

  const { data, error } = await supabase.rpc("register_narrative_memory", {
    p_user_id: userId,
    p_carteira_id: null,
    p_memory_type: input.memoryType,
    p_world_key: input.worldKey,
    p_title: input.title,
    p_description: input.description,
    p_emotional_tone: input.emotionalTone ?? "positive",
    p_importance: input.importance ?? 1,
    p_metadata: {},
  })

  if (error) {
    throw new Error(`Erro ao registrar memória GX: ${error.message}`)
  }

  return data
}

export async function registerRecoveryAction(input: {
  worldKey: GXWorldKey
  daysInactive?: number
}) {
  const supabase = await createClient()
  const { data: auth } = await supabase.auth.getUser()
  const userId = auth.user?.id

  if (!userId) {
    throw new Error("Usuário não autenticado.")
  }

  const { data, error } = await supabase.rpc("register_narrative_recovery", {
    p_user_id: userId,
    p_carteira_id: null,
    p_world_key: input.worldKey,
    p_days_inactive: input.daysInactive ?? 0,
  })

  if (error) {
    throw new Error(`Erro ao registrar recuperação GX: ${error.message}`)
  }

  return data
}
