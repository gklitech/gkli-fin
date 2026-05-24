import type {
  GXBehaviorSnapshot,
  GXDailyStatus,
  GXEmotionalFeedItem,
  GXMemorySnapshot,
  GXMoodKey,
  GXMoodState,
  GXProfile,
  GXTendency,
} from '../types'

const MOODS: Record<GXMoodKey, GXMoodState> = {
  repouso: {
    key: 'repouso',
    icon: '🌱',
    title: 'Solo em repouso',
    description: 'Seu cultivo financeiro está quieto hoje. Uma pequena ação já reativa o progresso sem pressa.',
    climate: 'manhã calma',
    className: 'gx-mood-rest',
  },
  cultivo: {
    key: 'cultivo',
    icon: '🪴',
    title: 'Cultivo iniciado',
    description: 'O dia já tem sinais de organização. O importante aqui é manter o ritmo leve.',
    climate: 'primeiros brotos',
    className: 'gx-mood-cultivation',
  },
  consistente: {
    key: 'consistente',
    icon: '☀️',
    title: 'Cultivo consistente',
    description: 'Sua rotina está criando presença. Pequenas ações começaram a formar hábito.',
    climate: 'sol estável',
    className: 'gx-mood-consistent',
  },
  colheita: {
    key: 'colheita',
    icon: '🌾',
    title: 'Colheita forte',
    description: 'Hoje sua organização ganhou força visível. É um bom sinal de disciplina aplicada.',
    climate: 'safra ativa',
    className: 'gx-mood-harvest',
  },
  recuperacao: {
    key: 'recuperacao',
    icon: '🌤️',
    title: 'Retomada tranquila',
    description: 'O ritmo está voltando. O GX valoriza retomadas tanto quanto sequências longas.',
    climate: 'céu abrindo',
    className: 'gx-mood-recovery',
  },
  elite: {
    key: 'elite',
    icon: '🌳',
    title: 'Safra madura',
    description: 'Sua consistência já criou raiz. Este é um ciclo raro de presença financeira.',
    climate: 'campo abundante',
    className: 'gx-mood-elite',
  },
}

function toNumber(value: unknown) {
  const n = Number(value ?? 0)
  return Number.isFinite(n) ? n : 0
}

function sortAscending(days: GXDailyStatus[]) {
  return [...days].sort((a, b) => a.data.localeCompare(b.data))
}

export function resolveGXMood(
  profile: GXProfile | null,
  dailyStatus: GXDailyStatus[],
  snapshot?: GXBehaviorSnapshot | null,
): GXMoodState {
  const today = dailyStatus[0]
  const gxToday = toNumber(today?.gx_dia)
  const eventsToday = toNumber(today?.eventos)
  const streak = toNumber(profile?.streak_atual)
  const lastActivity = profile?.ultima_atividade ? new Date(profile.ultima_atividade) : null
  const todayDate = new Date()
  const diffDays = lastActivity
    ? Math.floor((todayDate.getTime() - lastActivity.getTime()) / 86_400_000)
    : null

  if (streak >= 30 || gxToday >= 50) return MOODS.elite
  if (snapshot?.leitura_comportamental === 'risco_queda') return MOODS.recuperacao
  if (diffDays !== null && diffDays > 1 && eventsToday > 0) return MOODS.recuperacao
  if (gxToday >= 25) return MOODS.colheita
  if (gxToday >= 5 || streak >= 7) return MOODS.consistente
  if (gxToday > 0 || eventsToday > 0) return MOODS.cultivo
  return MOODS.repouso
}

function makeFeedItem(
  id: string,
  titulo: string,
  mensagem: string,
  mood: GXMoodKey,
  tone: GXEmotionalFeedItem['tone'],
  prioridade: number,
): GXEmotionalFeedItem {
  return {
    id,
    titulo,
    mensagem,
    mood,
    tone,
    prioridade,
    created_at: new Date().toISOString(),
  }
}

export function buildGXEmotionalFeed(
  profile: GXProfile | null,
  dailyStatus: GXDailyStatus[],
  snapshot?: GXBehaviorSnapshot | null,
): GXEmotionalFeedItem[] {
  const mood = resolveGXMood(profile, dailyStatus, snapshot)
  const today = dailyStatus[0]
  const gxToday = toNumber(today?.gx_dia)
  const eventsToday = toNumber(today?.eventos)
  const streak = toNumber(profile?.streak_atual)
  const bestStreak = toNumber(profile?.maior_streak)
  const items: GXEmotionalFeedItem[] = []

  if (!profile || toNumber(profile.gx_total) === 0) {
    items.push(
      makeFeedItem(
        'primeiro-cultivo',
        'O primeiro cultivo ainda está esperando',
        'Categorizar ou conciliar uma movimentação já será suficiente para o GX começar a registrar evolução real.',
        'repouso',
        'calm',
        10,
      ),
    )
    return items
  }

  if (gxToday === 0) {
    items.push(
      makeFeedItem(
        'acao-leve-hoje',
        'Uma ação pequena mantém o terreno vivo',
        'Não precisa reorganizar tudo. Um único ajuste no FIN já mantém o ciclo de hoje ativo.',
        'repouso',
        'care',
        8,
      ),
    )
  }

  if (eventsToday > 0) {
    items.push(
      makeFeedItem(
        'presenca-hoje',
        'Você já apareceu no cultivo de hoje',
        `Foram ${eventsToday} evento(s) registrados hoje. O GX transforma presença em evolução, não volume financeiro.`,
        mood.key,
        'growth',
        7,
      ),
    )
  }

  if (streak >= 7) {
    items.push(
      makeFeedItem(
        'streak-semanal',
        'Sua rotina está criando raiz',
        `${streak} dias em sequência indicam uma consistência que começa a virar comportamento.`,
        streak >= 30 ? 'elite' : 'consistente',
        streak >= 30 ? 'celebration' : 'strong',
        9,
      ),
    )
  }

  if (bestStreak > streak && streak > 0) {
    items.push(
      makeFeedItem(
        'recorde-pessoal',
        'Você já sabe construir sequências maiores',
        `Sua melhor safra foi de ${bestStreak} dias. O ciclo atual está em ${streak} dia(s), sem cobrança e com espaço para crescer.`,
        'cultivo',
        'calm',
        5,
      ),
    )
  }

  if (snapshot?.leitura_comportamental === 'risco_queda') {
    items.push(
      makeFeedItem(
        'risco-queda',
        'Seu ritmo pediu cuidado, não cobrança',
        'Uma ação simples hoje já reduz a sensação de pausa e recoloca o cultivo em movimento.',
        'recuperacao',
        'care',
        11,
      ),
    )
  }

  if (items.length === 0) {
    items.push(
      makeFeedItem(
        'ciclo-estavel',
        'O cultivo segue em equilíbrio',
        'Seu GX está registrando evolução de forma discreta. A constância vale mais que intensidade.',
        mood.key,
        'calm',
        3,
      ),
    )
  }

  return items.sort((a, b) => b.prioridade - a.prioridade).slice(0, 4)
}

export function buildGXMemorySnapshot(
  profile: GXProfile | null,
  dailyStatus: GXDailyStatus[],
): GXMemorySnapshot {
  const ordered = sortAscending(dailyStatus)
  const last7 = ordered.slice(-7)
  const previous7 = ordered.slice(-14, -7)
  const gxLast7Days = last7.reduce((sum, item) => sum + toNumber(item.gx_dia), 0)
  const gxPrevious7Days = previous7.reduce((sum, item) => sum + toNumber(item.gx_dia), 0)
  const eventsLast7Days = last7.reduce((sum, item) => sum + toNumber(item.eventos), 0)
  const activeDaysLast7Days = last7.filter((item) => toNumber(item.gx_dia) > 0 || toNumber(item.eventos) > 0).length
  const gxThisMonth = ordered.reduce((sum, item) => {
    const itemMonth = item.data.slice(0, 7)
    const currentMonth = new Date().toISOString().slice(0, 7)
    return itemMonth === currentMonth ? sum + toNumber(item.gx_dia) : sum
  }, 0)

  let tendency: GXTendency = 'estavel'
  if (gxLast7Days > gxPrevious7Days + 5) tendency = 'subindo'
  if (gxLast7Days + 5 < gxPrevious7Days) tendency = 'caindo'

  const currentStreak = toNumber(profile?.streak_atual)
  const bestStreak = toNumber(profile?.maior_streak)

  const tendencyLabel =
    tendency === 'subindo'
      ? 'ritmo em crescimento'
      : tendency === 'caindo'
        ? 'ritmo mais quieto'
        : 'ritmo estável'

  const memoryTitle =
    bestStreak >= 30
      ? 'Você já construiu uma safra longa'
      : currentStreak >= 7
        ? 'A semana criou uma boa raiz'
        : activeDaysLast7Days > 0
          ? 'O cultivo recente já deixou sinais'
          : 'A memória ainda está se formando'

  const memoryMessage =
    activeDaysLast7Days === 0
      ? 'Assim que houver novos eventos, o GX começa a comparar seu ritmo recente com seus próprios ciclos.'
      : `Nos últimos 7 dias, você teve ${activeDaysLast7Days} dia(s) ativo(s) e gerou ${gxLast7Days} GX. A comparação é sempre com você mesmo.`

  return {
    currentStreak,
    bestStreak,
    gxLast7Days,
    gxPrevious7Days,
    eventsLast7Days,
    activeDaysLast7Days,
    gxThisMonth,
    tendency,
    tendencyLabel,
    memoryTitle,
    memoryMessage,
  }
}
