import type { GXDailyStatus, GXProfile } from '../types'
import { GX_THEME_LABELS } from '../constants'

type Props = {
  profile: GXProfile | null
  dailyStatus: GXDailyStatus[]
}

function getStatus(status: GXDailyStatus['status_emocional'] | 'neutro', gxToday: number) {
  if (status === 'forte' || gxToday >= 25) {
    return {
      icon: '🌾',
      title: 'Colheita forte',
      text: 'Hoje sua organização já virou progresso visível.',
      className: 'gx-status-strong',
    }
  }

  if (status === 'consistente' || gxToday >= 5) {
    return {
      icon: '☀️',
      title: 'Cultivo consistente',
      text: 'Pequenas ações estão mantendo o terreno fértil.',
      className: 'gx-status-consistent',
    }
  }

  if (status === 'alerta') {
    return {
      icon: '🍂',
      title: 'Ritmo pedindo cuidado',
      text: 'Uma ação simples já ajuda a retomar a sequência.',
      className: 'gx-status-alert',
    }
  }

  return {
    icon: '🌱',
    title: 'Solo em preparação',
    text: 'Categorizar ou conciliar já inicia o cultivo de hoje.',
    className: 'gx-status-neutral',
  }
}

export function GXSummaryCard({ profile, dailyStatus }: Props) {
  const gxTotal = profile?.gx_total ?? 0
  const nivel = profile?.nivel ?? 1
  const streak = profile?.streak_atual ?? 0
  const maiorStreak = profile?.maior_streak ?? 0
  const theme = profile?.theme_key ?? 'classic'
  const today = dailyStatus[0]
  const gxToday = today?.gx_dia ?? 0
  const eventosToday = today?.eventos ?? 0
  const progressoNivel = Math.min(100, gxTotal % 100)
  const status = getStatus(today?.status_emocional ?? 'neutro', gxToday)

  return (
    <section className="gx-panel gx-summary-panel">
      <div className="gx-summary-topline">
        <div>
          <p className="gx-panel-eyebrow">GX Evolution</p>
          <h2>Sua evolução financeira</h2>
          <p>Disciplina, organização e consistência convertidas em progresso real.</p>
        </div>

        <div className="gx-theme-chip">
          <span>Tema ativo</span>
          <strong>{GX_THEME_LABELS[theme]}</strong>
        </div>
      </div>

      <div className="gx-metric-grid gx-metric-grid-large">
        <Metric icon="✦" label="GX total" value={gxTotal} helper="progresso acumulado" />
        <Metric icon="↑" label="Nível" value={nivel} helper="maturidade atual" />
        <Metric icon="🔥" label="Sequência" value={`${streak}d`} helper="dias em ritmo" />
        <Metric icon="🌿" label="Maior sequência" value={`${maiorStreak}d`} helper="melhor safra" />
      </div>

      <div className="gx-summary-bottom">
        <div className={`gx-emotional-state ${status.className}`}>
          <div className="gx-emotional-icon">{status.icon}</div>
          <div>
            <span>Estado de hoje</span>
            <strong>{status.title}</strong>
            <p>{status.text}</p>
          </div>
        </div>

        <div className="gx-progress-card">
          <div className="gx-progress-head">
            <span>Próximo nível</span>
            <strong>{progressoNivel}%</strong>
          </div>
          <div className="gx-progress-track" aria-label={`${progressoNivel}% do próximo nível`}>
            <span style={{ width: `${progressoNivel}%` }} />
          </div>
          <p>
            Hoje: <strong>{gxToday} GX</strong> em <strong>{eventosToday}</strong> evento(s).
          </p>
        </div>
      </div>
    </section>
  )
}

function Metric({
  icon,
  label,
  value,
  helper,
}: {
  icon: string
  label: string
  value: string | number
  helper: string
}) {
  return (
    <div className="gx-metric-tile">
      <div className="gx-metric-symbol">{icon}</div>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{helper}</small>
    </div>
  )
}
