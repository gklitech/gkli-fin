import { formatDateShort, getEventLabel } from '../visual-utils'

export type GXEventListItem = {
  id: string
  tipo: string
  pontos: number
  created_at: string
  origem: string | null
}

type GXEventListProps = {
  events: GXEventListItem[]
}

export function GXEventList({ events }: GXEventListProps) {
  if (!events.length) {
    return null
  }

  return (
    <section className="rounded-3xl border border-[#E6DDCF] bg-[#FFFDF8] p-5 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#738A5E]">Histórico</p>
          <h2 className="mt-1 text-lg font-medium text-slate-900">Últimos movimentos GX</h2>
        </div>
      </div>

      <div className="mt-4 divide-y divide-[#EFE7DA]">
        {events.map((event) => (
          <div key={event.id} className="flex items-center justify-between gap-4 py-3">
            <div>
              <p className="text-sm font-medium text-slate-900">{getEventLabel(event.tipo)}</p>
              <p className="mt-1 text-xs text-slate-500">
                {formatDateShort(event.created_at)}{event.origem ? ` · ${event.origem}` : ''}
              </p>
            </div>
            <div className="rounded-full bg-[#F6F1E8] px-3 py-1 text-sm font-medium text-[#556B4F]">
              +{event.pontos} GX
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
