import type { GXBodyRuntime } from "../shared/body-types"

export function resolveBodyIntensity(runtime: GXBodyRuntime) {
  return Math.round(
    runtime.discipline_score * 0.4 +
    runtime.intensity_score * 0.4 +
    runtime.progression_score * 0.2
  )
}

export function resolveBodyStatus(runtime: GXBodyRuntime) {
  const intensity = resolveBodyIntensity(runtime)

  if (intensity >= 80) return { label: "Performance máxima", tone: "elite" }
  if (intensity >= 50) return { label: "Treino consistente", tone: "strong" }
  if (intensity >= 25) return { label: "Construindo disciplina", tone: "growth" }

  return { label: "Em recuperação", tone: "recovery" }
}
