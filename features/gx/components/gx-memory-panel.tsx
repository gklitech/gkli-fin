import type { GXMemorySnapshot } from '../types'

type Props = {
  memory: GXMemorySnapshot
}

function tendencyIcon(tendency: GXMemorySnapshot['tendency']) {
  if (tendency === 'subindo') return '↗'
  if (tendency === 'caindo') return '↘'
  return '→'
}

export function GXMemoryPanel({ memory }: Props) {
  return (
    <section className={`gx-panel gx-memory-panel gx-memory-${memory.tendency}`}>
      <div className="gx-panel-header">
        <div>
          <p className="gx-panel-eyebrow">Memória GX</p>
          <h2>{memory.memoryTitle}</h2>
        </div>
        <div className="gx-memory-trend" aria-label={memory.tendencyLabel}>
          {tendencyIcon(memory.tendency)}
        </div>
      </div>

      <p className="gx-panel-copy">{memory.memoryMessage}</p>

      <div className="gx-memory-grid">
        <div>
          <span>Últimos 7 dias</span>
          <strong>{memory.gxLast7Days} GX</strong>
        </div>
        <div>
          <span>Dias ativos</span>
          <strong>{memory.activeDaysLast7Days}/7</strong>
        </div>
        <div>
          <span>Melhor safra</span>
          <strong>{memory.bestStreak}d</strong>
        </div>
        <div>
          <span>Tendência</span>
          <strong>{memory.tendencyLabel}</strong>
        </div>
      </div>
    </section>
  )
}
