import type { GXBodyRuntime } from "../shared/body-types"
import { renderBodyExperience } from "../rendering/body-experience-renderer"

export function GXBodyWorldPanel({ runtime }: { runtime: GXBodyRuntime }) {
  const body = renderBodyExperience(runtime)

  return (
    <section className="overflow-hidden rounded-3xl border border-orange-900/40 bg-gradient-to-br from-zinc-950 via-orange-950 to-red-950 p-6 text-white">
      <div className="text-5xl">{body.header.emoji}</div>

      <p className="mt-4 text-sm font-semibold uppercase tracking-wide text-orange-300">
        Body Experience
      </p>

      <h2 className="mt-2 text-3xl font-black">
        {body.header.title}
      </h2>

      <p className="mt-2 max-w-2xl text-orange-100/70">
        {body.header.subtitle}
      </p>

      <div className="mt-6 rounded-2xl border border-orange-800/50 bg-zinc-950/50 p-4">
        <div className="font-bold">
          Coach GX
        </div>

        <p className="mt-2 text-sm text-zinc-300">
          {body.coach.message}
        </p>
      </div>
    </section>
  )
}
