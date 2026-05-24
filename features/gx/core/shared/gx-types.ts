export type GXCoreEvent = {
  id: string
  event_type: string
  source_app?: string
  user_id: string
  carteira_id?: string | null
  payload?: Record<string, unknown>
}