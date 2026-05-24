type Recommendation = { title: string; message: string; missionSize: string }

export function GXMissionsPanel({ recommendation }: { recommendation: Recommendation }) {
  return (
    <div className="rounded-3xl border border-zinc-800 bg-zinc-950 p-6 text-white">
      <p className="text-sm font-semibold uppercase tracking-wide text-blue-400">Missão adaptativa</p>
      <h3 className="mt-2 text-2xl font-black">{recommendation.title}</h3>
      <p className="mt-2 text-zinc-400">{recommendation.message}</p>
      <div className="mt-5 rounded-2xl border border-blue-500/20 bg-blue-500/10 p-4 text-sm text-blue-200">Intensidade sugerida: <b>{recommendation.missionSize}</b></div>
    </div>
  )
}
