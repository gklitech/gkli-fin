import type { GXDailyStatus } from '../types'

type Props = {
  dailyStatus: GXDailyStatus[]
}

function getIntensityClass(gx: number) {
  if (gx >= 25) return 'gx-day-elite'
  if (gx >= 10) return 'gx-day-strong'
  if (gx >= 5) return 'gx-day-consistent'
  if (gx > 0) return 'gx-day-light'
  return 'gx-day-idle'
}

function formatDay(date: string) {
  const [year, month, day] = date.slice(0, 10).split('-')
  return `${day}/${month}/${year}`
}

export function GXConsistencyCalendar({ dailyStatus }: Props) {
  const map = new Map(dailyStatus.map((day) => [day.data.slice(0, 10), day]))
  const today = new Date()

  const formatLocalKey = (date: Date) => {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }

  const days = Array.from({ length: 30 }).map((_, index) => {
    const date = new Date(today)
    date.setDate(today.getDate() - (29 - index))
    const key = formatLocalKey(date)
    return map.get(key) ?? { data: key, gx_dia: 0, eventos: 0, status_emocional: 'neutro' as const }
  })

  const activeDays = days.filter((day) => day.gx_dia > 0).length
  const totalGX = days.reduce((sum, day) => sum + day.gx_dia, 0)

  return (
    <section className="gx-panel gx-calendar-panel">
      <div className="gx-panel-header">
        <div>
          <p className="gx-panel-eyebrow">Calendário GX</p>
          <h2>Consistência dos últimos 30 dias</h2>
        </div>
        <div className="gx-calendar-summary">
          <strong>{activeDays}</strong>
          <span>dias ativos</span>
        </div>
      </div>

      <p className="gx-panel-copy">O objetivo não é intensidade todos os dias. É presença recorrente.</p>

      <div className="gx-calendar-grid">
        {days.map((day) => (
          <div
            key={day.data}
            title={`${formatDay(day.data)} — ${day.gx_dia} GX`}
            className={`gx-calendar-day ${getIntensityClass(day.gx_dia)}`}
          >
            {day.gx_dia > 0 ? day.gx_dia : ''}
          </div>
        ))}
      </div>

      <div className="gx-calendar-footer">
        <span>Total: {totalGX} GX</span>
        <span className="gx-dot gx-day-light" />
        <span>cultivo</span>
        <span className="gx-dot gx-day-consistent" />
        <span>consistente</span>
        <span className="gx-dot gx-day-elite" />
        <span>colheita</span>
      </div>
    </section>
  )
}
