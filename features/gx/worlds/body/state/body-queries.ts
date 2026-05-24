import { createClient } from "@/lib/supabase/server"
import type { GXBodyRuntime } from "../shared/body-types"

export async function getBodyRuntime(): Promise<GXBodyRuntime | null> {
  const supabase = await createClient()
  const { data: auth } = await supabase.auth.getUser()

  const userId = auth.user?.id

  if (!userId) {
    throw new Error("Usuário não autenticado.")
  }

  const { data, error } = await supabase
    .schema("gx")
    .from("v_body_runtime")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle()

  if (error) {
    throw new Error(`Erro ao carregar Body GX: ${error.message}`)
  }

  return data as GXBodyRuntime | null
}
