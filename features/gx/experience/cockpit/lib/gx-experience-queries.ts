import { createClient } from "@/lib/supabase/server"
import type { GXExperienceRuntime, GXReward, GXTimelineEvent } from "@/features/gx/shared/gx-experience-types"

export async function getGXExperienceCockpit() {
  const supabase = await createClient()
  const { data: auth } = await supabase.auth.getUser()
  const userId = auth.user?.id
  if (!userId) throw new Error("Usuário não autenticado.")

  const [runtimeResult, rewardsResult, timelineResult] = await Promise.all([
    supabase.schema("gx").from("v_experience_cockpit").select("*").eq("user_id", userId).maybeSingle(),
    supabase.schema("gx").from("experience_rewards").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(8),
    supabase.schema("gx").from("experience_timeline").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(12),
  ])

  if (runtimeResult.error) throw new Error(`Erro ao carregar runtime GX: ${runtimeResult.error.message}`)

  const runtime = runtimeResult.data ?? {
    user_id: userId, carteira_id: null, active_theme: "classic", companion_state: "supportive",
    mood: "stable", environment_state: "growing", emotional_phase: "cultivation",
    streak_protection_available: false, current_streak: 0, best_streak: 0, total_xp: 0,
    current_level: 1, engagement_score: 0, consistency_score: 0, momentum_score: 0,
    recovery_score: 0, rewards_total: 0, timeline_total: 0,
  }

  return { runtime: runtime as GXExperienceRuntime, rewards: (rewardsResult.data ?? []) as GXReward[], timeline: (timelineResult.data ?? []) as GXTimelineEvent[] }
}
