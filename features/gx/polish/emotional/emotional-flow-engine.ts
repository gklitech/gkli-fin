import type { GXWorldKey } from "../shared/polish-types"

export function buildComebackFlow(world: GXWorldKey) {
  if (world === "farm") return { title: "Retomada da Fazenda", steps: ["Reconhecer que o campo ainda está vivo", "Fazer uma ação financeira pequena", "Registrar a retomada como memória"] }
  if (world === "body") return { title: "Retorno ao Treino", steps: ["Reduzir a cobrança", "Fazer uma repetição leve", "Voltar para a sequência"] }
  return { title: "Retomada GX", steps: ["Voltar sem culpa", "Completar uma microação", "Criar nova continuidade"] }
}

export function buildStreakProtectionFlow(world: GXWorldKey) {
  return {
    title: world === "body" ? "Proteção de treino" : world === "farm" ? "Proteção da safra" : "Proteção de sequência",
    message: "Uma ação rápida hoje protege sua continuidade.",
  }
}
