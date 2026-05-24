import type { GXThemeInput, GXThemeViewModel } from './types'

export function buildClassicTheme(input: GXThemeInput): GXThemeViewModel {
  const active = input.gxToday > 0

  return {
    key: 'classic',
    title: 'GX Evolution',
    eyebrow: 'Evolução financeira',
    headline: active ? 'Progresso ativo' : 'Pronto para evoluir',
    description: active
      ? 'Suas ações financeiras de hoje já foram convertidas em progresso GX.'
      : 'Use o FIN para categorizar, conciliar ou fechar o mês e ativar seu progresso.',
    visualState: active ? 'consistent_day' : 'resting',
    stateLabel: active ? 'Dia em movimento' : 'Sem eventos hoje',
    stateMessage: active
      ? 'Disciplina registrada. O GX está acompanhando sua consistência.'
      : 'O GX começa quando uma ação real acontece no financeiro.',
    primaryActionLabel: 'Ver rotina financeira',
  }
}
