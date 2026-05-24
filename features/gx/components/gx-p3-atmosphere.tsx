import type { GXBehaviorSnapshot, GXDailyStatus, GXP3EmotionalState, GXLog, GXProfile } from '../types'

type Props = {
  profile: GXProfile | null
  dailyStatus: GXDailyStatus[]
  snapshot: GXBehaviorSnapshot | null
  state: GXP3EmotionalState | null
  logs: GXLog[]
}

type Mood = NonNullable<GXP3EmotionalState['mood']>
type Season = NonNullable<GXP3EmotionalState['season']>
type Atmosphere = NonNullable<GXP3EmotionalState['atmosphere']>

const MOOD_COPY: Record<Mood, { title: string; message: string; icon: string }> = {
  repouso: {
    icon: '🌱',
    title: 'Solo em repouso',
    message: 'A fazenda está quieta, mas pronta. Uma pequena ação no FIN já reacende o cultivo.',
  },
  cultivo: {
    icon: '🪴',
    title: 'Cultivo em movimento',
    message: 'Sua organização começou a deixar marcas visíveis na paisagem financeira.',
  },
  consistente: {
    icon: '☀️',
    title: 'Rotina consistente',
    message: 'A presença dos últimos dias criou estabilidade. O solo está respondendo bem.',
  },
  colheita: {
    icon: '🌾',
    title: 'Colheita em formação',
    message: 'O ciclo ganhou força. As ações financeiras estão virando clareza e continuidade.',
  },
  abundancia: {
    icon: '🌳',
    title: 'Fazenda madura',
    message: 'Sua evolução já tem raiz. Agora o GX começa a refletir permanência, não só atividade.',
  },
  recuperacao: {
    icon: '🌤️',
    title: 'Retomada suave',
    message: 'O ritmo está voltando sem pressa. O importante é a continuidade, não a intensidade.',
  },
}

function sumGX(days: GXDailyStatus[], count: number) {
  return days.slice(0, count).reduce((total, day) => total + Number(day.gx_dia ?? 0), 0)
}

function resolveMood(profile: GXProfile | null, dailyStatus: GXDailyStatus[], snapshot: GXBehaviorSnapshot | null): Mood {
  const gxTotal = profile?.gx_total ?? 0
  const streak = profile?.streak_atual ?? 0
  const gx7 = sumGX(dailyStatus, 7)
  const gxToday = dailyStatus[0]?.gx_dia ?? 0
  const activeDays = snapshot?.dias_ativos_mes ?? dailyStatus.filter((day) => day.gx_dia > 0).length

  if (gxTotal >= 1500 || streak >= 30) return 'abundancia'
  if (gxToday >= 25 || gx7 >= 120) return 'colheita'
  if (streak >= 7 || activeDays >= 8) return 'consistente'
  if (gxTotal > 0 || gxToday > 0) return 'cultivo'
  return 'repouso'
}

function resolveSeason(day: number): Season {
  if (day <= 7) return 'plantio'
  if (day <= 22) return 'cultivo'
  if (day <= 28) return 'colheita'
  return 'descanso'
}

function resolveAtmosphere(): Atmosphere {
  const hour = new Date().getHours()
  if (hour < 6 || hour >= 20) return 'noite_calma'
  if (hour < 11) return 'amanhecer'
  if (hour < 17) return 'dia_claro'
  return 'fim_de_tarde'
}

function renderFields(mood: Mood) {
  const activeFields = mood === 'abundancia' ? 6 : mood === 'colheita' ? 5 : mood === 'consistente' ? 4 : mood === 'cultivo' ? 3 : 1

  return Array.from({ length: 6 }).map((_, index) => {
    const active = index < activeFields
    const icon = index % 3 === 0 ? '🌾' : index % 2 === 0 ? '🌿' : '☘️'

    return (
      <div key={index} className={`gx-p3-field ${active ? 'is-active' : 'is-resting'}`}>
        <span>{active ? icon : '·'}</span>
      </div>
    )
  })
}

export function GXP3Atmosphere({ profile, dailyStatus, snapshot, state, logs }: Props) {
  const mood = state?.mood ?? resolveMood(profile, dailyStatus, snapshot)
  const season = state?.season ?? resolveSeason(new Date().getDate())
  const atmosphere = state?.atmosphere ?? resolveAtmosphere()
  const copy = MOOD_COPY[mood]
  const continuity = Math.min(100, state?.continuity_score ?? Math.round(((profile?.gx_total ?? 0) % 1000) / 10))
  const latestAction = logs[0]

  return (
    <section className={`gx-panel gx-p3-atmosphere mood-${mood} season-${season} atmosphere-${atmosphere}`}>
      <div className="gx-p3-atmosphere-copy">
        <p className="gx-panel-eyebrow">Permanência emocional</p>
        <h2>{copy.icon} {copy.title}</h2>
        <p className="gx-panel-copy">{copy.message}</p>
      </div>

      <div className="gx-p3-world" aria-label="Fazenda emocional persistente">
        <div className="gx-p3-sky-glow" />
        <div className="gx-p3-orb" />
        <div className="gx-p3-cloud cloud-a" />
        <div className="gx-p3-cloud cloud-b" />
        <div className="gx-p3-hill hill-back" />
        <div className="gx-p3-hill hill-front" />
        <div className="gx-p3-house">⌂</div>
        <div className="gx-p3-silo"><span style={{ height: `${Math.max(12, continuity)}%` }} /></div>
        <div className="gx-p3-field-grid">{renderFields(mood)}</div>
        <div className="gx-p3-ground" />
      </div>

      <div className="gx-p3-atmosphere-metrics">
        <div>
          <span>Estação</span>
          <strong>{season}</strong>
        </div>
        <div>
          <span>Atmosfera</span>
          <strong>{atmosphere.replaceAll('_', ' ')}</strong>
        </div>
        <div>
          <span>Continuidade</span>
          <strong>{continuity}%</strong>
        </div>
        <div>
          <span>Último sinal</span>
          <strong>{latestAction ? `+${latestAction.pontos} GX` : 'em preparo'}</strong>
        </div>
      </div>
    </section>
  )
}
