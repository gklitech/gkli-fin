import type { GXLog } from '../types'

type Props = {
  logs: GXLog[]
}

function formatEventType(tipo: string) {
  const labels: Record<string, string> = {
    movimentacao_categorizada: 'Movimentação categorizada',
    conciliacao_realizada: 'Conciliação realizada',
    conta_paga_confirmada: 'Conta paga confirmada',
    orcamento_criado: 'Orçamento criado',
    orcamento_revisado: 'Orçamento revisado',
    mes_fechado: 'Mês fechado',
    pendencias_zeradas: 'Pendências zeradas',
  }

  return labels[tipo] ?? tipo.replaceAll('_', ' ')
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value))
}

function eventIcon(tipo: string) {
  if (tipo.includes('conciliacao')) return '🤝'
  if (tipo.includes('fechado')) return '🌾'
  if (tipo.includes('orcamento')) return '📋'
  if (tipo.includes('paga')) return '✓'
  return '🌱'
}

export function GXEventHistory({ logs }: Props) {
  if (!logs.length) {
    return (
      <section className="gx-panel gx-history-panel">
        <p className="gx-panel-eyebrow">Histórico GX</p>
        <div className="gx-empty-soft gx-empty-large">
          <span>🪴</span>
          <h2>Nada registrado ainda</h2>
          <p>Assim que você categorizar, conciliar ou fechar um mês, sua evolução aparece aqui.</p>
        </div>
      </section>
    )
  }

  return (
    <section className="gx-panel gx-history-panel">
      <p className="gx-panel-eyebrow">Histórico GX</p>
      <h2>Últimos movimentos</h2>

      <div className="gx-timeline">
        {logs.map((log) => (
          <article key={log.id} className="gx-timeline-item">
            <div className="gx-timeline-icon">{eventIcon(log.tipo)}</div>
            <div>
              <h3>{formatEventType(log.tipo)}</h3>
              <p>{formatDate(log.created_at)}</p>
            </div>
            <strong>+{log.pontos} GX</strong>
          </article>
        ))}
      </div>
    </section>
  )
}
