import type { GXThemeViewModel } from '../themes/types'
import type { GXDailyStatus, GXProfile } from '../types'
import { GXWeekStrip } from './gx-week-strip'

type Props = {
  profile: GXProfile | null
  dailyStatus: GXDailyStatus[]
  theme: GXThemeViewModel
}

export function GXClassicPanel({ profile, dailyStatus, theme }: Props) {
  const gxTotal = profile?.gx_total ?? 0
  const nivel = profile?.nivel ?? 1
  const streak = profile?.streak_atual ?? 0
  const progress = Math.min(100, gxTotal % 100)

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm lg:p-8">
        <p className="text-xs uppercase tracking-[0.22em] text-slate-500">{theme.eyebrow}</p>
        <h1 className="mt-3 text-3xl font-medium tracking-tight text-slate-950">{theme.headline}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">{theme.description}</p>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-xs text-slate-500">GX total</p>
            <p className="mt-1 text-2xl font-medium text-slate-900">{gxTotal}</p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-xs text-slate-500">Nível</p>
            <p className="mt-1 text-2xl font-medium text-slate-900">{nivel}</p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-xs text-slate-500">Sequência</p>
            <p className="mt-1 text-2xl font-medium text-slate-900">{streak}</p>
          </div>
        </div>

        <div className="mt-6">
          <div className="mb-2 flex justify-between text-xs text-slate-500">
            <span>Próximo nível</span>
            <span>{progress}%</span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-slate-800" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </section>

      <GXWeekStrip dailyStatus={dailyStatus} />
    </div>
  )
}
