import type { GXExperienceRuntime, GXReward, GXTimelineEvent } from "@/features/gx/shared/gx-experience-types"
import { resolveGXThemeRuntime } from "@/features/gx/themes/runtime/theme-resolver"
import { buildAdaptiveRecommendation } from "@/features/gx/experience/adaptive/adaptive-experience-engine"
import { buildCompanion } from "@/features/gx/experience/companion/live-companion-engine"
import { buildEnvironment } from "@/features/gx/experience/environment/environment-engine"
import { calculateExperienceHealth } from "@/features/gx/analytics/experience-analytics-engine"
import { GXLevelPanel } from "./components/gx-level-panel"
import { GXStreakPanel } from "./components/gx-streak-panel"
import { GXCompanionPanel } from "./components/gx-companion-panel"
import { GXEnvironmentPanel } from "./components/gx-environment-panel"
import { GXTimelinePanel } from "./components/gx-timeline-panel"
import { GXRewardsPanel } from "./components/gx-rewards-panel"
import { GXMissionsPanel } from "./components/gx-missions-panel"
import { GXMobileQuickBar } from "../mobile/gx-mobile-quick-bar"

type Props = { runtime: GXExperienceRuntime; rewards: GXReward[]; timeline: GXTimelineEvent[] }

export function GXExperienceDashboard({ runtime, rewards, timeline }: Props) {
  const theme = resolveGXThemeRuntime(runtime.active_theme)
  const companion = buildCompanion(runtime)
  const environment = buildEnvironment(runtime)
  const adaptive = buildAdaptiveRecommendation(runtime)
  const health = calculateExperienceHealth(runtime)

  return (
    <div className="space-y-6 pb-24">
      <section className="relative overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-950 p-8 text-white">
        <div className="absolute right-0 top-0 h-60 w-60 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="inline-flex rounded-full border border-emerald-500/20 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-300">{theme.copy.title}</div>
            <h1 className="mt-4 text-4xl font-black tracking-tight">GX Experience Platform</h1>
            <p className="mt-2 max-w-2xl text-zinc-400">{theme.copy.subtitle}</p>
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <MiniStat label="Nível" value={runtime.current_level} />
            <MiniStat label="XP" value={runtime.total_xp} />
            <MiniStat label="Streak" value={runtime.current_streak} />
            <MiniStat label="Saúde" value={`${health.score}%`} />
          </div>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-8">
          <GXLevelPanel runtime={runtime} />
          <div className="grid gap-6 md:grid-cols-2">
            <GXStreakPanel runtime={runtime} />
            <GXEnvironmentPanel environment={environment} />
          </div>
          <GXTimelinePanel events={timeline} />
        </div>
        <div className="space-y-6 xl:col-span-4">
          <GXCompanionPanel companion={companion} />
          <GXMissionsPanel recommendation={adaptive} />
          <GXRewardsPanel rewards={rewards} runtime={runtime} />
        </div>
      </div>
      <GXMobileQuickBar runtime={runtime} companion={companion} />
    </div>
  )
}

function MiniStat({ label, value }: { label: string; value: string | number }) {
  return <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4"><div className="text-xs uppercase tracking-wide text-zinc-500">{label}</div><div className="mt-2 text-2xl font-black text-white">{value}</div></div>
}
