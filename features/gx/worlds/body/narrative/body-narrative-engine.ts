import type { GXBodyRuntime } from "../shared/body-types"

export function buildBodyNarrative(runtime: GXBodyRuntime) {
  if (runtime.body_stage === "elite") {
    return "Seu shape financeiro atingiu um novo nível."
  }

  if (runtime.training_phase === "recovery") {
    return "A recuperação faz parte da construção da disciplina."
  }

  return "Cada treino financeiro fortalece sua consistência."
}

export function buildCoachMessage(runtime: GXBodyRuntime) {
  if (runtime.coach_mood === "celebrating") {
    return "🔥 Excelente ritmo. O shape financeiro está evoluindo."
  }

  if (runtime.coach_mood === "concerned") {
    return "🧘 Não precisa compensar tudo hoje. Só volte para o treino."
  }

  return "🏋️ Uma repetição financeira hoje já mantém o treino vivo."
}
