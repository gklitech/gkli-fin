import type { GXExperienceRuntime } from "@/features/gx/shared/gx-experience-types"

export function calculateExperienceHealth(runtime: GXExperienceRuntime) {
  const score = Math.round(runtime.consistency_score * 0.35 + runtime.engagement_score * 0.2 + runtime.momentum_score * 0.25 + runtime.recovery_score * 0.2)
  if (score >= 75) return { score, label: "forte", tone: "positive" }
  if (score >= 45) return { score, label: "em construção", tone: "neutral" }
  return { score, label: "precisa de cuidado", tone: "warning" }
}
