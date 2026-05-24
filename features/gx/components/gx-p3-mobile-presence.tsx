import type { GXDailyStatus, GXP3EmotionalState, GXProfile } from '../types'

type Props = {
  profile: GXProfile | null
  dailyStatus: GXDailyStatus[]
  state: GXP3EmotionalState | null
}

function resolveLabel(state: GXP3EmotionalState | null, gxToday: number, streak: number) {
  if (state?.mood === 'abundancia') return { icon: '🌳', label: 'Fazenda abundante' }
  if (state?.mood === 'colheita' || gxToday >= 25) return { icon: '🌾', label: 'Colheita ativa' }
  if (state?.mood === 'consistente' || streak >= 7) return { icon: '☀️', label: 'Cultivo consistente' }
  if (state?.mood === 'recuperacao') return { icon: '🌤️', label: 'Retomada suave' }
  if (gxToday > 0) return { icon: '🪴', label: 'Primeiro cultivo' }
  return { icon: '🌱', label: 'Solo em preparo' }
}

export function GXP3MobilePresence({ profile, dailyStatus, state }: Props) {
  const gxToday = dailyStatus[0]?.gx_dia ?? 0
  const streak = profile?.streak_atual ?? 0
  const label = resolveLabel(state, gxToday, streak)

  return (
    <section className="gx-p3-mobile-presence" aria-label="Resumo emocional GX">
      <div>
        <span>{label.icon}</span>
        <strong>{label.label}</strong>
      </div>
      <div>
        <span>Hoje</span>
        <strong>{gxToday} GX</strong>
      </div>
      <div>
        <span>Sequência</span>
        <strong>{streak}d</strong>
      </div>
    </section>
  )
}
