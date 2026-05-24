export type GXEventType =
  | 'movimentacao_categorizada'
  | 'conciliacao_realizada'
  | 'conta_paga_confirmada'
  | 'orcamento_criado'
  | 'orcamento_revisado'
  | 'mes_fechado'
  | 'pendencias_zeradas'

export type GXThemeKey = 'classic' | 'farm' | 'body'
export type GXMode = 'classic' | 'gx_light' | 'gx_theme'

export type GXProfile = {
  id: string
  user_id: string
  carteira_id: string | null
  theme_key: GXThemeKey
  modo: GXMode
  gx_total: number
  nivel: number
  streak_atual: number
  maior_streak: number
  ultima_atividade: string | null
}

export type GXDailyStatus = {
  data: string
  gx_dia: number
  eventos: number
  status_emocional: 'neutro' | 'consistente' | 'forte' | 'alerta'
}

export type GXLog = {
  id: string
  tipo: string
  pontos: number
  origem: string | null
  referencia_id: string | null
  metadata: Record<string, unknown>
  created_at: string
}

export type GXAchievement = {
  id: string
  codigo: string
  nome: string
  descricao: string | null
  pontos_bonus: number
  theme_hint: string | null
  categoria: string
  ordem: number
  unlocked_at: string | null
  unlocked: boolean
}

export type GXMonthlyRankingItem = {
  user_id: string
  carteira_id: string | null
  mes: string
  gx_mes: number
  eventos_mes: number
  dias_ativos: number
  melhor_dia: number
  faixa_consistencia: 'excelente' | 'forte' | 'em_crescimento' | 'inicial'
}

export type GXBehaviorSnapshot = {
  user_id: string
  carteira_id: string | null
  theme_key?: GXThemeKey
  modo?: GXMode
  gx_total: number
  nivel: number
  streak_atual: number
  maior_streak: number
  ultima_atividade?: string | null
  gx_mes: number
  eventos_mes: number
  dias_ativos_mes?: number
  faixa_consistencia?: string
  leitura_comportamental?:
    | 'sem_historico'
    | 'risco_queda'
    | 'consistencia_forte'
    | 'ritmo_em_crescimento'
    | 'primeiros_passos'
  comportamento?: string
  fase?: string
  mood?: string
  ciclo?: string
}

export type GXP3EmotionalState = {
  user_id: string
  carteira_id: string | null
  gx_total: number
  nivel: number
  streak_atual: number
  maior_streak: number
  gx_mes: number
  eventos_mes: number
  dias_ativos_mes: number
  mood: 'repouso' | 'cultivo' | 'consistente' | 'colheita' | 'abundancia' | 'recuperacao'
  atmosphere: 'amanhecer' | 'dia_claro' | 'fim_de_tarde' | 'noite_calma'
  season: 'plantio' | 'cultivo' | 'colheita' | 'descanso'
  continuity_score: number
  memory_label: string
}

export type GXP3TimelineEvent = {
  id: string
  user_id: string
  carteira_id: string | null
  data: string
  tipo: string
  titulo: string
  descricao: string
  icon_key: string
  intensidade: number
  created_at: string
}

export type GXP3MemoryItem = {
  id: string
  user_id: string
  carteira_id: string | null
  memory_type: string
  memory_key: string
  titulo: string
  descricao: string
  relevancia: number
  metadata: Record<string, unknown>
  created_at: string
}

export type GXRecentEvent = GXLog

export type GXMoodKey = 'repouso' | 'cultivo' | 'consistente' | 'colheita' | 'recuperacao' | 'elite'

export type GXMoodState = {
  key: GXMoodKey
  icon: string
  title: string
  description: string
  climate: string
  className: string
}

export type GXEmotionalFeedItem = {
  id: string
  titulo: string
  mensagem: string
  mood: GXMoodKey
  tone: 'calm' | 'care' | 'growth' | 'strong' | 'celebration'
  prioridade: number
  created_at: string
}

export type GXTendency = 'subindo' | 'caindo' | 'estavel'

export type GXMemorySnapshot = {
  currentStreak: number
  bestStreak: number
  gxLast7Days: number
  gxPrevious7Days: number
  eventsLast7Days: number
  activeDaysLast7Days: number
  gxThisMonth: number
  tendency: GXTendency
  tendencyLabel: string
  memoryTitle: string
  memoryMessage: string
}
