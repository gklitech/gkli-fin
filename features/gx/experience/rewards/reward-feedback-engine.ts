import type { GXExperienceRuntime, GXReward } from "@/features/gx/shared/gx-experience-types"
import { resolveGXThemeRuntime } from "@/features/gx/themes/runtime/theme-resolver"

export function buildRewardFeedback(reward: GXReward, runtime: GXExperienceRuntime) {
  const theme = resolveGXThemeRuntime(runtime.active_theme)
  const rendered = theme.renderReward(reward, runtime)
  return { ...rendered, xp: reward.xp, animation: reward.animation_key || "reward-pulse", shouldGlow: reward.xp > 0 }
}
