"use server"

import { createClient } from "@/lib/supabase/server"
import type { GXVisualFxType, GXWorldKey } from "../shared/visual-types"

export async function registerVisualFxEventAction(input: {
  fxKey: string
  fxType: GXVisualFxType
  worldKey?: GXWorldKey
  intensity?: number
  payload?: Record<string, unknown>
}) {
  const supabase = await createClient()
  const { data: auth } = await supabase.auth.getUser()
  const userId = auth.user?.id

  if (!userId) {
    throw new Error("Usuário não autenticado.")
  }

  const { data, error } = await supabase.rpc("register_visual_fx_event", {
    p_user_id: userId,
    p_carteira_id: null,
    p_fx_key: input.fxKey,
    p_fx_type: input.fxType,
    p_world_key: input.worldKey ?? "classic",
    p_intensity: input.intensity ?? 1,
    p_payload: input.payload ?? {},
  })

  if (error) {
    throw new Error(`Erro ao registrar Visual FX: ${error.message}`)
  }

  return data
}
