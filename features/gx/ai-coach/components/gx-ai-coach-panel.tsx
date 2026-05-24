import type {
  GXCoachInsight,
  GXCoachRecommendation,
  GXCoachRuntime,
  GXDailyBriefing,
} from "../shared/ai-coach-types"
import { resolveCoachPersona } from "../themes/coach-theme-copy"

export function GXAICoachPanel({
  runtime,
  insights,
  recommendations,
  briefing,
}: {
  runtime: GXCoachRuntime | null
  insights: GXCoachInsight[]
  recommendations: GXCoachRecommendation[]
  briefing: GXDailyBriefing | null
}) {
  const activeWorld = runtime?.active_world ?? briefing?.world_key ?? "classic"
  const persona = resolveCoachPersona(activeWorld)

  return (
    <section className="rounded-3xl border border-cyan-900/40 bg-gradient-to-br from-zinc-950 via-cyan-950 to-zinc-950 p-6 text-white">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="text-5xl">{persona.emoji}</div>

          <p className="mt-4 text-sm font-semibold uppercase tracking-wide text-cyan-300">
            AI Contextual Coach
          </p>

          <h2 className="mt-2 text-3xl font-black">
            {persona.name}
          </h2>

          <p className="mt-2 max-w-2xl text-cyan-100/70">
            Coach contextual do GX, adaptado ao mundo ativo, risco, hábito e retomada.
          </p>
        </div>

        <div className="rounded-2xl border border-cyan-500/20 bg-cyan-500/10 p-4">
          <div className="text-xs uppercase tracking-wide text-cyan-200">
            Prontidão
          </div>

          <div className="mt-1 text-3xl font-black">
            {runtime?.readiness_score ?? 0}%
          </div>

          <div className="mt-1 text-sm text-cyan-100/70">
            Risco {runtime?.risk_score ?? 0}%
          </div>
        </div>
      </div>

      {briefing && (
        <div className="mt-6 rounded-2xl border border-cyan-500/20 bg-cyan-500/10 p-4">
          <div className="text-sm uppercase tracking-wide text-cyan-200">
            Briefing do dia
          </div>

          <div className="mt-2 text-xl font-black">{briefing.title}</div>
          <p className="mt-2 text-sm text-cyan-100/80">{briefing.summary}</p>

          <div className="mt-4 rounded-xl bg-zinc-950/50 px-4 py-3 text-sm text-zinc-200">
            Foco: {briefing.focus_message}
            <br />
            Ação: {briefing.recommended_action}
          </div>
        </div>
      )}

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="space-y-3">
          <div className="text-sm font-semibold uppercase tracking-wide text-zinc-400">
            Insights
          </div>

          {insights.length === 0 && (
            <EmptyState text="Nenhum insight pendente." />
          )}

          {insights.map((insight) => (
            <CoachCard
              key={insight.id}
              title={insight.title}
              message={insight.message}
              meta={`${insight.insight_type} • ${insight.severity}`}
            />
          ))}
        </div>

        <div className="space-y-3">
          <div className="text-sm font-semibold uppercase tracking-wide text-zinc-400">
            Recomendações
          </div>

          {recommendations.length === 0 && (
            <EmptyState text="Nenhuma recomendação pendente." />
          )}

          {recommendations.map((recommendation) => (
            <CoachCard
              key={recommendation.id}
              title={recommendation.title}
              message={recommendation.description}
              meta={`${recommendation.estimated_effort} • ${recommendation.expected_impact}`}
            />
          ))}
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

function CoachCard({
  title,
  message,
  meta,
}: {
  title: string
  message: string
  meta: string
}) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-950/60 p-4">
      <div className="font-bold">{title}</div>
      <p className="mt-1 text-sm text-zinc-400">{message}</p>
      <div className="mt-2 text-xs uppercase tracking-wide text-zinc-500">
        {meta}
      </div>
    </div>
  )
}
