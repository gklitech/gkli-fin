import type { GXFarmRuntime } from "../shared/farm-types"
import { renderFarmExperience } from "../rendering/farm-experience-renderer"

export function GXFarmWorldPanel({ runtime }: { runtime: GXFarmRuntime }) {
  const farm = renderFarmExperience(runtime)

  return (
    <section className="overflow-hidden rounded-3xl border border-emerald-900/40 bg-gradient-to-br from-emerald-950 via-zinc-950 to-lime-950 p-6 text-white">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="text-5xl">{farm.header.emoji}</div>
          <p className="mt-4 text-sm font-semibold uppercase tracking-wide text-emerald-300">
            Farm Experience
          </p>
          <h2 className="mt-2 text-3xl font-black">{farm.header.title}</h2>
          <p className="mt-2 max-w-2xl text-emerald-100/70">{farm.header.subtitle}</p>
        </div>

        <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-4">
          <div className="text-xs uppercase tracking-wide text-emerald-200">Vitalidade</div>
          <div className="mt-1 text-3xl font-black">{farm.status.vitality}%</div>
          <div className="mt-1 text-sm text-emerald-100/70">{farm.status.label}</div>
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-4">
        <FarmStat label="Plantação" value={farm.fields.cropStage} />
        <FarmStat label="Campo" value={`Nível ${farm.fields.fieldLevel}`} />
        <FarmStat label="Celeiro" value={`Nível ${farm.fields.barnLevel}`} />
        <FarmStat label="Lago" value={`Nível ${farm.fields.lakeLevel}`} />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-emerald-800/50 bg-zinc-950/50 p-4">
          <div className="text-3xl">{farm.weather.emoji}</div>
          <div className="mt-2 font-bold">{farm.weather.title}</div>
          <p className="mt-1 text-sm text-zinc-400">{farm.weather.description}</p>
        </div>

        <div className="rounded-2xl border border-emerald-800/50 bg-zinc-950/50 p-4">
          <div className="font-bold">Companion Rural</div>
          <p className="mt-2 text-sm text-zinc-300">{farm.companion.message}</p>
          <div className="mt-3 rounded-xl bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200">
            Próxima ação: {farm.nextAction}
          </div>
        </div>
      </div>
    </section>
  )
}

function FarmStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-emerald-800/50 bg-zinc-950/50 p-4">
      <div className="text-xs uppercase tracking-wide text-emerald-200/70">{label}</div>
      <div className="mt-1 font-black">{value}</div>
    </div>
  )
}
