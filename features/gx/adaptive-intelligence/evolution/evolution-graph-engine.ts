import type { GXEvolutionPoint } from "../shared/adaptive-types"

export function calculateEvolutionTrend(points: GXEvolutionPoint[]) {
  if (points.length < 2) return { trend: "insufficient_data", delta: 0 }

  const latest = points[0]
  const previous = points[1]

  const latestScore =
    latest.consistency_score +
    latest.engagement_score +
    latest.momentum_score +
    latest.recovery_score +
    latest.emotional_score +
    latest.world_score

  const previousScore =
    previous.consistency_score +
    previous.engagement_score +
    previous.momentum_score +
    previous.recovery_score +
    previous.emotional_score +
    previous.world_score

  const delta = latestScore - previousScore

  if (delta > 15) return { trend: "rising", delta }
  if (delta < -15) return { trend: "falling", delta }

  return { trend: "stable", delta }
}
