import type { GXExperienceRuntime } from "@/features/gx/shared/gx-experience-types"

export type GXAdaptiveMode = "starter" | "builder" | "performer" | "recovery"

export function resolveAdaptiveMode(runtime: GXExperienceRuntime): GXAdaptiveMode {
  if (runtime.mood === "alert" || runtime.recovery_score > 50) return "recovery"
  if (runtime.total_xp < 150 || runtime.current_level <= 2) return "starter"
  if (runtime.consistency_score >= 75 && runtime.current_streak >= 7) return "performer"
  return "builder"
}

export function buildAdaptiveRecommendation(runtime: GXExperienceRuntime) {
  const mode = resolveAdaptiveMode(runtime)
  if (mode === "starter") return { title: "Comece pequeno", message: "Uma ação financeira simples hoje já conta como progresso.", missionSize: "small" }
  if (mode === "recovery") return { title: "Retomada suave", message: "Sem pressão. O objetivo de hoje é apenas voltar para a rotina.", missionSize: "tiny" }
  if (mode === "performer") return { title: "Ritmo forte", message: "Você já tem consistência. Hoje vale buscar uma missão mais desafiadora.", missionSize: "advanced" }
  return { title: "Construa sequência", message: "Mantenha o ritmo com uma ação recorrente.", missionSize: "medium" }
}
