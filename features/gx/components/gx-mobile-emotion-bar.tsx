import type { GXDailyStatus, GXProfile } from '../types'

type Props = {
  profile: GXProfile | null
  dailyStatus: GXDailyStatus[]
}

function getQuickStatus(gxToday: number, streak: number) {
  if (gxToday >= 25) return { icon: '🌾', label: 'Colheita forte' }
  if (gxToday >= 5) return { icon: '☀️', label: 'Cultivo ativo' }
  if (streak >= 7) return { icon: '🌿', label: 'Safra consistente' }
  if (gxToday > 0) return { icon: '🪴', label: 'Primeiro cultivo' }
  return { icon: '🌱', label: 'Solo em preparo' }
}

export function GXMobileEmotionBar({ profile, dailyStatus }: Props) {
  const gxToday = dailyStatus[0]?.gx_dia ?? 0
  const streak = profile?.streak_atual ?? 0
  const status = getQuickStatus(gxToday, streak)

  return (
    <section className="gx-p2-mobile-bar" aria-label="Resumo emocional GX">
      <div>
        <span>{status.icon}</span>
        <strong>{status.label}</strong>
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
