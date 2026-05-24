import type { GXBehaviorSnapshot, GXDailyStatus, GXProfile } from '../types'

type Props = {
  profile: GXProfile | null
  dailyStatus: GXDailyStatus[]
  snapshot: GXBehaviorSnapshot | null
}

type FarmClimate = 'dawn' | 'clear' | 'growth' | 'harvest' | 'resting'
type SoilState = 'resting' | 'stable' | 'fertile' | 'abundant'
type MonthSeason = 'planting' | 'cultivation' | 'harvest' | 'rest'
type CropStage = 0 | 1 | 2 | 3 | 4

type FarmState = {
  climate: FarmClimate
  soil: SoilState
  season: MonthSeason
  cropStage: CropStage
  growthPercent: number
  title: string
  message: string
  climateLabel: string
  soilLabel: string
  seasonLabel: string
  actionLabel: string
}

function getMonthSeason(dayOfMonth: number): MonthSeason {
  if (dayOfMonth <= 7) return 'planting'
  if (dayOfMonth <= 21) return 'cultivation'
  if (dayOfMonth <= 27) return 'harvest'
  return 'rest'
}

function getSeasonLabel(season: MonthSeason) {
  const labels: Record<MonthSeason, string> = {
    planting: 'Plantio do mês',
    cultivation: 'Cultivo em andamento',
    harvest: 'Janela de colheita',
    rest: 'Descanso e revisão',
  }

  return labels[season]
}

function getSoilLabel(soil: SoilState) {
  const labels: Record<SoilState, string> = {
    resting: 'Solo em repouso',
    stable: 'Solo estável',
    fertile: 'Solo fértil',
    abundant: 'Solo abundante',
  }

  return labels[soil]
}

function getClimateLabel(climate: FarmClimate) {
  const labels: Record<FarmClimate, string> = {
    dawn: 'Primeira luz',
    clear: 'Clima estável',
    growth: 'Cultivo ativo',
    harvest: 'Colheita forte',
    resting: 'Campo em pausa',
  }

  return labels[climate]
}

function clampPercent(value: number) {
  if (!Number.isFinite(value)) return 0
  return Math.max(0, Math.min(100, Math.round(value)))
}

function deriveFarmState(
  profile: GXProfile | null,
  dailyStatus: GXDailyStatus[],
  snapshot: GXBehaviorSnapshot | null,
): FarmState {
  const gxTotal = profile?.gx_total ?? 0
  const streak = profile?.streak_atual ?? 0
  const today = dailyStatus[0]
  const gxToday = today?.gx_dia ?? 0
  const activeDays = snapshot?.dias_ativos_mes ?? dailyStatus.filter((item) => item.gx_dia > 0).length
  const eventsMonth = snapshot?.eventos_mes ?? dailyStatus.reduce((sum, item) => sum + item.eventos, 0)
  const season = getMonthSeason(new Date().getDate())
  const baseGrowth = gxTotal % 100
  const momentumBonus = Math.min(28, streak * 4) + Math.min(22, activeDays * 2) + Math.min(20, gxToday)
  const growthPercent = clampPercent(baseGrowth * 0.55 + momentumBonus)
  const cropStage = Math.min(4, Math.floor(growthPercent / 25)) as CropStage

  if (gxToday >= 25 || streak >= 7 || growthPercent >= 78) {
    return {
      climate: 'harvest',
      soil: 'abundant',
      season,
      cropStage: cropStage < 3 ? 3 : cropStage,
      growthPercent,
      title: 'A fazenda financeira entrou em colheita forte',
      message: 'Sua consistência recente já aparece como prosperidade visual. O campo está respondendo ao cuidado diário.',
      climateLabel: getClimateLabel('harvest'),
      soilLabel: getSoilLabel('abundant'),
      seasonLabel: getSeasonLabel(season),
      actionLabel: 'Preservar o ritmo',
    }
  }

  if (gxToday >= 5 || streak >= 3 || activeDays >= 5 || eventsMonth >= 10) {
    return {
      climate: 'growth',
      soil: 'fertile',
      season,
      cropStage: cropStage < 2 ? 2 : cropStage,
      growthPercent,
      title: 'Seu cultivo financeiro está ganhando forma',
      message: 'O mês mostra presença e organização. A evolução ainda é leve, mas já tem raiz e direção.',
      climateLabel: getClimateLabel('growth'),
      soilLabel: getSoilLabel('fertile'),
      seasonLabel: getSeasonLabel(season),
      actionLabel: 'Continuar cultivando',
    }
  }

  if (gxTotal > 0 || gxToday > 0 || eventsMonth > 0) {
    return {
      climate: 'clear',
      soil: 'stable',
      season,
      cropStage: cropStage < 1 ? 1 : cropStage,
      growthPercent,
      title: 'A fazenda está estável e pronta para crescer',
      message: 'Algumas ações já foram registradas. Pequenos cuidados agora fazem o campo responder melhor.',
      climateLabel: getClimateLabel('clear'),
      soilLabel: getSoilLabel('stable'),
      seasonLabel: getSeasonLabel(season),
      actionLabel: 'Fazer uma ação GX',
    }
  }

  return {
    climate: 'dawn',
    soil: 'resting',
    season,
    cropStage: 0,
    growthPercent: 0,
    title: 'A fazenda está pronta para o primeiro cultivo',
    message: 'Categorize, concilie ou feche um mês para transformar organização financeira em evolução visível.',
    climateLabel: getClimateLabel('dawn'),
    soilLabel: getSoilLabel('resting'),
    seasonLabel: getSeasonLabel(season),
    actionLabel: 'Começar o cultivo',
  }
}

function getCropRows(stage: CropStage) {
  const rows = [0, 1, 2, 3, 4, 5]

  return rows.map((item) => {
    if (stage >= 4) return item % 2 === 0 ? '🌾' : '🌻'
    if (stage === 3) return item % 2 === 0 ? '🌾' : '🌱'
    if (stage === 2) return item % 2 === 0 ? '🌿' : '🌱'
    if (stage === 1) return '🌱'
    return '·'
  })
}

export function GXLivingFarm({ profile, dailyStatus, snapshot }: Props) {
  const farm = deriveFarmState(profile, dailyStatus, snapshot)
  const cropRows = getCropRows(farm.cropStage)
  const gxToday = dailyStatus[0]?.gx_dia ?? 0
  const streak = profile?.streak_atual ?? 0
  const gxTotal = profile?.gx_total ?? 0

  return (
    <section className={`gx-living-farm gx-living-farm--${farm.climate}`}>
      <div className="gx-farm-visual" aria-hidden="true">
        <div className="gx-farm-sky">
          <div className="gx-farm-sun" />
          <div className="gx-farm-cloud gx-farm-cloud--one" />
          <div className="gx-farm-cloud gx-farm-cloud--two" />
          <div className="gx-farm-particles">
            <span />
            <span />
            <span />
            <span />
          </div>
        </div>

        <div className={`gx-farm-field gx-farm-field--${farm.soil}`}>
          {cropRows.map((crop, index) => (
            <span key={`${crop}-${index}`} className={`gx-crop gx-crop--stage-${farm.cropStage}`}>
              {crop}
            </span>
          ))}
        </div>
      </div>

      <div className="gx-farm-copy">
        <p className="gx-eyebrow">Fazenda viva</p>
        <h2>{farm.title}</h2>
        <p>{farm.message}</p>

        <div className="gx-farm-growth">
          <div className="gx-farm-growth-row">
            <span>Crescimento visual</span>
            <strong>{farm.growthPercent}%</strong>
          </div>
          <div className="gx-farm-growth-bar">
            <span style={{ width: `${farm.growthPercent}%` }} />
          </div>
        </div>

        <div className="gx-farm-status-grid">
          <div>
            <span>Solo</span>
            <strong>{farm.soilLabel}</strong>
          </div>
          <div>
            <span>Clima</span>
            <strong>{farm.climateLabel}</strong>
          </div>
          <div>
            <span>Estação</span>
            <strong>{farm.seasonLabel}</strong>
          </div>
        </div>

        <div className="gx-farm-mini-metrics">
          <span>{gxTotal} GX totais</span>
          <span>{gxToday} GX hoje</span>
          <span>{streak} dia(s) de sequência</span>
        </div>

        <div className="gx-farm-action">{farm.actionLabel}</div>
      </div>
    </section>
  )
}
