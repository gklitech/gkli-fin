import type { GXWorldKey } from "../shared/ai-coach-types"

export type GXRecommendationContext = {
  world: GXWorldKey
  riskScore: number
  consistency: number
  streak: number
}

export function buildActionRecommendation(context: GXRecommendationContext) {
  if (context.riskScore >= 70) {
    return {
      recommendationKey: "comeback_micro_action",
      title: "Retomada rápida",
      description:
        context.world === "farm"
          ? "Cuide de um ponto pequeno da fazenda financeira hoje."
          : context.world === "body"
          ? "Faça uma repetição financeira leve para voltar ao treino."
          : "Faça uma ação simples para retomar a jornada.",
      actionType: "comeback",
      estimatedEffort: "tiny",
      expectedImpact: "recovery",
    }
  }

  if (context.streak > 0 && context.streak < 7) {
    return {
      recommendationKey: "protect_early_streak",
      title: "Proteja sua sequência inicial",
      description: "Uma ação rápida hoje ajuda a transformar sequência em hábito.",
      actionType: "streak_protection",
      estimatedEffort: "small",
      expectedImpact: "streak",
    }
  }

  if (context.consistency >= 70) {
    return {
      recommendationKey: "advanced_challenge",
      title: "Desafio de evolução",
      description: "Seu ritmo está bom. Vale completar uma ação um pouco mais forte hoje.",
      actionType: "mission",
      estimatedEffort: "medium",
      expectedImpact: "habit",
    }
  }

  return {
    recommendationKey: "daily_micro_win",
    title: "Microvitória do dia",
    description: "Complete uma ação pequena para manter o mundo GX vivo.",
    actionType: "quick_action",
    estimatedEffort: "small",
    expectedImpact: "habit",
  }
}
