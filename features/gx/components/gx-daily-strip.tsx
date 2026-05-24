import type { GXDailyStatus } from '../types'

type Props = {
  dailyStatus: GXDailyStatus[]
}

export function GXDailyStrip({ dailyStatus }: Props) {
  const days = [...dailyStatus].reverse()

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Últimos 7 dias</p>
          <h2 className="mt-2 text-lg font-medium text-slate-900">Ritmo de consistência</h2>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-7 gap-2">
        {days.length === 0 ? (
          <p className="col-span-7 text-sm text-slate-500">Ainda não há eventos GX registrados.</p>
        ) : (
          days.map((day) => (
            <div key={day.data} className="rounded-2xl border border-slate-100 bg-slate-50 p-3 text-center">
              <p className="text-[11px] text-slate-400">{formatShortDate(day.data)}</p>
              <p className="mt-2 text-lg font-medium text-slate-900">{day.gx_dia}</p>
              <p className="mt-1 text-[11px] text-slate-500">{labelStatus(day.status_emocional)}</p>
            </div>
          ))
        )}
      </div>
    </section>
  )
}

function formatShortDate(value: string) {
  const date = new Date(`${value}T00:00:00`)
  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' }).format(date)
}

function labelStatus(value: GXDailyStatus['status_emocional']) {
  if (value === 'forte') return 'forte'
  if (value === 'consistente') return 'ativo'
  if (value === 'alerta') return 'alerta'
  return 'neutro'
}
