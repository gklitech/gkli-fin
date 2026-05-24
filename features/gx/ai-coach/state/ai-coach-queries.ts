import { createClient } from "@/lib/supabase/server"
import type {
  GXCoachInsight,
  GXCoachRecommendation,
  GXCoachRuntime,
  GXDailyBriefing,
} from "../shared/ai-coach-types"

export async function getAICoachRuntime() {
  const supabase = await createClient()
  const { data: auth } = await supabase.auth.getUser()
  const userId = auth.user?.id

  if (!userId) {
    throw new Error("Usuário não autenticado.")
  }

  const [runtimeResult, insightsResult, recommendationsResult, briefingResult] =
    await Promise.all([
      supabase
        .schema("gx")
        .from("v_ai_coach_runtime")
        .select("*")
        .eq("user_id", userId)
        .maybeSingle(),

      supabase
        .schema("gx")
        .from("v_ai_coach_latest_insights")
        .select("*")
        .eq("user_id", userId)
        .limit(8),

      supabase
        .schema("gx")
        .from("v_ai_coach_pending_recommendations")
        .select("*")
        .eq("user_id", userId)
        .limit(5),

      supabase
        .schema("gx")
        .from("v_ai_daily_briefing_latest")
        .select("*")
        .eq("user_id", userId)
        .maybeSingle(),
    ])

  if (runtimeResult.error) {
    throw new Error(`Erro ao carregar coach GX: ${runtimeResult.error.message}`)
  }

  return {
    runtime: runtimeResult.data as GXCoachRuntime | null,
    insights: (insightsResult.data ?? []) as GXCoachInsight[],
    recommendations: (recommendationsResult.data ?? []) as GXCoachRecommendation[],
    briefing: briefingResult.data as GXDailyBriefing | null,
  }
}
