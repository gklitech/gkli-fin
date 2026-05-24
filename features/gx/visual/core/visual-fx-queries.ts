import { createClient } from "@/lib/supabase/server"
import type { GXVisualFxEvent, GXVisualRuntime } from "../shared/visual-types"

export async function getVisualFxRuntime() {
  const supabase = await createClient()
  const { data: auth } = await supabase.auth.getUser()
  const userId = auth.user?.id

  if (!userId) {
    throw new Error("Usuário não autenticado.")
  }

  const [runtimeResult, eventsResult] = await Promise.all([
    supabase
      .schema("gx")
      .from("v_visual_runtime")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle(),

    supabase
      .schema("gx")
      .from("v_visual_fx_pending")
      .select("*")
      .eq("user_id", userId)
      .limit(10),
  ])

  if (runtimeResult.error) {
    throw new Error(`Erro ao carregar Visual FX Runtime: ${runtimeResult.error.message}`)
  }

  return {
    runtime: runtimeResult.data as GXVisualRuntime | null,
    events: (eventsResult.data ?? []) as GXVisualFxEvent[],
  }
}
