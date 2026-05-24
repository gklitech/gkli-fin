import type { GXFarmRuntime } from "../shared/farm-types"

export function renderFarmWeather(runtime: GXFarmRuntime) {
  const map = {
    sunny: { emoji: "☀️", title: "Dia ensolarado", description: "Sua rotina financeira está estável." },
    cloudy: { emoji: "⛅", title: "Céu parcialmente nublado", description: "A fazenda está bem, mas pede consistência." },
    rainy: { emoji: "🌧️", title: "Chuva de recuperação", description: "A rotina caiu um pouco, mas ainda há cultivo possível." },
    storm: { emoji: "⛈️", title: "Tempestade no campo", description: "Uma ação simples hoje já começa a recuperar o terreno." },
    golden: { emoji: "🌅", title: "Clima dourado", description: "Sua consistência gerou um ciclo muito forte." },
  } as const

  return map[runtime.weather]
}
