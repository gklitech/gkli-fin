import { createClient } from "@/lib/supabase/server"
import type { GXEmotionalFlow, GXMobileQuickAction, GXPolishRuntime } from "../shared/polish-types"

export async function getGXPolishRuntime() {
  const supabase = await createClient()
  const { data: auth } = await supabase.auth.getUser()
  const userId = auth.user?.id
  if (!userId) throw new Error("Usuário não autenticado.")

  const [runtimeResult, actionsResult, flowsResult] = await Promise.all([
    supabase.schema("gx").from("v_gx_polish_runtime").select("*").eq("user_id", userId).maybeSingle(),
    supabase.schema("gx").from("v_mobile_quick_actions_available").select("*").eq("user_id", userId).limit(6),
    supabase.schema("gx").from("v_emotional_flows_active").select("*").eq("user_id", userId).limit(3),
  ])

  if (runtimeResult.error) throw new Error(`Erro ao carregar polish runtime: ${runtimeResult.error.message}`)

  return {
    runtime: runtimeResult.data as GXPolishRuntime | null,
    actions: (actionsResult.data ?? []) as GXMobileQuickAction[],
    flows: (flowsResult.data ?? []) as GXEmotionalFlow[],
  }
}
