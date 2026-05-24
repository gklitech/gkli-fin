import { GXMobileFAB } from "@/features/gx/mobile/components/gx-mobile-fab"

export function GXUnifiedDashboard(props: any) {
  return (
    <div className="space-y-6 pb-24">
      <section className="rounded-3xl border border-zinc-800 bg-zinc-950 p-8 text-white">
        <div className="text-sm uppercase tracking-wide text-cyan-300">
          GX Platform
        </div>

        <h1 className="mt-3 text-4xl font-black">
          Experiência GX integrada
        </h1>

        <p className="mt-3 max-w-2xl text-zinc-400">
          Farm, Body, Narrative, Immersive e AI Coach funcionando no mesmo cockpit.
        </p>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Farm Experience" description="Cultivo financeiro emocional." />
        <Card title="Body Experience" description="Disciplina financeira e treino." />
        <Card title="AI Coach" description="Coach contextual GX." />
      </div>

      <GXMobileFAB />
    </div>
  )
}

function Card({
  title,
  description,
}: {
  title: string
  description: string
}) {
  return (
    <div className="rounded-3xl border border-zinc-800 bg-zinc-950 p-6 text-white">
      <div className="text-xl font-black">{title}</div>
      <p className="mt-2 text-sm text-zinc-400">{description}</p>
    </div>
  )
}
