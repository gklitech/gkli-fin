import Link from 'next/link'

import { getEmotionalStatusLabel, getLevelProgress } from '../visual-utils'

export type GXCardProfile = {
  gx_total: number
  nivel: number
  streak_atual: number
  theme_key: string | null
}

type GXCockpitCardProps = {
  profile: GXCardProfile | null
  todayStatus?: string | null
}

export function GXCockpitCard({ profile, todayStatus }: GXCockpitCardProps) {
  const gxTotal = profile?.gx_total ?? 0
  const progress = getLevelProgress(gxTotal)

  return (
    <Link
      href="/app/gx"
      className="group block rounded-3xl border border-[#E6DDCF] bg-[#FFFDF8] p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#738A5E]">GX Evolution</p>
          <h2 className="mt-2 text-lg font-medium text-slate-900">Evolução financeira</h2>
          <p className="mt-1 text-sm text-slate-500">
            {getEmotionalStatusLabel(todayStatus)} · nível {profile?.nivel ?? 1}
          </p>
        </div>
        <div className="rounded-2xl bg-[#F6F1E8] px-3 py-2 text-right">
          <p className="text-xs text-slate-500">GX</p>
          <p className="text-lg font-medium text-slate-900">{gxTotal}</p>
        </div>
      </div>

      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
          <span>{profile?.streak_atual ?? 0} dia(s) de sequência</span>
          <span>{progress}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-[#E6DDCF]">
          <div className="h-full rounded-full bg-[#738A5E] transition-all group-hover:bg-[#556B4F]" style={{ width: `${progress}%` }} />
        </div>
      </div>
    </Link>
  )
}
