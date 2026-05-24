import type { SupabaseClient } from '@supabase/supabase-js'

export type GXEventType =
  | 'movimentacao_categorizada'
  | 'conciliacao_realizada'
  | 'conta_paga_confirmada'
  | 'orcamento_criado'
  | 'orcamento_revisado'
  | 'mes_fechado'
  | 'pendencias_zeradas'

export type EmitGXEventInput = {
  supabase: SupabaseClient
  userId: string
  carteiraId?: string | null
  eventType: GXEventType
  referenceId?: string | null
  payload?: Record<string, unknown>
  sourceApp?: string
}

/**
 * Emite um evento operacional para o GX.
 *
 * Regra importante:
 * - O FIN não conhece pontuação.
 * - O FIN só informa o que aconteceu.
 * - A função SQL public.gx_emit_event decide pontuação, streak, nível e status.
 *
 * A emissão é não-bloqueante do ponto de vista operacional:
 * se o GX falhar, a ação financeira principal não deve quebrar.
 */
export async function emitGXEvent({
  supabase,
  userId,
  carteiraId = null,
  eventType,
  referenceId = null,
  payload = {},
  sourceApp = 'gkli-fin',
}: EmitGXEventInput): Promise<string | null> {
  try {
    const { data, error } = await supabase.rpc('gx_emit_event', {
      p_user_id: userId,
      p_carteira_id: carteiraId,
      p_event_type: eventType,
      p_reference_id: referenceId,
      p_payload: payload,
      p_source_app: sourceApp,
    })

    if (error) {
      console.error('[GX] Falha ao emitir evento:', {
        eventType,
        referenceId,
        error,
      })
      return null
    }

    return data as string
  } catch (error) {
    console.error('[GX] Erro inesperado ao emitir evento:', {
      eventType,
      referenceId,
      error,
    })
    return null
  }
}
