import type { GXBehaviorSnapshot, GXDailyStatus, GXLog, GXProfile } from '../types'

type Props = {
  profile: GXProfile | null
  dailyStatus: GXDailyStatus[]
  snapshot: GXBehaviorSnapshot | null
  logs: GXLog[]
}

type FarmStage = 'repouso' | 'brotando' | 'cultivo' | 'colheita' | 'abundancia'
type SoilState = 'descanso' | 'preparado' | 'fertil' | 'abundante'
type ClimateState = 'calmo' | 'estavel' | 'ensolarado' | 'safra'

function sumGX(days: GXDailyStatus[], count: number) {
  return days.slice(0, count).reduce((total, day) => total + Number(day.gx_dia ?? 0), 0)
}

function resolveFarmState(profile: GXProfile | null, dailyStatus: GXDailyStatus[], snapshot: GXBehaviorSnapshot | null) {
  const gxTotal = profile?.gx_total ?? 0
  const streak = profile?.streak_atual ?? 0
  const gx7 = sumGX(dailyStatus, 7)
  const gxToday = dailyStatus[0]?.gx_dia ?? 0
  const activeDays = snapshot?.dias_ativos_mes ?? dailyStatus.filter((day) => day.gx_dia > 0).length

  let stage: FarmStage = 'repouso'
  if (gxTotal >= 1000 || streak >= 30) stage = 'abundancia'
  else if (gxTotal >= 500 || gx7 >= 120 || streak >= 14) stage = 'colheita'
  else if (gxTotal >= 100 || gx7 >= 35 || streak >= 5) stage = 'cultivo'
  else if (gxTotal > 0 || gxToday > 0) stage = 'brotando'

  let soil: SoilState = 'descanso'
  if (activeDays >= 20 || streak >= 20) soil = 'abundante'
  else if (activeDays >= 8 || streak >= 7) soil = 'fertil'
  else if (activeDays >= 1 || gxTotal > 0) soil = 'preparado'

  let climate: ClimateState = 'calmo'
  if (gxToday >= 25 || gx7 >= 100) climate = 'safra'
  else if (gxToday >= 5 || gx7 >= 35) climate = 'ensolarado'
  else if (streak >= 3 || gxTotal > 0) climate = 'estavel'

  const siloFill = Math.min(100, Math.max(8, Math.round((gxTotal % 1000) / 10)))
  const fieldCount = stage === 'abundancia' ? 5 : stage === 'colheita' ? 4 : stage === 'cultivo' ? 3 : stage === 'brotando' ? 2 : 1

  return { stage, soil, climate, siloFill, fieldCount, gx7, activeDays }
}

const STAGE_COPY: Record<FarmStage, { title: string; text: string; icon: string }> = {
  repouso: {
    icon: '🌱',
    title: 'Fazenda em repouso',
    text: 'A estrutura está pronta. Uma pequena ação no FIN já inicia o cultivo deste ciclo.',
  },
  brotando: {
    icon: '🪴',
    title: 'Primeiros brotos apareceram',
    text: 'Sua organização começou a deixar sinais visíveis de evolução.',
  },
  cultivo: {
    icon: '🌿',
    title: 'Cultivo em andamento',
    text: 'A consistência dos últimos dias está fortalecendo sua base financeira.',
  },
  colheita: {
    icon: '🌾',
    title: 'Safra ganhando forma',
    text: 'Seu ritmo operacional já criou uma paisagem financeira mais madura.',
  },
  abundancia: {
    icon: '🌳',
    title: 'Fazenda abundante',
    text: 'Você construiu uma sequência rara de organização e presença financeira.',
  },
}

function renderFields(fieldCount: number) {
  return Array.from({ length: 5 }).map((_, index) => {
    const active = index < fieldCount
    return (
      <div key={index} className={`gx-p2-field ${active ? 'is-active' : 'is-muted'}`}>
        <span>{active ? (index % 2 === 0 ? '🌾' : '🌿') : '·'}</span>
      </div>
    )
  })
}

export function GXPersistentFarm({ profile, dailyStatus, snapshot, logs }: Props) {
  const farm = resolveFarmState(profile, dailyStatus, snapshot)
  const copy = STAGE_COPY[farm.stage]
  const latestAction = logs[0]

  return (
    <section className={`gx-panel gx-p2-farm gx-p2-farm-${farm.stage}`}>
      <div className="gx-panel-header">
        <div>
          <p className="gx-panel-eyebrow">Fazenda persistente</p>
          <h2>{copy.title}</h2>
          <p className="gx-panel-copy">{copy.text}</p>
        </div>
        <div className="gx-p2-farm-badge">
          <span>{copy.icon}</span>
          <strong>{farm.stage}</strong>
        </div>
      </div>

      <div className={`gx-p2-farm-scene gx-p2-climate-${farm.climate}`}>
        <div className="gx-p2-sun" />
        <div className="gx-p2-cloud gx-p2-cloud-a" />
        <div className="gx-p2-cloud gx-p2-cloud-b" />
        <div className="gx-p2-hills gx-p2-hill-back" />
        <div className="gx-p2-hills gx-p2-hill-front" />
        <div className="gx-p2-farmhouse">⌂</div>
        <div className="gx-p2-silo">
          <span style={{ height: `${farm.siloFill}%` }} />
        </div>
        <div className="gx-p2-fields">{renderFields(farm.fieldCount)}</div>
        <div className={`gx-p2-soil gx-p2-soil-${farm.soil}`} />
      </div>

      <div className="gx-p2-farm-metrics">
        <div>
          <span>Solo</span>
          <strong>{farm.soil}</strong>
        </div>
        <div>
          <span>Clima</span>
          <strong>{farm.climate}</strong>
        </div>
        <div>
          <span>GX 7 dias</span>
          <strong>{farm.gx7}</strong>
        </div>
        <div>
          <span>Último sinal</span>
          <strong>{latestAction ? `+${latestAction.pontos} GX` : 'em preparo'}</strong>
        </div>
      </div>
    </section>
  )
}
