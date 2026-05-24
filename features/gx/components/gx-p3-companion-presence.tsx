import type { GXBehaviorSnapshot, GXDailyStatus, GXP3EmotionalState, GXP3MemoryItem, GXProfile } from '../types'

type Props = {
  profile: GXProfile | null
  dailyStatus: GXDailyStatus[]
  snapshot: GXBehaviorSnapshot | null
  state: GXP3EmotionalState | null
  memory: GXP3MemoryItem[]
}

function sumGX(days: GXDailyStatus[], start: number, count: number) {
  return days.slice(start, start + count).reduce((total, day) => total + Number(day.gx_dia ?? 0), 0)
}

function resolveCompanion(profile: GXProfile | null, dailyStatus: GXDailyStatus[], snapshot: GXBehaviorSnapshot | null, state: GXP3EmotionalState | null) {
  const streak = profile?.streak_atual ?? 0
  const gx7 = sumGX(dailyStatus, 0, 7)
  const prev7 = sumGX(dailyStatus, 7, 7)
  const gxMonth = state?.gx_mes ?? snapshot?.gx_mes ?? sumGX(dailyStatus, 0, 30)

  if (!profile || profile.gx_total === 0) {
    return {
      icon: '🌱',
      title: 'Ainda estou conhecendo seu cultivo',
      message: 'Quando o FIN registrar as primeiras ações, o GX começa a formar uma memória emocional do seu ritmo.',
      signal: 'primeiro ciclo em preparo',
    }
  }

  if (streak >= 21) {
    return {
      icon: '🌳',
      title: 'Sua consistência virou paisagem',
      message: 'A sequência atual já não é só atividade. Ela começa a formar permanência dentro da sua fazenda.',
      signal: `sequência de ${streak} dias`,
    }
  }

  if (gx7 > prev7 && gx7 >= 10) {
    return {
      icon: '☀️',
      title: 'Seu ritmo está subindo com leveza',
      message: 'A última semana trouxe mais sinais do que a anterior. A retomada está acontecendo sem pressa.',
      signal: `${gx7} GX nos últimos 7 dias`,
    }
  }

  if (gx7 === 0) {
    return {
      icon: '🍂',
      title: 'A fazenda está em pausa, não em perda',
      message: 'O GX preserva sua história. Uma ação simples já reativa o ciclo sem apagar o que foi construído.',
      signal: `${gxMonth} GX neste mês`,
    }
  }

  return {
    icon: '🌿',
    title: 'Seu cultivo segue estável',
    message: 'O progresso está aparecendo em pequenas camadas. O objetivo é presença, não intensidade.',
    signal: `${gxMonth} GX no ciclo atual`,
  }
}

export function GXP3CompanionPresence({ profile, dailyStatus, snapshot, state, memory }: Props) {
  const companion = resolveCompanion(profile, dailyStatus, snapshot, state)
  const topMemory = memory[0]

  return (
    <section className="gx-panel gx-p3-companion">
      <div className="gx-p3-companion-orb">{companion.icon}</div>
      <div>
        <p className="gx-panel-eyebrow">Presença GX</p>
        <h2>{companion.title}</h2>
        <p className="gx-panel-copy">{companion.message}</p>
      </div>
      <div className="gx-p3-companion-memory">
        <div>
          <span>Sinal atual</span>
          <strong>{companion.signal}</strong>
        </div>
        <div>
          <span>Memória preservada</span>
          <strong>{topMemory ? topMemory.titulo : state?.memory_label ?? 'sua história ainda está começando'}</strong>
        </div>
      </div>
    </section>
  )
}
