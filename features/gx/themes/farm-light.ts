import type { GXThemeInput, GXThemeViewModel, GXVisualState } from './types'

function resolveFarmState(input: GXThemeInput): GXVisualState {
  if (input.streak >= 7) return 'growing_season'
  if (input.gxToday >= 25) return 'strong_harvest'
  if (input.gxToday >= 5) return 'consistent_day'
  if (input.gxToday > 0) return 'first_cultivation'
  return 'resting'
}

const FARM_COPY: Record<GXVisualState, Pick<GXThemeViewModel, 'headline' | 'stateLabel' | 'stateMessage' | 'description'>> = {
  resting: {
    headline: 'Solo em repouso',
    stateLabel: 'Aguardando cultivo',
    stateMessage: 'Nenhuma ação GX registrada hoje. Um pequeno movimento já começa a preparar o terreno.',
    description: 'Categorize, concilie ou avance no fechamento para ativar sua evolução financeira de hoje.',
  },
  first_cultivation: {
    headline: 'Primeiro cultivo do dia',
    stateLabel: 'Começo ativo',
    stateMessage: 'Você já movimentou sua organização financeira hoje. Pequenas ações sustentam grandes colheitas.',
    description: 'O GX reconhece ações reais do FIN e transforma disciplina em evolução visível.',
  },
  consistent_day: {
    headline: 'Dia consistente',
    stateLabel: 'Solo fértil',
    stateMessage: 'Sua rotina financeira está ganhando tração. O terreno está fértil para uma boa colheita mensal.',
    description: 'Continue alimentando o fluxo com categorizações, conciliações e revisões.',
  },
  strong_harvest: {
    headline: 'Colheita forte',
    stateLabel: 'Progresso expressivo',
    stateMessage: 'Hoje teve avanço relevante. Sua disciplina já aparece como prosperidade organizada.',
    description: 'Dias fortes criam memória operacional e tornam o fechamento mais leve.',
  },
  growing_season: {
    headline: 'Safra em crescimento',
    stateLabel: 'Sequência saudável',
    stateMessage: 'Sua consistência atravessou a semana. Isso é maturidade financeira tomando forma.',
    description: 'A sequência ativa mostra que o GX está acompanhando hábitos, não só números.',
  },
}

export function buildFarmLightTheme(input: GXThemeInput): GXThemeViewModel {
  const visualState = resolveFarmState(input)
  const copy = FARM_COPY[visualState]

  return {
    key: 'farm',
    title: 'GX Farm Light',
    eyebrow: 'Tudo o que você organiza, cresce',
    visualState,
    primaryActionLabel: input.totalEvents > 0 ? 'Continuar cultivando' : 'Começar o cultivo',
    ...copy,
  }
}
