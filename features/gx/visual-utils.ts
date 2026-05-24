export function formatGX(value: number | null | undefined) {
  return new Intl.NumberFormat('pt-BR').format(value ?? 0)
}

export function getLevelProgress(gxTotal: number | null | undefined) {
  const total = gxTotal ?? 0
  return Math.min(100, total % 100)
}

export function getEmotionalStatusLabel(status?: string | null) {
  switch (status) {
    case 'forte':
      return 'Colheita forte'
    case 'consistente':
      return 'Consistência ativa'
    case 'alerta':
      return 'Ritmo baixo'
    default:
      return 'Em cultivo'
  }
}

export function getEmotionalStatusDescription(status?: string | null) {
  switch (status) {
    case 'forte':
      return 'Hoje sua organização financeira gerou uma evolução relevante.'
    case 'consistente':
      return 'Você manteve o ritmo e fortaleceu sua jornada financeira.'
    case 'alerta':
      return 'Um pequeno ajuste de rotina já coloca o GX em movimento novamente.'
    default:
      return 'Sua evolução aparece conforme você organiza, concilia e fecha ciclos.'
  }
}

export function getEventLabel(tipo: string) {
  const labels: Record<string, string> = {
    movimentacao_categorizada: 'Movimentação categorizada',
    conciliacao_realizada: 'Conciliação realizada',
    conta_paga_confirmada: 'Conta paga confirmada',
    orcamento_criado: 'Orçamento criado',
    orcamento_revisado: 'Orçamento revisado',
    mes_fechado: 'Mês fechado',
    pendencias_zeradas: 'Pendências zeradas',
  }

  return labels[tipo] ?? tipo.replaceAll('_', ' ')
}

export function formatDateShort(date: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
  }).format(new Date(date))
}
