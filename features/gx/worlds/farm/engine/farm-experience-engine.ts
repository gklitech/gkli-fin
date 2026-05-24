import type { GXFarmRuntime } from "../shared/farm-types"

export function resolveFarmVitality(runtime: GXFarmRuntime) {
  return Math.round(
    runtime.soil_quality * 0.35 +
    runtime.water_level * 0.25 +
    runtime.prosperity_score * 0.25 +
    Math.min(100, runtime.field_level * 5) * 0.15
  )
}

export function resolveFarmStatus(runtime: GXFarmRuntime) {
  const vitality = resolveFarmVitality(runtime)

  if (vitality >= 80) {
    return { label: "Florescendo", tone: "celebration" as const }
  }

  if (vitality >= 50) {
    return { label: "Em cultivo", tone: "positive" as const }
  }

  if (vitality >= 25) {
    return { label: "Precisando de cuidado", tone: "warning" as const }
  }

  return { label: "Em recuperação", tone: "recovery" as const }
}

export function resolveFarmNextAction(runtime: GXFarmRuntime) {
  if (runtime.soil_quality < 35) {
    return "Categorize uma despesa para melhorar a qualidade do solo."
  }

  if (runtime.water_level < 35) {
    return "Faça uma pequena revisão financeira para irrigar a fazenda."
  }

  if (runtime.crop_stage === "harvest") {
    return "Sua safra está pronta: registre uma conquista ou fechamento."
  }

  return "Mantenha uma ação financeira simples hoje para continuar o cultivo."
}
