import type { GXRecentEvent } from '../types'

type Props = {
  events?: GXRecentEvent[]
}

export function GXRecentEvents({ events = [] }: Props) {
  if (!events.length) {
    return (
      <section className="gx-panel">
        <div className="gx-panel-header">
          <div>
            <p className="gx-panel-eyebrow">Eventos recentes</p>
            <h3>Nada registrado ainda</h3>
          </div>
        </div>
        <p className="gx-panel-copy">Assim que as ações do FIN gerarem GX, elas aparecem aqui.</p>
      </section>
    )
  }

  return (
    <section className="gx-panel">
      <div className="gx-panel-header">
        <div>
          <p className="gx-panel-eyebrow">Eventos recentes</p>
          <h3>Últimos movimentos</h3>
        </div>
      </div>

      <div className="gx-event-list">
        {events.slice(0, 6).map((event) => (
          <article key={event.id} className="gx-event-item">
            <div>
              <strong>{event.tipo}</strong>
              <p>{event.origem ?? 'fin'}</p>
            </div>
            <span>+{event.pontos ?? 0} GX</span>
          </article>
        ))}
      </div>
    </section>
  )
}

export { GXRecentEvents as GxRecentEvents }
