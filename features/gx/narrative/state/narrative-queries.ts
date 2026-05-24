import { createClient } from "@/lib/supabase/server"
import type { GXNarrativeMemory, GXNarrativeRuntime } from "../shared/narrative-types"

export async function getNarrativeRuntime() {
  const supabase = await createClient()
  const { data: auth } = await supabase.auth.getUser()
  const userId = auth.user?.id

  if (!userId) {
    throw new Error("Usuário não autenticado.")
  }

  const [runtimeResult, memoriesResult] = await Promise.all([
    supabase
      .schema("gx")
      .from("v_narrative_runtime")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle(),

    supabase
      .schema("gx")
      .from("v_narrative_recent_memories")
      .select("*")
      .eq("user_id", userId)
      .limit(12),
  ])

  if (runtimeResult.error) {
    throw new Error(`Erro ao carregar narrativa GX: ${runtimeResult.error.message}`)
  }

  if (memoriesResult.error) {
    throw new Error(`Erro ao carregar memórias GX: ${memoriesResult.error.message}`)
  }

  return {
    runtime: runtimeResult.data as GXNarrativeRuntime | null,
    memories: (memoriesResult.data ?? []) as GXNarrativeMemory[],
  }
}
