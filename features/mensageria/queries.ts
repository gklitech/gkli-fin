import { createClient } from '@/utils/supabase/server'
import type { CarteiraScope } from '@/utils/auth/get-permitted-carteiras'

export type TemplateMensageria = {
  id: string
  nome: string
  tipo?: string | null
  codigo?: string | null
  canal: string
  assunto: string | null
  conteudo: string
  ativo: boolean
  carteira_id?: string | null
  criado_em?: string | null
  atualizado_em?: string | null
  created_at?: string | null
  updated_at?: string | null
  variaveis?: Record<string, unknown> | null
}

export type MensageriaLog = {
  id: string
  carteira_id?: string | null
  lote_id?: string | null
  lote_item_id?: string | null
  mensagem_id?: string | null
  evento: string
  status_anterior?: string | null
  status_novo?: string | null
  descricao?: string | null
  payload?: Record<string, unknown> | null
  created_at: string
}

export type MensagemMensageria = {
  id: string
  carteira_id?: string | null
  cobranca_id?: string | null
  acordo_id?: string | null
  template_id?: string | null
  canal: string
  destinatario?: string | null
  status: string
  status_operacional?: string | null
  conteudo?: string | null
  conteudo_renderizado?: string | null
  erro?: string | null
  ultimo_erro?: string | null
  enviada_em?: string | null
  enviado_em?: string | null
  created_at: string
}

function shouldScope(scope?: CarteiraScope) {
  return scope && !scope.isAdmin && Array.isArray(scope.carteiraIds)
}

function emptyScope(scope?: CarteiraScope) {
  return shouldScope(scope) && scope?.carteiraIds?.length === 0
}

function applyCarteiraScope<T extends { in: (column: string, values: string[]) => T }>(query: T, scope?: CarteiraScope) {
  if (!shouldScope(scope)) return query
  return query.in('carteira_id', scope?.carteiraIds?.length ? scope.carteiraIds : ['00000000-0000-0000-0000-000000000000'])
}

function logSupabaseError(context: string, error: unknown) {
  const payload = error && typeof error === 'object'
    ? JSON.stringify(error, null, 2)
    : String(error)

  console.error(`${context}: ${payload}`)
}

export async function listTemplates(scope?: CarteiraScope): Promise<TemplateMensageria[]> {
  if (emptyScope(scope)) return []

  const supabase = await createClient()

  let query = supabase
    .from('mensagens_templates')
    .select('*')
    .order('nome', { ascending: true })

  if (shouldScope(scope)) {
    query = query.or(`carteira_id.is.null,carteira_id.in.(${scope!.carteiraIds!.join(',')})`)
  }

  const { data, error } = await query

  if (error) {
    logSupabaseError('Erro ao carregar templates de mensageria', error)
    return []
  }

  return (data ?? []) as TemplateMensageria[]
}

export async function listTemplatesMensageria(scope?: CarteiraScope) {
  return listTemplates(scope)
}

export async function getTemplateById(id: string, scope?: CarteiraScope): Promise<TemplateMensageria | null> {
  if (!id || emptyScope(scope)) return null

  const supabase = await createClient()

  let query = supabase
    .from('mensagens_templates')
    .select('*')
    .eq('id', id)

  if (shouldScope(scope)) {
    query = query.or(`carteira_id.is.null,carteira_id.in.(${scope!.carteiraIds!.join(',')})`)
  }

  const { data, error } = await query.maybeSingle()

  if (error) {
    logSupabaseError('Erro ao carregar template de mensageria', error)
    return null
  }

  return data as TemplateMensageria | null
}

export async function getTemplateDetalhe(id: string, scope?: CarteiraScope) {
  return getTemplateById(id, scope)
}

export async function countReguaEtapasPorTemplate(templateIds?: string[]) {
  const result = new Map<string, number>()

  if (templateIds && templateIds.length === 0) return result

  const supabase = await createClient()

  let query = supabase
    .from('regua_etapas')
    .select('template_id')

  if (templateIds?.length) {
    query = query.in('template_id', templateIds)
  }

  const { data, error } = await query

  if (error) {
    logSupabaseError('Erro ao contar etapas da régua por template', error)
    return result
  }

  for (const row of data ?? []) {
    const templateId = row.template_id as string | null
    if (!templateId) continue
    result.set(templateId, (result.get(templateId) ?? 0) + 1)
  }

  return result
}

export async function listMensagens(scope?: CarteiraScope): Promise<MensagemMensageria[]> {
  if (emptyScope(scope)) return []

  const supabase = await createClient()

  let query = supabase
    .from('mensagens')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200)

  query = applyCarteiraScope(query, scope)

  const { data, error } = await query

  if (error) {
    logSupabaseError('Erro ao carregar mensagens', error)
    return []
  }

  return (data ?? []) as MensagemMensageria[]
}

export async function listMensageriaLogs(scope?: CarteiraScope): Promise<MensageriaLog[]> {
  if (emptyScope(scope)) return []

  const supabase = await createClient()

  let query = supabase
    .from('mensageria_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(300)

  query = applyCarteiraScope(query, scope)

  const { data, error } = await query

  if (error) {
    logSupabaseError('Erro ao carregar logs de mensageria', error)
    return []
  }

  return (data ?? []) as MensageriaLog[]
}

export async function getMensagemById(id: string, scope?: CarteiraScope): Promise<MensagemMensageria | null> {
  if (!id || emptyScope(scope)) return null

  const supabase = await createClient()

  let query = supabase
    .from('mensagens')
    .select('*')
    .eq('id', id)

  query = applyCarteiraScope(query, scope)

  const { data, error } = await query.maybeSingle()

  if (error) {
    logSupabaseError('Erro ao carregar mensagem', error)
    return null
  }

  return data as MensagemMensageria | null
}

export async function getMensagemDetalhe(id: string, scope?: CarteiraScope) {
  return getMensagemById(id, scope)
}

export async function listMensagensPorTemplate(templateId: string, scope?: CarteiraScope) {
  if (!templateId || emptyScope(scope)) return []

  const supabase = await createClient()

  let query = supabase
    .from('mensagens')
    .select('*')
    .eq('template_id', templateId)
    .order('created_at', { ascending: false })

  query = applyCarteiraScope(query, scope)

  const { data, error } = await query

  if (error) {
    logSupabaseError('Erro ao carregar mensagens por template', error)
    return []
  }

  return (data ?? []) as MensagemMensageria[]
}

export async function listMensagensPorStatus(status: string, scope?: CarteiraScope) {
  if (!status || emptyScope(scope)) return []

  const supabase = await createClient()

  let query = supabase
    .from('mensagens')
    .select('*')
    .eq('status', status)
    .order('created_at', { ascending: false })

  query = applyCarteiraScope(query, scope)

  const { data, error } = await query

  if (error) {
    logSupabaseError('Erro ao carregar mensagens por status', error)
    return []
  }

  return (data ?? []) as MensagemMensageria[]
}
