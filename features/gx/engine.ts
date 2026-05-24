import { createClient } from '@/lib/supabase/server'
import type { GXEventType } from './types'

type EmitGXEventInput = {
  userId: string
  carteiraId?: string | null
  sourceModule: string
  eventType: GXEventType
  referenceId?: string | null
  payload?: Record<string, unknown>
}

export async function emitGXEvent(input: EmitGXEventInput) {
  const supabase = await createClient()

  const { data, error } = await supabase.rpc('gx_emit_event', {
    p_user_id: input.userId,
    p_carteira_id: input.carteiraId ?? null,
    p_source_app: input.sourceModule,
    p_event_type: input.eventType,
    p_reference_id: input.referenceId ?? null,
    p_payload: input.payload ?? {},
  })

  if (error) {
    console.error('Erro ao emitir evento GX:', error)
    return null
  }

  return data as string
}
