import type { GXTimelineEvent } from "@/features/gx/shared/gx-experience-types"
import { buildTimelineNarrative } from "@/features/gx/experience/timeline/live-timeline-engine"

export function GXTimelinePanel({ events }: { events: GXTimelineEvent[] }) {
  return (
    <div className="rounded-3xl border border-zinc-800 bg-zinc-950 p-6 text-white">
      <p className="text-sm font-semibold uppercase tracking-wide text-purple-400">Jornada</p>
      <h3 className="mt-2 text-2xl font-black">Timeline emocional</h3>
      <div className="mt-6 space-y-4">
        {events.length === 0 && <div className="rounded-2xl border border-dashed border-zinc-800 p-6 text-center text-zinc-500">A jornada emocional ainda não começou.</div>}
        {events.map((event, index) => <div key={event.id ?? index} className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4"><div className="font-bold">{event.title}</div><div className="mt-1 text-sm text-zinc-400">{buildTimelineNarrative(event)}</div></div>)}
      </div>
    </div>
  )
}
