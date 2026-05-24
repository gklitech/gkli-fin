import type { GXBehaviorSnapshot } from '../types'

type Props = {
  snapshot: GXBehaviorSnapshot | null
}

function getInsight(snapshot: GXBehaviorSnapshot | null) {
  if (!snapshot) {
    return {
      icon: '🌱',
      title: 'Comece com um pequeno cultivo',
      message: 'Categorizar ou conciliar uma movimentação já será suficiente para iniciar sua jornada GX.',
      tone: 'neutral',
    }
  }

  switch (snapshot.leitura_comportamental) {
    case 'risco_queda':
      return {
        icon: '🍂',
        title: 'Seu ritmo pediu cuidado',
        message: 'Uma pequena ação hoje já ajuda a retomar a sequência sem pressão e sem culpa.',
        tone: 'alert',
      }
    case 'consistencia_forte':
      return {
        icon: '🌳',
        title: 'Sua rotina está criando raiz',
        message: 'A sequência atual mostra disciplina real. Mantenha o ritmo com ações simples e constantes.',
        tone: 'strong',
      }
    case 'ritmo_em_crescimento':
      return {
        icon: '🌿',
        title: 'O mês está ganhando forma',
        message: 'Você já criou presença suficiente para transformar organização em hábito.',
        tone: 'consistent',
      }
    case 'primeiros_passos':
      return {
        icon: '🪴',
        title: 'Primeiros sinais de evolução',
        message: 'O GX já começou a registrar seu progresso. Agora o jogo é consistência leve.',
        tone: 'neutral',
      }
    default:
      return {
        icon: '🌾',
        title: 'Sua jornada ainda está em branco',
        message: 'Quando o FIN começar a emitir eventos, o GX vai transformar uso real em evolução visual.',
        tone: 'neutral',
      }
  }
}

function formatFaixa(value?: string) {
  if (!value) return 'inicial'
  return value.replaceAll('_', ' ')
}

export function GXBehaviorInsight({ snapshot }: Props) {
  const insight = getInsight(snapshot)

  return (
    <section className={`gx-panel gx-insight-panel gx-insight-${insight.tone}`}>
      <div className="gx-panel-header">
        <div>
          <p className="gx-panel-eyebrow">Leitura GX</p>
          <h2>{insight.title}</h2>
        </div>
        <div className="gx-panel-icon">{insight.icon}</div>
      </div>

      <p className="gx-panel-copy">{insight.message}</p>

      <div className="gx-mini-metrics">
        <div>
          <span>Dias ativos</span>
          <strong>{snapshot?.dias_ativos_mes ?? 0}</strong>
        </div>
        <div>
          <span>Eventos</span>
          <strong>{snapshot?.eventos_mes ?? 0}</strong>
        </div>
        <div>
          <span>Faixa</span>
          <strong>{formatFaixa(snapshot?.faixa_consistencia)}</strong>
        </div>
      </div>
    </section>
  )
}
