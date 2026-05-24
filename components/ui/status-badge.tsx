import { Badge } from '@/components/ui/badge'

type BadgeTone = React.ComponentProps<typeof Badge>['tone']

type CompatTone = BadgeTone | 'green' | 'yellow' | 'amber' | 'red' | 'blue' | 'slate' | 'indigo'

type StatusBadgeProps = {
  status?: string | null
  label?: string | null
  tone?: CompatTone
  domain?: 'cobranca' | 'acordo' | 'mensagem' | 'lote' | 'importacao' | 'geral'
}

const toneCompat: Record<string, BadgeTone> = {
  green: 'green',
  yellow: 'yellow',
  amber: 'yellow',
  red: 'red',
  blue: 'blue',
  slate: 'slate',
  indigo: 'indigo',
  primary: 'primary',
}

const statusLabels: Record<string, string> = {
  sem_status: 'Sem status',
  novo: 'Novo',
  ativo: 'Ativo',
  inativo: 'Inativo',
  em_aberto: 'Em aberto',
  em_atraso: 'Em atraso',
  vencido: 'Vencido',
  vencida: 'Vencida',
  pendente: 'Pendente',
  pendente_aprovacao: 'Pendente aprovação',
  processando: 'Processando',
  preview: 'Preview',
  parcial: 'Parcial',
  quitado: 'Quitado',
  paga: 'Paga',
  pago: 'Pago',
  concluido: 'Concluído',
  concluida: 'Concluída',
  confirmada: 'Confirmada',
  aprovada: 'Aprovada',
  aprovado: 'Aprovado',
  enviada: 'Enviada',
  enviado: 'Enviado',
  erro: 'Erro',
  falha: 'Falha',
  cancelado: 'Cancelado',
  cancelada: 'Cancelada',
  judicializado: 'Judicializado',
  aguardando_retorno: 'Aguardando retorno',
  agendada: 'Agendada',
  gerado: 'Gerado',
}

function normalizeStatus(value?: string | null) {
  return String(value || 'sem_status')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '_')
}

function labelFor(status: string) {
  return statusLabels[status] || status.replace(/_/g, ' ').replace(/^\w/, (char) => char.toUpperCase())
}

function toneFor(status: string): BadgeTone {
  if (
    [
      'erro',
      'falha',
      'vencido',
      'vencida',
      'em_atraso',
      'judicializado',
      'cancelado',
      'cancelada',
      'rompido',
      'bloqueada',
    ].includes(status)
  ) {
    return 'red'
  }

  if (
    [
      'pendente',
      'pendente_aprovacao',
      'preview',
      'parcial',
      'processando',
      'agendada',
      'gerado',
      'aguardando_retorno',
    ].includes(status)
  ) {
    return 'yellow'
  }

  if (
    [
      'ativo',
      'em_dia',
      'quitado',
      'paga',
      'pago',
      'valida',
      'enviada',
      'concluido',
      'concluida',
      'confirmada',
      'aprovada',
      'aprovado',
      'enviado',
    ].includes(status)
  ) {
    return 'green'
  }

  if (status.includes('acordo') || status.includes('negociacao')) return 'indigo'
  if (status === 'novo') return 'primary'
  if (status.includes('cobranca')) return 'blue'

  return 'slate'
}

export function StatusBadge({ status, label, tone }: StatusBadgeProps) {
  const normalized = normalizeStatus(status || label || 'sem_status')
  const resolvedTone = tone ? (toneCompat[String(tone)] ?? 'slate') : toneFor(normalized)
  return <Badge tone={resolvedTone}>{label ?? labelFor(normalized)}</Badge>
}
