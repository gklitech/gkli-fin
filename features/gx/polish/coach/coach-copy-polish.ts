import type { GXWorldKey } from "../shared/polish-types"

export function polishCoachMessage(world: GXWorldKey, context: "empty" | "error" | "comeback" | "streak" | "success" | "loading") {
  if (context === "loading") return "Preparando sua experiência GX..."
  if (context === "error") return "Algo não carregou bem, mas sua jornada continua salva."
  if (context === "empty") {
    if (world === "farm") return "A fazenda ainda está começando. Um pequeno cultivo já inaugura o campo."
    if (world === "body") return "A academia está pronta. Uma repetição já começa o treino."
    return "Sua jornada GX ainda está começando."
  }
  if (context === "comeback") {
    if (world === "farm") return "O campo voltou a receber cuidado. Isso já conta."
    if (world === "body") return "Você voltou ao treino. Retomar é parte da disciplina."
    return "Você voltou. Isso já é progresso."
  }
  if (context === "streak") {
    if (world === "farm") return "A safra cresce quando você aparece todos os dias."
    if (world === "body") return "Sequência é o músculo da disciplina financeira."
    return "Sua sequência está fortalecendo o hábito."
  }
  return "Boa. Mais uma microvitória registrada."
}
