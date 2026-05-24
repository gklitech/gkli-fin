import type { GXBehaviorSnapshot, GXDailyStatus, GXLog, GXProfile } from '../types'

type Props = {
  profile: GXProfile | null
  dailyStatus: GXDailyStatus[]
  snapshot: GXBehaviorSnapshot | null
  logs: GXLog[]
}

function sumGX(days: GXDailyStatus[], count: number) {
  return days.slice(0, count).reduce((total, day) => total + Number(day.gx_dia ?? 0), 0)
}

function getCompanion(profile: GXProfile | null, dailyStatus: GXDailyStatus[], snapshot: GXBehaviorSnapshot | null, logs: GXLog[]) {
  const streak = profile?.streak_atual ?? 0
  const gx7 = sumGX(dailyStatus, 7)
  const gxPrev7 = dailyStatus.slice(7, 14).reduce((total, day) => total + Number(day.gx_dia ?? 0), 0)
  const gxMonth = snapshot?.gx_mes ?? sumGX(dailyStatus, 30)
  const lastAction = logs[0]

  if (!profile || profile.gx_total === 0) {
    return {
      icon: '🌱',
      title: 'Estou pronta para acompanhar seu cultivo',
      message: 'Quando o FIN registrar as primeiras ações, eu transformo o uso real em sinais de evolução.',
      memory: 'Sua história GX ainda está em branco.',
      tendency: 'em preparo',
    }
  }

  if (streak >= 14) {
    return {
      icon: '🌳',
      title: 'Sua consistência já criou raiz',
      message: 'A sequência atual mostra uma rotina financeira madura. O melhor agora é preservar o ritmo sem exagero.',
      memory: `Maior sequência registrada: ${profile.maior_streak ?? streak} dia(s).`,
      tendency: gx7 >= gxPrev7 ? 'subindo' : 'estável',
    }
  }

  if (gx7 > gxPrev7 && gx7 > 0) {
    return {
      icon: '☀️',
      title: 'Seu cultivo acelerou nos últimos dias',
      message: 'A comparação com a semana anterior mostra retomada. Pequenas ações estão fazendo diferença.',
      memory: lastAction ? `Último sinal: ${lastAction.tipo.replaceAll('_', ' ')} (+${lastAction.pontos} GX).` : `Você já somou ${gxMonth} GX neste mês.`,
      tendency: 'subindo',
    }
  }

  if (gx7 === 0) {
    return {
      icon: '🍂',
      title: 'Seu cultivo está em repouso',
      message: 'Sem cobrança: uma única categorização ou conciliação já recoloca a fazenda em movimento.',
      memory: `GX acumulado até aqui: ${profile.gx_total}.`,
      tendency: 'pausado',
    }
  }

  return {
    icon: '🌿',
    title: 'Seu ritmo está estável',
    message: 'A evolução está acontecendo em camadas. O segredo agora é manter presença, não intensidade.',
    memory: `Você registrou ${gx7} GX nos últimos 7 dias.`,
    tendency: gx7 < gxPrev7 ? 'desacelerando' : 'estável',
  }
}

export function GXCompanionPanel({ profile, dailyStatus, snapshot, logs }: Props) {
  const companion = getCompanion(profile, dailyStatus, snapshot, logs)

  return (
    <section className="gx-panel gx-p2-companion">
      <div className="gx-p2-companion-orb">{companion.icon}</div>
      <div>
        <p className="gx-panel-eyebrow">Companion GX</p>
        <h2>{companion.title}</h2>
        <p className="gx-panel-copy">{companion.message}</p>
      </div>
      <div className="gx-p2-companion-footer">
        <div>
          <span>Memória recente</span>
          <strong>{companion.memory}</strong>
        </div>
        <div>
          <span>Tendência</span>
          <strong>{companion.tendency}</strong>
        </div>
      </div>
    </section>
  )
}
