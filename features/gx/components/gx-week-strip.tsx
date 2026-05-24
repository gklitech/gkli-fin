import type { GXDailyStatus } from '../types'

const DAY_LABELS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

type Props = {
  dailyStatus: GXDailyStatus[]
}

export function GXWeekStrip({ dailyStatus }: Props) {
  const byDate = new Map(dailyStatus.map((item) => [item.data, item]))

  const days = Array.from({ length: 7 }).map((_, index) => {
    const date = new Date()
    date.setDate(date.getDate() - (6 - index))
    const iso = date.toISOString().slice(0, 10)
    return {
      iso,
      label: DAY_LABELS[date.getDay()],
      status: byDate.get(iso),
    }
  })

  return (
    <div className="rounded-3xl border border-[#E6DDCF] bg-[#FFFDF8] p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#738A5E]">Ritmo semanal</p>
          <h3 className="mt-1 text-base font-medium text-slate-900">Últimos 7 dias</h3>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2">
        {days.map((day) => {
          const gx = day.status?.gx_dia ?? 0
          const active = gx > 0

          return (
            <div key={day.iso} className="rounded-2xl bg-[#F6F1E8] p-3 text-center">
              <p className="text-[11px] text-slate-500">{day.label}</p>
              <div className={`mx-auto mt-2 h-8 w-8 rounded-full ${active ? 'bg-[#738A5E]' : 'bg-[#E6DDCF]'}`} />
              <p className="mt-2 text-xs font-medium text-slate-700">{gx}</p>
            </div>
          )
        })}
      </div>
    </div>
  )
}
