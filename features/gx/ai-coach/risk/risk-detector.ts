export type GXRiskContext = {
  consistency: number
  streak: number
  daysInactive?: number
  immersionScore?: number
  pendingActions?: number
}

export function calculateRiskScore(context: GXRiskContext) {
  let score = 0

  if (context.consistency < 30) score += 35
  if (context.streak === 0) score += 20
  if ((context.daysInactive ?? 0) >= 3) score += 30
  if ((context.immersionScore ?? 0) < 25) score += 10
  if ((context.pendingActions ?? 0) > 5) score += 5

  return Math.min(100, score)
}

export function classifyRisk(score: number) {
  if (score >= 70) return "high"
  if (score >= 35) return "medium"
  return "low"
}

export function buildRiskMessage(world: string, score: number) {
  const risk = classifyRisk(score)

  if (risk === "high") {
    if (world === "farm") return "A fazenda está pedindo cuidado. Uma ação pequena já muda o clima."
    if (world === "body") return "Seu treino caiu de ritmo, mas uma repetição leve já retoma o movimento."
    return "Sua rotina precisa de uma retomada simples."
  }

  if (risk === "medium") {
    if (world === "farm") return "O cultivo está em construção. Vale proteger a sequência hoje."
    if (world === "body") return "A disciplina está sendo formada. Mantenha uma repetição hoje."
    return "Mantenha uma microação para fortalecer o hábito."
  }

  return "Seu ritmo está saudável. Continue com pequenas vitórias."
}
