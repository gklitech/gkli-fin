export type GXProfileInput = {
  consistency: number
  engagement: number
  recovery: number
  momentum: number
  streak: number
}

export function resolveBehaviorProfile(input: GXProfileInput) {
  if (input.consistency >= 85 && input.streak >= 30) return "elite"
  if (input.consistency >= 75 && input.momentum >= 70) return "performer"
  if (input.consistency >= 60 && input.streak >= 7) return "consistent"
  if (input.recovery >= 50) return "recovering"
  if (input.consistency >= 30 || input.engagement >= 30) return "builder"
  return "explorer"
}

export function describeBehaviorProfile(profile: string) {
  const map: Record<string, string> = {
    explorer: "Está começando a criar relação com a rotina financeira.",
    builder: "Está construindo os primeiros blocos de hábito.",
    consistent: "Já apresenta uma base real de consistência.",
    recovering: "Está em fase de retomada e precisa de pouco atrito.",
    performer: "Tem ritmo forte e pode receber desafios maiores.",
    elite: "Opera em alto nível de disciplina financeira.",
  }

  return map[profile] ?? map.explorer
}
