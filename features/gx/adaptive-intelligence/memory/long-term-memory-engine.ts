export function buildLongTermMemoryCandidate(input: {
  profile: string
  world: string
  pattern: string
}) {
  return {
    memoryKey: `${input.world}_${input.pattern}_${input.profile}`,
    memoryType: "pattern",
    title: "Padrão comportamental identificado",
    description: `O GX percebeu um padrão ${input.pattern} no perfil ${input.profile}.`,
    importance: input.profile === "elite" || input.profile === "recovering" ? 3 : 2,
    confidence: 75,
  }
}
