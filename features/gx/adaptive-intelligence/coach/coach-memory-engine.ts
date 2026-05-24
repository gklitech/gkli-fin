export function buildCoachMemoryMessage(input: {
  profile: string
  world: string
  memoryCount: number
}) {
  if (input.memoryCount <= 0) {
    return "Ainda estou aprendendo como você evolui melhor."
  }

  if (input.profile === "recovering") {
    return "Eu lembro que você responde melhor quando a retomada começa pequena."
  }

  if (input.profile === "elite" || input.profile === "performer") {
    return "Seu histórico mostra que desafios maiores ajudam sua evolução."
  }

  return "Seu histórico mostra que pequenas ações consistentes funcionam bem para você."
}
