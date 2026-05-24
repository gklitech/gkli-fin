import { createClient } from '@/lib/supabase/server'
import type {
  GXAchievement,
  GXBehaviorSnapshot,
  GXDailyStatus,
  GXLog,
  GXMonthlyRankingItem,
  GXP3EmotionalState,
  GXP3MemoryItem,
  GXP3TimelineEvent,
  GXProfile,
} from './types'

type GXAchievementRow = {
  id: string
  codigo: string
  nome: string
  descricao: string | null
  pontos_bonus: number
  theme_hint: string | null
  categoria?: string | null
  ordem?: number | null
}

type GXUserAchievementRow = {
  achievement_id: string
  unlocked_at: string
}

function applyOptionalCarteiraFilter<T extends { eq: (column: string, value: string) => T }>(
  query: T,
  carteiraId?: string | null,
): T {
  if (carteiraId) return query.eq('carteira_id', carteiraId)
  return query
}

function applyScopedCarteiraFilter<
  T extends { eq: (column: string, value: string) => T; is: (column: string, value: null) => T },
>(query: T, carteiraId?: string | null): T {
  if (carteiraId) return query.eq('carteira_id', carteiraId)
  return query.is('carteira_id', null)
}

export async function getGXProfile(userId: string, carteiraId?: string | null) {
  try {
    const supabase = await createClient()
    let query = supabase.from('gx_profiles').select('*').eq('user_id', userId)
    query = applyScopedCarteiraFilter(query, carteiraId)

    const { data, error } = await query.maybeSingle()
    if (error) {
      console.warn('Profile GX indisponível:', error.message)
      return null
    }

    return data as GXProfile | null
  } catch (error) {
    console.warn('Profile GX indisponível:', error)
    return null
  }
}

export async function getGXDailyStatus(
  userId: string,
  carteiraId?: string | null,
  limit = 35,
) {
  try {
    const supabase = await createClient()
    let query = supabase
      .from('gx_daily_status')
      .select('data, gx_dia, eventos, status_emocional')
      .eq('user_id', userId)
      .order('data', { ascending: false })
      .limit(limit)

    query = applyScopedCarteiraFilter(query, carteiraId)

    const { data, error } = await query
    if (error) {
      console.warn('Status diário GX indisponível:', error.message)
      return []
    }

    return (data ?? []) as GXDailyStatus[]
  } catch (error) {
    console.warn('Status diário GX indisponível:', error)
    return []
  }
}

export async function getGXLogs(
  userId: string,
  carteiraId?: string | null,
  limit = 20,
) {
  try {
    const supabase = await createClient()
    let query = supabase
      .from('gx_logs')
      .select('id, tipo, pontos, origem, referencia_id, metadata, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit)

    query = applyScopedCarteiraFilter(query, carteiraId)

    const { data, error } = await query
    if (error) {
      console.warn('Logs GX indisponíveis:', error.message)
      return []
    }

    return (data ?? []) as GXLog[]
  } catch (error) {
    console.warn('Logs GX indisponíveis:', error)
    return []
  }
}

export async function getGXAchievements(
  userId: string,
  carteiraId?: string | null,
) {
  try {
    const supabase = await createClient()

    const { data: achievements, error: achievementsError } = await supabase
      .from('gx_achievements')
      .select('id, codigo, nome, descricao, pontos_bonus, theme_hint, categoria, ordem')
      .eq('ativo', true)
      .order('ordem', { ascending: true })

    if (achievementsError) {
      console.warn('Conquistas GX indisponíveis:', achievementsError.message)
      return []
    }

    let unlockedQuery = supabase
      .from('gx_user_achievements')
      .select('achievement_id, unlocked_at')
      .eq('user_id', userId)

    unlockedQuery = applyScopedCarteiraFilter(unlockedQuery, carteiraId)

    const { data: unlocked, error: unlockedError } = await unlockedQuery
    if (unlockedError) {
      console.warn('Conquistas desbloqueadas GX indisponíveis:', unlockedError.message)
    }

    const unlockedRows = (unlocked ?? []) as GXUserAchievementRow[]
    const unlockedMap = new Map<string, string>(
      unlockedRows.map((item) => [item.achievement_id, item.unlocked_at]),
    )

    return ((achievements ?? []) as GXAchievementRow[]).map((achievement) => ({
      id: achievement.id,
      codigo: achievement.codigo,
      nome: achievement.nome,
      descricao: achievement.descricao,
      pontos_bonus: achievement.pontos_bonus,
      theme_hint: achievement.theme_hint,
      categoria: achievement.categoria ?? 'geral',
      ordem: achievement.ordem ?? 100,
      unlocked_at: unlockedMap.get(achievement.id) ?? null,
      unlocked: unlockedMap.has(achievement.id),
    })) satisfies GXAchievement[]
  } catch (error) {
    console.warn('Conquistas GX indisponíveis:', error)
    return []
  }
}

type GXMonthlyRankingRow = {
  user_id: string
  carteira_id: string | null
  gx_total?: number | null
  streak_atual?: number | null
  maior_streak?: number | null
  nivel?: number | null
  gx_mes?: number | null
  eventos_mes?: number | null
  score_consistencia?: number | null
}

function getCurrentMonthKey() {
  return new Date().toISOString().slice(0, 7)
}

function normalizeConsistencyBand(
  score: number | null | undefined,
): GXMonthlyRankingItem['faixa_consistencia'] {
  const safeScore = Number(score ?? 0)
  if (safeScore >= 85) return 'excelente'
  if (safeScore >= 65) return 'forte'
  if (safeScore >= 35) return 'em_crescimento'
  return 'inicial'
}

function normalizeRankingItem(row: GXMonthlyRankingRow): GXMonthlyRankingItem {
  const eventosMes = Number(row.eventos_mes ?? 0)

  return {
    user_id: row.user_id,
    carteira_id: row.carteira_id ?? null,
    mes: getCurrentMonthKey(),
    gx_mes: Number(row.gx_mes ?? 0),
    eventos_mes: eventosMes,
    dias_ativos: eventosMes,
    melhor_dia: 0,
    faixa_consistencia: normalizeConsistencyBand(row.score_consistencia),
  }
}

export async function getGXMonthlyRanking(
  carteiraId?: string | null,
  limit = 10,
) {
  try {
    const supabase = await createClient()
    let query = supabase
      .from('gx_monthly_consistency_ranking')
      .select('user_id, carteira_id, gx_total, streak_atual, maior_streak, nivel, gx_mes, eventos_mes, score_consistencia')
      .order('score_consistencia', { ascending: false })
      .limit(limit)

    query = applyOptionalCarteiraFilter(query, carteiraId)

    const { data, error } = await query
    if (error) {
      console.warn('Ranking GX indisponível:', error.message)
      return []
    }

    return ((data ?? []) as GXMonthlyRankingRow[]).map(normalizeRankingItem)
  } catch (error) {
    console.warn('Ranking GX indisponível:', error)
    return []
  }
}

export async function getGXBehaviorSnapshot(
  userId: string,
  carteiraId?: string | null,
) {
  try {
    const supabase = await createClient()
    let query = supabase.from('gx_behavior_snapshot').select('*').eq('user_id', userId)
    query = applyScopedCarteiraFilter(query, carteiraId)

    const { data, error } = await query.maybeSingle()
    if (error) {
      console.warn('Leitura comportamental GX indisponível:', error.message)
      return null
    }

    return data as GXBehaviorSnapshot | null
  } catch (error) {
    console.warn('Leitura comportamental GX indisponível:', error)
    return null
  }
}

export async function getGXP3EmotionalState(
  userId: string,
  carteiraId?: string | null,
) {
  try {
    const supabase = await createClient()

    let query = supabase
      .schema('gx')
      .from('v_experience_cockpit')
      .select('user_id, carteira_id, total_xp, current_level, current_streak, best_streak, mood, emotional_phase, consistency_score, rewards_total, timeline_total')
      .eq('user_id', userId)

    query = applyScopedCarteiraFilter(query, carteiraId)

    const { data, error } = await query.maybeSingle()
    if (error || !data) {
      return null
    }

    const mood =
      data.mood === 'celebrating'
        ? 'colheita'
        : data.mood === 'recovery'
          ? 'recuperacao'
          : Number(data.consistency_score ?? 0) >= 70
            ? 'consistente'
            : 'cultivo'

    return {
      user_id: data.user_id,
      carteira_id: data.carteira_id ?? null,
      gx_total: Number(data.total_xp ?? 0),
      nivel: Number(data.current_level ?? 1),
      streak_atual: Number(data.current_streak ?? 0),
      maior_streak: Number(data.best_streak ?? 0),
      gx_mes: Number(data.total_xp ?? 0),
      eventos_mes: Number(data.timeline_total ?? 0),
      dias_ativos_mes: Number(data.current_streak ?? 0),
      mood,
      atmosphere: mood === 'colheita' ? 'fim_de_tarde' : 'dia_claro',
      season: mood === 'recuperacao' ? 'descanso' : mood === 'colheita' ? 'colheita' : 'cultivo',
      continuity_score: Number(data.consistency_score ?? 0),
      memory_label: String(data.emotional_phase ?? 'Jornada GX'),
    } satisfies GXP3EmotionalState
  } catch {
    return null
  }
}

export async function getGXP3Timeline(
  userId: string,
  carteiraId?: string | null,
  limit = 8,
) {
  try {
    const supabase = await createClient()
    let query = supabase
      .schema('gx')
      .from('experience_timeline')
      .select('id, user_id, carteira_id, event_type, title, description, mood, emotional_weight, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit)

    query = applyScopedCarteiraFilter(query, carteiraId)

    const { data, error } = await query
    if (error) {
      return []
    }

    return (data ?? []).map((item: any) => ({
      id: item.id,
      user_id: item.user_id,
      carteira_id: item.carteira_id ?? null,
      data: String(item.created_at ?? new Date().toISOString()).slice(0, 10),
      tipo: item.event_type ?? 'gx_event',
      titulo: item.title ?? 'Evento GX',
      descricao: item.description ?? '',
      icon_key: item.mood ?? 'stable',
      intensidade: Number(item.emotional_weight ?? 1),
      created_at: item.created_at,
    })) satisfies GXP3TimelineEvent[]
  } catch {
    return []
  }
}

export async function getGXP3Memory(
  userId: string,
  carteiraId?: string | null,
  limit = 6,
) {
  try {
    const supabase = await createClient()
    let query = supabase
      .from('gx_emotional_memory')
      .select('id, user_id, carteira_id, memory_type, memory_key, titulo, descricao, relevancia, metadata, created_at')
      .eq('user_id', userId)
      .order('relevancia', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(limit)

    query = applyScopedCarteiraFilter(query, carteiraId)

    const { data, error } = await query
    if (error) {
      console.warn('Memória P3 indisponível:', error.message)
      return []
    }

    return (data ?? []) as GXP3MemoryItem[]
  } catch (error) {
    console.warn('Memória P3 indisponível:', error)
    return []
  }
}
