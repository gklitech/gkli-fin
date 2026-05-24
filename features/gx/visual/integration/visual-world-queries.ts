import { createClient } from "@/lib/supabase/server"
import type { GXVisualWorldState } from "../worlds/shared/visual-world-types"

export async function getVisualWorldRuntime(worldKey: "farm" | "body") {
  const supabase = await createClient()
  const { data: auth } = await supabase.auth.getUser()
  const userId = auth.user?.id

  if (!userId) {
    throw new Error("Usuário não autenticado.")
  }

  const { data, error } = await supabase
    .schema("gx")
    .from("v_visual_world_runtime")
    .select("*")
    .eq("user_id", userId)
    .eq("world_key", worldKey)
    .maybeSingle()

  if (error) {
    throw new Error(`Erro ao carregar visual world runtime: ${error.message}`)
  }

  return data as GXVisualWorldState | null
}
