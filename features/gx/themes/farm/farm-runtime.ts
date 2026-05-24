import type { GXThemeRuntime } from "@/features/gx/themes/runtime/gx-theme-contract"

export const farmThemeRuntime: GXThemeRuntime = {
  key: "farm",
  copy: {
    title: "Fazenda GX",
    subtitle: "Cultive sua rotina financeira um dia por vez.",
    companionName: "Guardião da Fazenda",
    environmentLabel: "Campo de Consistência",
  },
  renderReward: (reward) => ({
    title: reward.reward_label || "Sua fazenda prosperou",
    message: reward.reward_message || `Você cultivou mais ${reward.xp} GX na sua rotina.`,
    emoji: "🌱",
    tone: "celebration",
  }),
  renderCompanion: (runtime) => {
    if (runtime.mood === "alert") return { title: "A fazenda precisa de cuidado", message: "Uma pequena ação hoje já ajuda a recuperar o ritmo.", emoji: "🌧️", tone: "warning" }
    if (runtime.current_streak >= 7) return { title: "Safra em crescimento", message: `Você mantém ${runtime.current_streak} dias de cultivo financeiro.`, emoji: "🌾", tone: "positive" }
    return { title: "Vamos cuidar do campo hoje?", message: "Uma ação simples já mantém sua rotina viva.", emoji: "🌿", tone: "calm" }
  },
  renderTimeline: (event) => ({ title: event.title, message: event.description || "Mais um registro da sua jornada de cultivo.", emoji: "📜", tone: "positive" }),
  renderEnvironment: (runtime) => ({
    title: "Clima da Fazenda",
    message: `Consistência atual: ${runtime.consistency_score}%.`,
    emoji: runtime.consistency_score >= 70 ? "☀️" : runtime.consistency_score >= 35 ? "⛅" : "🌧️",
    tone: runtime.consistency_score >= 50 ? "positive" : "warning",
  }),
}
