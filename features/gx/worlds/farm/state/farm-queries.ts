import { createClient } from "@/lib/supabase/server"
import type { GXFarmRuntime } from "../shared/farm-types"

export async function getFarmRuntime(): Promise<GXFarmRuntime | null> {
  const supabase = await createClient()
  const { data: auth } = await supabase.auth.getUser()

  const userId = auth.user?.id

  if (!userId) {
    throw new Error("Usuário não autenticado.")
  }

  const { data, error } = await supabase
    .schema("gx")
    .from("v_farm_runtime")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle()

  if (error) {
    throw new Error(`Erro ao carregar Fazenda GX: ${error.message}`)
  }

  return data as GXFarmRuntime | null
}
