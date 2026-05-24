import type { GXThemeViewModel } from '../themes/types'
import type { GXDailyStatus, GXProfile } from '../types'
import { GXWeekStrip } from './gx-week-strip'

type Props = {
  profile: GXProfile | null
  dailyStatus: GXDailyStatus[]
  theme: GXThemeViewModel
}

function FarmVisual({ state }: { state: GXThemeViewModel['visualState'] }) {
  const rows = {
    resting: ['○', '○', '○', '○', '○'],
    first_cultivation: ['●', '○', '○', '○', '○'],
    consistent_day: ['●', '●', '●', '○', '○'],
    strong_harvest: ['●', '●', '●', '●', '●'],
    growing_season: ['✦', '●', '✦', '●', '✦'],
  }[state]

  return (
    <div className="rounded-[2rem] bg-[#F6F1E8] p-6">
      <div className="grid grid-cols-5 gap-3">
        {rows.map((item, index) => (
          <div key={`${item}-${index}`} className="flex h-16 items-center justify-center rounded-2xl bg-[#FFFDF8] text-2xl text-[#738A5E] shadow-sm">
            {item}
          </div>
        ))}
      </div>
      <div className="mt-4 h-3 rounded-full bg-[#C78B63]/30" />
      <p className="mt-3 text-center text-xs text-slate-500">Representação inicial Farm Light</p>
    </div>
  )
}

export function GXFarmLightPanel({ profile, dailyStatus, theme }: Props) {
  const gxTotal = profile?.gx_total ?? 0
  const nivel = profile?.nivel ?? 1
  const streak = profile?.streak_atual ?? 0
  const gxToday = dailyStatus[0]?.gx_dia ?? 0
  const progress = Math.min(100, gxTotal % 100)

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-[2rem] border border-[#E6DDCF] bg-[#FFFDF8] shadow-sm">
        <div className="grid gap-6 p-6 lg:grid-cols-[1.1fr_0.9fr] lg:p-8">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-[#738A5E]">{theme.eyebrow}</p>
            <h1 className="mt-3 text-3xl font-medium tracking-tight text-slate-950">{theme.headline}</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">{theme.description}</p>

            <div className="mt-6 rounded-3xl bg-[#F6F1E8] p-5">
              <p className="text-sm font-medium text-[#556B4F]">{theme.stateLabel}</p>
              <p className="mt-2 text-sm leading-6 text-slate-600">{theme.stateMessage}</p>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-4">
              <div className="rounded-2xl bg-[#F6F1E8] p-4">
                <p className="text-xs text-slate-500">GX total</p>
                <p className="mt-1 text-2xl font-medium text-slate-900">{gxTotal}</p>
              </div>
              <div className="rounded-2xl bg-[#F6F1E8] p-4">
                <p className="text-xs text-slate-500">Hoje</p>
                <p className="mt-1 text-2xl font-medium text-slate-900">{gxToday}</p>
              </div>
              <div className="rounded-2xl bg-[#F6F1E8] p-4">
                <p className="text-xs text-slate-500">Nível</p>
                <p className="mt-1 text-2xl font-medium text-slate-900">{nivel}</p>
              </div>
              <div className="rounded-2xl bg-[#F6F1E8] p-4">
                <p className="text-xs text-slate-500">Streak</p>
                <p className="mt-1 text-2xl font-medium text-slate-900">{streak}</p>
              </div>
            </div>

            <div className="mt-6">
              <div className="mb-2 flex justify-between text-xs text-slate-500">
                <span>Próximo nível</span>
                <span>{progress}%</span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-[#E6DDCF]">
                <div className="h-full rounded-full bg-[#738A5E]" style={{ width: `${progress}%` }} />
              </div>
            </div>
          </div>

          <FarmVisual state={theme.visualState} />
        </div>
      </section>

      <GXWeekStrip dailyStatus={dailyStatus} />
    </div>
  )
}
