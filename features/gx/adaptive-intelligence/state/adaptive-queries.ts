import { createClient } from "@/lib/supabase/server"
import type {
  GXAdaptiveMission,
  GXAdaptiveRuntime,
  GXEvolutionPoint,
  GXLongTermMemory,
} from "../shared/adaptive-types"

export async function getAdaptiveIntelligenceRuntime() {
  const supabase = await createClient()
  const { data: auth } = await supabase.auth.getUser()
  const userId = auth.user?.id

  if (!userId) {
    throw new Error("Usuário não autenticado.")
  }

  const [runtimeResult, missionsResult, memoriesResult, evolutionResult] =
    await Promise.all([
      supabase
        .schema("gx")
        .from("v_adaptive_intelligence_runtime")
        .select("*")
        .eq("user_id", userId)
        .maybeSingle(),

      supabase
        .schema("gx")
        .from("v_adaptive_missions_pending")
        .select("*")
        .eq("user_id", userId)
        .limit(5),

      supabase
        .schema("gx")
        .from("v_long_term_memory_recent")
        .select("*")
        .eq("user_id", userId)
        .limit(5),

      supabase
        .schema("gx")
        .from("v_evolution_graph")
        .select("*")
        .eq("user_id", userId)
        .limit(30),
    ])

  if (runtimeResult.error) {
    throw new Error(`Erro ao carregar Adaptive Intelligence: ${runtimeResult.error.message}`)
  }

  return {
    runtime: runtimeResult.data as GXAdaptiveRuntime | null,
    missions: (missionsResult.data ?? []) as GXAdaptiveMission[],
    memories: (memoriesResult.data ?? []) as GXLongTermMemory[],
    evolution: (evolutionResult.data ?? []) as GXEvolutionPoint[],
  }
}
