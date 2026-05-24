import type { GXThemeRuntime } from "@/features/gx/themes/runtime/gx-theme-contract"

export const classicThemeRuntime: GXThemeRuntime = {
  key: "classic",
  copy: {
    title: "GX Classic",
    subtitle: "Evolução financeira com clareza e consistência.",
    companionName: "Assistente GX",
    environmentLabel: "Painel de Evolução",
  },
  renderReward: (reward) => ({
    title: reward.reward_label || "Progresso registrado",
    message: reward.reward_message || `Você evoluiu ${reward.xp} GX.`,
    emoji: "✨",
    tone: "celebration",
  }),
  renderCompanion: (runtime) => ({
    title: "Sua rotina financeira",
    message: runtime.current_streak > 0 ? `Você está com ${runtime.current_streak} dias de sequência.` : "Comece com uma ação simples hoje.",
    emoji: "🤝",
    tone: "positive",
  }),
  renderTimeline: (event) => ({
    title: event.title,
    message: event.description || "Evento registrado na sua evolução.",
    emoji: "🗂️",
    tone: "positive",
  }),
  renderEnvironment: (runtime) => ({
    title: "Status da Jornada",
    message: `Consistência: ${runtime.consistency_score}%.`,
    emoji: "📊",
    tone: runtime.consistency_score >= 50 ? "positive" : "warning",
  }),
}
