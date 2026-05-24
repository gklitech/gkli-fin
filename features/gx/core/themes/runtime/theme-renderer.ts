export function renderThemeMessage(
  theme: string,
  eventType: string
) {
  if (theme === "farm") {
    return "🌱 Sua fazenda continua evoluindo."
  }

  if (theme === "body") {
    return "🔥 Seu treino financeiro continua forte."
  }

  return "✨ Você continua evoluindo."
}