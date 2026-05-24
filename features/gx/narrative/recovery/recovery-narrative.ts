import type { GXWorldKey } from "../shared/narrative-types"

export function buildRecoveryCopy(world: GXWorldKey, daysInactive: number) {
  if (world === "farm") {
    return {
      title: "A fazenda voltou a respirar",
      description: `Depois de ${daysInactive} dia(s), o campo recebeu cuidado novamente.`,
    }
  }

  if (world === "body") {
    return {
      title: "Você voltou para o treino",
      description: `Depois de ${daysInactive} dia(s), uma repetição já recoloca o corpo financeiro em movimento.`,
    }
  }

  return {
    title: "Você retomou sua jornada",
    description: "Retomar também é evolução. O importante foi voltar.",
  }
}
