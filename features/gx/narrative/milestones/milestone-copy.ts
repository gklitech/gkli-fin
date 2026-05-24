import type { GXWorldKey } from "../shared/narrative-types"

export function buildMilestoneCopy(world: GXWorldKey, milestoneKey: string) {
  if (world === "farm") {
    const map: Record<string, string> = {
      primeira_semana: "Sua primeira semana de cultivo",
      primeira_colheita: "Sua primeira colheita",
      safra_forte: "Uma safra forte começou",
    }

    return map[milestoneKey] ?? "Um marco da fazenda foi alcançado"
  }

  if (world === "body") {
    const map: Record<string, string> = {
      primeira_semana: "Primeira semana de treino",
      shape_evoluiu: "O shape financeiro evoluiu",
      disciplina_forte: "Disciplina em alta intensidade",
    }

    return map[milestoneKey] ?? "Um marco de treino foi alcançado"
  }

  return "Um marco da sua evolução foi alcançado"
}
