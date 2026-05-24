import type { GXLog, GXP3TimelineEvent } from '../types'

type Props = {
  timeline: GXP3TimelineEvent[]
  logs: GXLog[]
}

const FALLBACK_LABELS: Record<string, { title: string; icon: string }> = {
  movimentacao_categorizada: { title: 'Cultivo registrado', icon: '🌱' },
  conciliacao_realizada: { title: 'Solo alinhado', icon: '🤝' },
  conta_paga_confirmada: { title: 'Ciclo cuidado', icon: '💧' },
  orcamento_criado: { title: 'Terreno planejado', icon: '🧭' },
  orcamento_revisado: { title: 'Cultivo ajustado', icon: '🌿' },
  mes_fechado: { title: 'Colheita concluída', icon: '🌾' },
  pendencias_zeradas: { title: 'Campo limpo', icon: '☀️' },
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' }).format(new Date(value))
}

function fallbackFromLogs(logs: GXLog[]): GXP3TimelineEvent[] {
  return logs.slice(0, 6).map((log) => {
    const label = FALLBACK_LABELS[log.tipo] ?? { title: log.tipo.replaceAll('_', ' '), icon: '🌿' }
    return {
      id: log.id,
      user_id: '',
      carteira_id: null,
      data: log.created_at,
      tipo: log.tipo,
      titulo: label.title,
      descricao: `+${log.pontos} GX registrados na sua evolução.`,
      icon_key: label.icon,
      intensidade: Math.max(1, Math.min(5, Math.ceil(log.pontos / 5))),
      created_at: log.created_at,
    }
  })
}

export function GXP3EmotionalTimeline({ timeline, logs }: Props) {
  const items = timeline.length > 0 ? timeline : fallbackFromLogs(logs)

  return (
    <section className="gx-panel gx-p3-timeline">
      <div className="gx-panel-header">
        <div>
          <p className="gx-panel-eyebrow">Linha do tempo emocional</p>
          <h2>Marcas do seu cultivo</h2>
          <p className="gx-panel-copy">A evolução fica registrada como narrativa, não só como histórico operacional.</p>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="gx-empty-soft">
          <span>🌱</span>
          <p>Assim que o FIN registrar ações, sua linha do tempo começa a ganhar vida.</p>
        </div>
      ) : (
        <div className="gx-p3-timeline-list">
          {items.map((item) => (
            <article key={item.id} className="gx-p3-timeline-item">
              <div className="gx-p3-timeline-icon">{item.icon_key}</div>
              <div>
                <span>{formatDate(item.data)}</span>
                <h3>{item.titulo}</h3>
                <p>{item.descricao}</p>
              </div>
              <strong>nível {item.intensidade}</strong>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
