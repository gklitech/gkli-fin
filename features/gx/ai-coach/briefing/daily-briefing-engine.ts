import type { GXWorldKey } from "../shared/ai-coach-types"

export type GXBriefingContext = {
  world: GXWorldKey
  consistency: number
  streak: number
  riskScore: number
}

export function buildDailyBriefingCopy(context: GXBriefingContext) {
  const riskHigh = context.riskScore >= 70

  if (context.world === "farm") {
    return {
      title: "Resumo da Fazenda GX",
      summary: riskHigh
        ? "A fazenda precisa de um cuidado leve para voltar a respirar."
        : "Sua fazenda está pronta para mais um dia de cultivo.",
      focus: riskHigh ? "Retomada sem culpa." : "Cultivar consistência.",
      action: "Cultivar uma ação financeira simples.",
    }
  }

  if (context.world === "body") {
    return {
      title: "Resumo do Treino GX",
      summary: riskHigh
        ? "Hoje é dia de voltar ao treino com uma repetição leve."
        : "Seu treino financeiro está pronto para ganhar ritmo.",
      focus: riskHigh ? "Recuperação ativa." : "Disciplina diária.",
      action: "Fazer uma repetição financeira rápida.",
    }
  }

  return {
    title: "Resumo GX do dia",
    summary: "Sua jornada GX está pronta para uma pequena evolução.",
    focus: riskHigh ? "Retomada simples." : "Microvitória diária.",
    action: "Completar uma ação GX rápida.",
  }
}
