import type { GXExperienceRuntime, GXReward } from "@/features/gx/shared/gx-experience-types"
import { buildRewardFeedback } from "@/features/gx/experience/rewards/reward-feedback-engine"

export function GXRewardsPanel({ rewards, runtime }: { rewards: GXReward[]; runtime: GXExperienceRuntime }) {
  return (
    <div className="rounded-3xl border border-zinc-800 bg-zinc-950 p-6 text-white">
      <p className="text-sm font-semibold uppercase tracking-wide text-yellow-400">Microvitórias</p>
      <h3 className="mt-2 text-2xl font-black">Recompensas recentes</h3>
      <div className="mt-6 space-y-3">
        {rewards.length === 0 && <div className="rounded-2xl border border-dashed border-zinc-800 p-6 text-center text-zinc-500">Nenhuma recompensa recente.</div>}
        {rewards.map((reward, index) => {
          const feedback = buildRewardFeedback(reward, runtime)
          return <div key={reward.id ?? index} className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4"><div className="flex items-center justify-between gap-3"><div><div className="font-bold">{feedback.emoji} {feedback.title}</div><div className="mt-1 text-sm text-zinc-400">{feedback.message}</div></div><div className="rounded-xl bg-emerald-500/10 px-3 py-2 font-black text-emerald-300">+{feedback.xp}</div></div></div>
        })}
      </div>
    </div>
  )
}
