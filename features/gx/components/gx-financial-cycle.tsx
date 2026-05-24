import type { GXBehaviorSnapshot, GXDailyStatus, GXProfile } from '../types'

type Props = {
  profile: GXProfile | null
  dailyStatus: GXDailyStatus[]
  snapshot: GXBehaviorSnapshot | null
}

type CyclePhase = 'plantio' | 'cultivo' | 'colheita' | 'descanso'

const PHASES: Array<{ key: CyclePhase; title: string; icon: string; description: string }> = [
  { key: 'plantio', title: 'Plantio', icon: '🌱', description: 'Início do mês, base e primeiras ações.' },
  { key: 'cultivo', title: 'Cultivo', icon: '🌿', description: 'Rotina, categorização e conciliação.' },
  { key: 'colheita', title: 'Colheita', icon: '🌾', description: 'Fechamento e consolidação do ciclo.' },
  { key: 'descanso', title: 'Descanso', icon: '🍂', description: 'Revisão leve e preparação do próximo mês.' },
]

function getCyclePhase(dayOfMonth: number): CyclePhase {
  if (dayOfMonth <= 7) return 'plantio'
  if (dayOfMonth <= 22) return 'cultivo'
  if (dayOfMonth <= 28) return 'colheita'
  return 'descanso'
}

function sumGX(days: GXDailyStatus[], count: number) {
  return days.slice(0, count).reduce((total, day) => total + Number(day.gx_dia ?? 0), 0)
}

function getPhaseMessage(phase: CyclePhase, gxMonth: number, streak: number) {
  if (phase === 'plantio') return 'O mês começou. Agora é hora de preparar o terreno com ações simples.'
  if (phase === 'cultivo') return streak >= 3 ? 'Sua rotina está criando presença. O cultivo está respondendo bem.' : 'O ciclo está no meio. Pequenas ações mantêm a terra ativa.'
  if (phase === 'colheita') return gxMonth > 0 ? 'A fase de colheita chegou. O que foi organizado agora vira clareza.' : 'A colheita está aberta. Um fechamento ou conciliação pode ativar o ciclo.'
  return 'Fim de ciclo. O descanso também faz parte da consistência sustentável.'
}

export function GXFinancialCycle({ profile, dailyStatus, snapshot }: Props) {
  const today = new Date()
  const phase = getCyclePhase(today.getDate())
  const gxMonth = snapshot?.gx_mes ?? sumGX(dailyStatus, 30)
  const streak = profile?.streak_atual ?? 0
  const progress = Math.min(100, Math.round((today.getDate() / 31) * 100))
  const currentIndex = PHASES.findIndex((item) => item.key === phase)

  return (
    <section className="gx-panel gx-p2-cycle">
      <div className="gx-panel-header">
        <div>
          <p className="gx-panel-eyebrow">Ciclo financeiro</p>
          <h2>{PHASES[currentIndex]?.title ?? 'Ciclo'} do mês</h2>
          <p className="gx-panel-copy">{getPhaseMessage(phase, gxMonth, streak)}</p>
        </div>
        <div className="gx-p2-cycle-score">
          <strong>{gxMonth}</strong>
          <span>GX no ciclo</span>
        </div>
      </div>

      <div className="gx-p2-cycle-track" aria-label="Linha do ciclo financeiro">
        <span style={{ width: `${progress}%` }} />
      </div>

      <div className="gx-p2-cycle-grid">
        {PHASES.map((item, index) => (
          <article
            key={item.key}
            className={`gx-p2-cycle-step ${item.key === phase ? 'is-current' : ''} ${index < currentIndex ? 'is-past' : ''}`}
          >
            <div>{item.icon}</div>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
