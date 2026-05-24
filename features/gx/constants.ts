import type { GXEventType, GXThemeKey } from './types'

export const GX_EVENT_LABELS: Record<GXEventType, string> = {
  movimentacao_categorizada: 'Movimentação categorizada',
  conciliacao_realizada: 'Conciliação realizada',
  conta_paga_confirmada: 'Conta paga confirmada',
  orcamento_criado: 'Orçamento criado',
  orcamento_revisado: 'Orçamento revisado',
  mes_fechado: 'Mês fechado',
  pendencias_zeradas: 'Pendências zeradas',
}

export const GX_THEME_LABELS: Record<GXThemeKey, string> = {
  classic: 'Classic',
  farm: 'GX Farm',
  body: 'GX Body',
}

export const GX_THEME_DESCRIPTIONS: Record<GXThemeKey, string> = {
  classic: 'Evolução financeira limpa, direta e executiva.',
  farm: 'Organização financeira como cultivo, solo fértil e colheita.',
  body: 'Disciplina financeira como força, resistência e saúde.',
}
