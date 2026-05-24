import type { GXExperienceRuntime, GXReward, GXThemeKey, GXTimelineEvent } from "@/features/gx/shared/gx-experience-types"

export type GXRenderedMessage = {
  title: string
  message: string
  emoji: string
  tone: "calm" | "positive" | "warning" | "celebration" | "discipline"
}

export type GXThemeRuntime = {
  key: GXThemeKey
  copy: {
    title: string
    subtitle: string
    companionName: string
    environmentLabel: string
  }
  renderReward: (reward: GXReward, runtime: GXExperienceRuntime) => GXRenderedMessage
  renderCompanion: (runtime: GXExperienceRuntime) => GXRenderedMessage
  renderTimeline: (event: GXTimelineEvent) => GXRenderedMessage
  renderEnvironment: (runtime: GXExperienceRuntime) => GXRenderedMessage
}
