"use server"

import { createClient } from "@/lib/supabase/server"

export async function cultivateFarmAction(input?: {
  consistency?: number
  momentum?: number
  streak?: number
}) {
  const supabase = await createClient()
  const { data: auth } = await supabase.auth.getUser()

  const userId = auth.user?.id

  if (!userId) {
    throw new Error("Usuário não autenticado.")
  }

  const { data, error } = await supabase.rpc("process_farm_cultivation", {
    p_user_id: userId,
    p_carteira_id: null,
    p_consistency: input?.consistency ?? 50,
    p_momentum: input?.momentum ?? 50,
    p_streak: input?.streak ?? 1,
  })

  if (error) {
    throw new Error(`Erro ao cultivar Fazenda GX: ${error.message}`)
  }

  return data
}
