import { getGXThemeCopy } from '../themes/theme-copy'
import { formatGX, getEmotionalStatusDescription, getEmotionalStatusLabel, getLevelProgress } from '../visual-utils'
import { GXMetricCard } from './gx-metric-card'

export type GXHeroProfile = {
  theme_key: string | null
  gx_total: number
  nivel: number
  streak_atual: number
  maior_streak: number
}

type GXHeroPanelProps = {
  profile: GXHeroProfile | null
  todayStatus?: string | null
}

export function GXHeroPanel({ profile, todayStatus }: GXHeroPanelProps) {
  const theme = getGXThemeCopy(profile?.theme_key)
  const gxTotal = profile?.gx_total ?? 0
  const nivel = profile?.nivel ?? 1
  const streak = profile?.streak_atual ?? 0
  const bestStreak = profile?.maior_streak ?? 0
  const progress = getLevelProgress(gxTotal)
  const statusLabel = getEmotionalStatusLabel(todayStatus)
  const statusDescription = getEmotionalStatusDescription(todayStatus)

  return (
    <section className="overflow-hidden rounded-[2rem] border border-[#E6DDCF] bg-[#F6F1E8] shadow-sm">
      <div className="grid gap-6 p-6 lg:grid-cols-[1.3fr_0.7fr] lg:p-8">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-[#738A5E]">{theme.eyebrow}</p>
          <h1 className="mt-3 max-w-3xl text-3xl font-medium tracking-tight text-slate-950 md:text-4xl">
            {theme.title}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
            {theme.description}
          </p>

          <div className="mt-6 rounded-3xl bg-[#FFFDF8] p-4">
            <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
              <span>Progresso para o próximo nível</span>
              <span>{progress}%</span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-[#E6DDCF]">
              <div className="h-full rounded-full bg-[#738A5E]" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </div>

        <div className="rounded-[1.5rem] bg-[#FFFDF8] p-5 shadow-sm">
          <p className="text-xs text-slate-500">{theme.statusPrefix}</p>
          <p className="mt-2 text-2xl font-medium text-slate-950">{statusLabel}</p>
          <p className="mt-2 text-sm leading-6 text-slate-500">{statusDescription}</p>
          <div className="mt-5 rounded-2xl bg-[#F6F1E8] p-4">
            <p className="text-xs text-slate-500">Tema ativo</p>
            <p className="mt-1 text-sm font-medium text-slate-900">{theme.name}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-3 border-t border-[#E6DDCF] bg-[#FFFDF8]/60 p-4 sm:grid-cols-4 lg:p-6">
        <GXMetricCard label="GX total" value={formatGX(gxTotal)} helper="pontos acumulados" />
        <GXMetricCard label="Nível" value={nivel} helper="maturidade GX" />
        <GXMetricCard label="Sequência" value={`${streak} dia(s)`} helper="ritmo atual" />
        <GXMetricCard label="Melhor sequência" value={`${bestStreak} dia(s)`} helper="recorde pessoal" />
      </div>
    </section>
  )
}
