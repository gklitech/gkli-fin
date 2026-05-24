import type { GXThemeRuntime } from "@/features/gx/themes/runtime/gx-theme-contract"

export const bodyThemeRuntime: GXThemeRuntime = {
  key: "body",
  copy: {
    title: "Body GX",
    subtitle: "Treine disciplina financeira com consistência.",
    companionName: "Coach GX",
    environmentLabel: "Academia Financeira",
  },
  renderReward: (reward) => ({
    title: reward.reward_label || "Treino financeiro concluído",
    message: reward.reward_message || `Você ganhou ${reward.xp} XP de disciplina.`,
    emoji: "💪",
    tone: "celebration",
  }),
  renderCompanion: (runtime) => {
    if (runtime.mood === "alert") return { title: "Hora de retomar o treino", message: "Sem culpa. Uma repetição financeira hoje já recoloca você no ritmo.", emoji: "🧘", tone: "warning" }
    if (runtime.current_streak >= 7) return { title: "Sequência forte", message: `${runtime.current_streak} dias de treino financeiro. O shape da disciplina está vindo.`, emoji: "🔥", tone: "discipline" }
    return { title: "Treino leve de hoje", message: "Faça uma ação pequena e mantenha o corpo financeiro em movimento.", emoji: "🏋️", tone: "positive" }
  },
  renderTimeline: (event) => ({ title: event.title, message: event.description || "Mais uma repetição registrada na sua jornada.", emoji: "📈", tone: "discipline" }),
  renderEnvironment: (runtime) => ({
    title: "Intensidade do Treino",
    message: `Momentum atual: ${runtime.momentum_score}%.`,
    emoji: runtime.momentum_score >= 70 ? "🔥" : runtime.momentum_score >= 35 ? "⚡" : "🧊",
    tone: runtime.momentum_score >= 50 ? "discipline" : "warning",
  }),
}
