import type {
  GXAdaptiveMission,
  GXAdaptiveRuntime,
  GXEvolutionPoint,
  GXLongTermMemory,
} from "../shared/adaptive-types"
import { describeBehaviorProfile } from "../profile/behavioral-profile-engine"
import { buildCoachMemoryMessage } from "../coach/coach-memory-engine"
import { calculateEvolutionTrend } from "../evolution/evolution-graph-engine"

export function GXAdaptiveIntelligencePanel({
  runtime,
  missions,
  memories,
  evolution,
}: {
  runtime: GXAdaptiveRuntime | null
  missions: GXAdaptiveMission[]
  memories: GXLongTermMemory[]
  evolution: GXEvolutionPoint[]
}) {
  const profile = runtime?.behavior_profile ?? "explorer"
  const trend = calculateEvolutionTrend(evolution)
  const coachMemory = buildCoachMemoryMessage({
    profile,
    world: evolution[0]?.active_world ?? "classic",
    memoryCount: memories.length,
  })

  return (
    <section className="rounded-3xl border border-indigo-900/40 bg-gradient-to-br from-zinc-950 via-indigo-950 to-zinc-950 p-6 text-white">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-indigo-300">
            GX Adaptive Intelligence
          </p>

          <h2 className="mt-2 text-3xl font-black">
            Perfil {profile}
          </h2>

          <p className="mt-2 max-w-2xl text-indigo-100/70">
            {describeBehaviorProfile(profile)}
          </p>
        </div>

        <div className="rounded-2xl border border-indigo-500/20 bg-indigo-500/10 p-4">
          <div className="text-xs uppercase tracking-wide text-indigo-200">
            Confiança
          </div>

          <div className="mt-1 text-3xl font-black">
            {runtime?.confidence_score ?? 0}%
          </div>

          <div className="mt-1 text-sm text-indigo-100/70">
            Tendência: {trend.trend}
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-indigo-500/20 bg-indigo-500/10 p-4">
        <div className="font-bold">Memória do Coach</div>
        <p className="mt-2 text-sm text-indigo-100/80">{coachMemory}</p>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div>
          <div className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-400">
            Missões Adaptativas
          </div>

          <div className="space-y-3">
            {missions.length === 0 && <EmptyState text="Nenhuma missão adaptativa pendente." />}

            {missions.map((mission) => (
              <Card
                key={mission.id}
                title={mission.title}
                description={mission.description}
                meta={`${mission.difficulty} • ${mission.xp_reward} XP`}
              />
            ))}
          </div>
        </div>

        <div>
          <div className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-400">
            Memórias Longas
          </div>

          <div className="space-y-3">
            {memories.length === 0 && <EmptyState text="Nenhuma memória longa registrada." />}

            {memories.map((memory) => (
              <Card
                key={memory.id}
                title={memory.title}
                description={memory.description}
                meta={`${memory.memory_type} • observado ${memory.times_observed}x`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-zinc-700 p-6 text-center text-zinc-500">
      {text}
    </div>
  )
}

function Card({
  title,
  description,
  meta,
}: {
  title: string
  description: string
  meta: string
}) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-950/60 p-4">
      <div className="font-bold">{title}</div>
      <p className="mt-1 text-sm text-zinc-400">{description}</p>
      <div className="mt-2 text-xs uppercase tracking-wide text-zinc-500">
        {meta}
      </div>
    </div>
  )
}
