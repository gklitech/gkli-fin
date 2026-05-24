import type { GXTimelineEvent } from "@/features/gx/shared/gx-experience-types"

export function buildTimelineNarrative(event: GXTimelineEvent) {
  if (event.event_type.includes("recovery")) return "Você retomou sua jornada. Isso vale mais do que parecer perfeito."
  if (event.event_type.includes("streak")) return "Sua sequência ganhou mais um capítulo."
  if (event.event_type.includes("reward")) return "Uma pequena vitória foi registrada."
  return event.description || "Mais um passo na sua evolução financeira."
}
