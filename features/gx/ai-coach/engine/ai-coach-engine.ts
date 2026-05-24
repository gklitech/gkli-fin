import { calculateRiskScore, buildRiskMessage } from "../risk/risk-detector"
import { buildActionRecommendation } from "../recommendations/action-recommendation-engine"
import { buildDailyBriefingCopy } from "../briefing/daily-briefing-engine"
import type { GXWorldKey } from "../shared/ai-coach-types"

export type GXCoachContext = {
  world: GXWorldKey
  consistency: number
  streak: number
  daysInactive?: number
  immersionScore?: number
  pendingActions?: number
}

export function buildCoachContextualOutput(context: GXCoachContext) {
  const riskScore = calculateRiskScore(context)

  return {
    riskScore,
    riskMessage: buildRiskMessage(context.world, riskScore),
    recommendation: buildActionRecommendation({
      world: context.world,
      riskScore,
      consistency: context.consistency,
      streak: context.streak,
    }),
    briefing: buildDailyBriefingCopy({
      world: context.world,
      consistency: context.consistency,
      streak: context.streak,
      riskScore,
    }),
  }
}
