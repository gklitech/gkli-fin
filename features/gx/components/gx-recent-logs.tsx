import { GX_EVENT_LABELS } from '../constants'
import type { GXLog, GXEventType } from '../types'

type Props = {
  logs: GXLog[]
}

export function GXRecentLogs({ logs }: Props) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Histórico</p>
      <h2 className="mt-2 text-lg font-medium text-slate-900">Eventos recentes</h2>

      <div className="mt-5 space-y-3">
        {logs.length === 0 ? (
          <p className="text-sm text-slate-500">Nenhum evento GX registrado ainda.</p>
        ) : (
          logs.map((log) => (
            <div key={log.id} className="flex items-center justify-between gap-4 rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3">
              <div>
                <p className="text-sm font-medium text-slate-900">{labelEvent(log.tipo)}</p>
                <p className="text-xs text-slate-500">{formatDateTime(log.created_at)}</p>
              </div>
              <div className="rounded-full bg-[#F6F1E8] px-3 py-1 text-sm font-medium text-[#556B4F]">
                +{log.pontos} GX
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  )
}

function labelEvent(tipo: string) {
  return GX_EVENT_LABELS[tipo as GXEventType] ?? tipo
}

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value))
}
