import { createClient } from "@/lib/supabase/server"
import type { GXMobileQuickAction, GXPolishRuntime } from "../shared/polish-types"

export async function getGXPolishRuntime() {
  const supabase = await createClient()
  const { data: auth } = await supabase.auth.getUser()
  const userId = auth.user?.id

  if (!userId) {
    throw new Error("Usuário não autenticado.")
  }

  const [runtimeResult, actionsResult] = await Promise.all([
    supabase.schema("gx").from("v_gx_polish_runtime").select("*").eq("user_id", userId).maybeSingle(),
    supabase.schema("gx").from("mobile_quick_actions").select("*").eq("user_id", userId).eq("action_status", "available").limit(6),
  ])

  if (runtimeResult.error) {
    throw new Error(`Erro ao carregar polish runtime: ${runtimeResult.error.message}`)
  }

  return {
    runtime: runtimeResult.data as GXPolishRuntime | null,
    actions: (actionsResult.data ?? []) as GXMobileQuickAction[],
  }
}
