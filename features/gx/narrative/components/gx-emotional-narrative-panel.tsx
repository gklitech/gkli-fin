import type { GXNarrativeMemory, GXNarrativeRuntime } from "../shared/narrative-types"
import { resolveNarrativeHealth, selectFeaturedMemory } from "../engine/narrative-engine"
import { renderMemoryIcon, renderToneClass } from "../rendering/narrative-renderer"

export function GXEmotionalNarrativePanel({
  runtime,
  memories,
}: {
  runtime: GXNarrativeRuntime | null
  memories: GXNarrativeMemory[]
}) {
  const health = runtime
    ? resolveNarrativeHealth(runtime)
    : { score: 0, label: "Começando a jornada", tone: "calm" as const }

  const featured = selectFeaturedMemory(memories)

  return (
    <section className="rounded-3xl border border-purple-900/40 bg-gradient-to-br from-zinc-950 via-purple-950 to-zinc-950 p-6 text-white">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-purple-300">
            Emotional Narrative Engine
          </p>

          <h2 className="mt-2 text-3xl font-black">
            Sua jornada está sendo escrita
          </h2>

          <p className="mt-2 max-w-2xl text-purple-100/70">
            O GX registra marcos, retomadas e momentos importantes para transformar rotina financeira em história pessoal.
          </p>
        </div>

        <div className="rounded-2xl border border-purple-500/20 bg-purple-500/10 p-4">
          <div className="text-xs uppercase tracking-wide text-purple-200">
            Continuidade
          </div>

          <div className="mt-1 text-3xl font-black">
            {health.score}%
          </div>

          <div className="mt-1 text-sm text-purple-100/70">
            {health.label}
          </div>
        </div>
      </div>

      {featured && (
        <div className={`mt-6 rounded-2xl border p-4 ${renderToneClass(featured.emotional_tone)}`}>
          <div className="text-3xl">{renderMemoryIcon(featured)}</div>
          <div className="mt-2 font-black">{featured.title}</div>
          <p className="mt-1 text-sm opacity-80">{featured.description}</p>
        </div>
      )}

      <div className="mt-6 grid gap-4">
        {memories.length === 0 && (
          <div className="rounded-2xl border border-dashed border-purple-800/60 p-6 text-center text-purple-100/60">
            Nenhuma memória narrativa registrada ainda.
          </div>
        )}

        {memories.map((memory) => (
          <div
            key={memory.id}
            className="rounded-2xl border border-zinc-800 bg-zinc-950/60 p-4"
          >
            <div className="flex gap-3">
              <div className="text-2xl">{renderMemoryIcon(memory)}</div>

              <div>
                <div className="font-bold">{memory.title}</div>
                <p className="mt-1 text-sm text-zinc-400">{memory.description}</p>
                <div className="mt-2 text-xs uppercase tracking-wide text-zinc-500">
                  {memory.world_key} • {memory.memory_type}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
