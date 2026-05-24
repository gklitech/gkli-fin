import type { GXNarrativeMemory, GXNarrativeRuntime } from "../shared/narrative-types"

export function resolveNarrativeHealth(runtime: GXNarrativeRuntime) {
  const score = Math.min(
    100,
    Math.round(
      runtime.emotional_continuity * 0.45 +
      Math.min(100, runtime.memories_total * 8) * 0.25 +
      Math.min(100, runtime.milestones_total * 18) * 0.2 +
      Math.min(100, runtime.comeback_count * 10) * 0.1
    )
  )

  if (score >= 80) return { score, label: "Jornada viva", tone: "celebration" as const }
  if (score >= 50) return { score, label: "História em construção", tone: "positive" as const }
  if (score >= 25) return { score, label: "Memórias iniciais", tone: "calm" as const }

  return { score, label: "Começando a jornada", tone: "calm" as const }
}

export function selectFeaturedMemory(memories: GXNarrativeMemory[]) {
  return (
    memories.find((memory) => memory.is_pinned) ||
    memories.find((memory) => memory.importance >= 3) ||
    memories[0] ||
    null
  )
}
