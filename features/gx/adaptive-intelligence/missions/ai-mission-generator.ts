export function buildAdaptiveMission(input: {
  world: string
  profile: string
  difficulty: string
  riskScore: number
}) {
  const recovery = input.riskScore >= 70 || input.profile === "recovering"

  if (input.world === "farm") {
    return {
      title: recovery ? "Regue a fazenda com uma ação simples" : "Cultivo financeiro do dia",
      description: "Complete uma ação financeira pequena para manter o campo vivo.",
      type: recovery ? "recovery" : "habit",
    }
  }

  if (input.world === "body") {
    return {
      title: recovery ? "Repetição leve de retomada" : "Treino financeiro do dia",
      description: "Faça uma repetição financeira rápida para fortalecer a disciplina.",
      type: recovery ? "recovery" : "habit",
    }
  }

  return {
    title: "Microvitória GX",
    description: "Complete uma ação simples para manter sua evolução GX.",
    type: recovery ? "recovery" : "habit",
  }
}
