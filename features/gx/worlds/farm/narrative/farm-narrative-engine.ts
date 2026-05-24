import type { GXFarmRuntime } from "../shared/farm-types"

export function buildFarmNarrative(runtime: GXFarmRuntime) {
  if (runtime.crop_stage === "harvest") {
    return "A colheita amadureceu. Sua rotina financeira gerou frutos visíveis."
  }

  if (runtime.weather === "storm") {
    return "O campo ficou pesado, mas a fazenda não foi perdida. Um pequeno cuidado hoje já muda o clima."
  }

  if (runtime.season === "recovery") {
    return "A estação é de retomada. Aqui o importante é voltar, não fazer perfeito."
  }

  if (runtime.crop_stage === "flowering") {
    return "Sua plantação começou a florescer. A consistência está virando hábito."
  }

  return "Sua fazenda segue em cultivo. Cada ação financeira alimenta esse mundo."
}

export function buildFarmCompanionMessage(runtime: GXFarmRuntime) {
  if (runtime.companion_mood === "celebrating") {
    return "🌾 A fazenda está linda hoje. Você cuidou bem da sua rotina."
  }

  if (runtime.companion_mood === "worried") {
    return "🌧️ Não precisa resolver tudo. Só precisamos cuidar de um pedacinho do campo hoje."
  }

  if (runtime.companion_mood === "happy") {
    return "🌱 O campo respondeu bem. Continue nesse ritmo."
  }

  return "🌿 Vamos manter a fazenda viva com uma ação simples?"
}
