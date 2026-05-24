import type { GXWorldKey } from "../shared/ai-coach-types"

export function resolveCoachPersona(world: GXWorldKey) {
  if (world === "farm") {
    return {
      name: "Guardião da Fazenda",
      tone: "acolhedor",
      emoji: "🌱",
    }
  }

  if (world === "body") {
    return {
      name: "Coach GX",
      tone: "disciplinador",
      emoji: "💪",
    }
  }

  return {
    name: "Assistente GX",
    tone: "claro",
    emoji: "✨",
  }
}

export function renderCoachMessage(world: GXWorldKey, message: string) {
  const persona = resolveCoachPersona(world)

  return {
    ...persona,
    message,
  }
}
