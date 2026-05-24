export type GXThemeKey = 'classic' | 'farm' | 'body'

export const GX_THEME_COPY: Record<GXThemeKey, {
  name: string
  eyebrow: string
  title: string
  description: string
  statusPrefix: string
}> = {
  classic: {
    name: 'Classic',
    eyebrow: 'GX Evolution',
    title: 'Sua evolução financeira',
    description: 'Disciplina, organização e consistência convertidas em progresso visível.',
    statusPrefix: 'Estado GX',
  },
  farm: {
    name: 'GX Farm',
    eyebrow: 'GX Farm',
    title: 'Sua fazenda financeira',
    description: 'Tudo o que você organiza, cresce. Sua rotina cultiva estabilidade e prosperidade.',
    statusPrefix: 'Estado da fazenda',
  },
  body: {
    name: 'GX Body',
    eyebrow: 'GX Body',
    title: 'Seu corpo financeiro',
    description: 'Consistência, força e saúde financeira traduzidas em evolução diária.',
    statusPrefix: 'Estado do corpo financeiro',
  },
}

export function getGXThemeCopy(theme?: string | null) {
  if (theme === 'farm' || theme === 'body' || theme === 'classic') {
    return GX_THEME_COPY[theme]
  }

  return GX_THEME_COPY.classic
}
