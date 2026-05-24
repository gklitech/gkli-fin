import Link from 'next/link'
import { GXAchievementsPanel } from '@/features/gx/components/gx-achievements-panel'
import { GXBehaviorInsight } from '@/features/gx/components/gx-behavior-insight'
import { GXConsistencyCalendar } from '@/features/gx/components/gx-consistency-calendar'
import { GXEventHistory } from '@/features/gx/components/gx-event-history'
import { GXHealthyRanking } from '@/features/gx/components/gx-healthy-ranking'
import { GXP3Atmosphere } from '@/features/gx/components/gx-p3-atmosphere'
import { GXP3CompanionPresence } from '@/features/gx/components/gx-p3-companion-presence'
import { GXP3EmotionalTimeline } from '@/features/gx/components/gx-p3-emotional-timeline'
import { GXP3MemoryGarden } from '@/features/gx/components/gx-p3-memory-garden'
import { GXP3MobilePresence } from '@/features/gx/components/gx-p3-mobile-presence'
import { GXSummaryCard } from '@/features/gx/components/gx-summary-card'
import {
  getGXAchievements,
  getGXBehaviorSnapshot,
  getGXDailyStatus,
  getGXP3EmotionalState,
  getGXP3Memory,
  getGXP3Timeline,
  getGXLogs,
  getGXMonthlyRanking,
  getGXProfile,
} from '@/features/gx/queries'
import { createClient } from '@/lib/supabase/server'

type GXPageSearchParams = {
  carteira?: string
  carteiraId?: string
}

export default async function GXPage({
  searchParams,
}: {
  searchParams?: Promise<GXPageSearchParams>
}) {
  const params = await searchParams
  const rawCarteiraId = params?.carteiraId ?? params?.carteira ?? null
  const carteiraId = rawCarteiraId && rawCarteiraId !== 'all' ? rawCarteiraId : null

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return (
      <main className="gx-page-shell">
        <section className="gx-card gx-auth-card">
          <p className="gx-eyebrow">GX Evolution</p>
          <h1>Faça login para visualizar o GX.</h1>
          <p>Depois do login, sua evolução financeira aparece aqui como uma camada separada do FIN.</p>
          <Link href="/login?redirectedFrom=/app/gx" className="gx-primary-link">
            Entrar
          </Link>
        </section>
      </main>
    )
  }

  const [
    profile,
    dailyStatus,
    logs,
    achievements,
    ranking,
    snapshot,
    p3State,
    p3Timeline,
    p3Memory,
  ] = await Promise.all([
    getGXProfile(user.id, carteiraId),
    getGXDailyStatus(user.id, carteiraId, 35),
    getGXLogs(user.id, carteiraId, 20),
    getGXAchievements(user.id, carteiraId),
    getGXMonthlyRanking(carteiraId, 10),
    getGXBehaviorSnapshot(user.id, carteiraId),
    getGXP3EmotionalState(user.id, carteiraId),
    getGXP3Timeline(user.id, carteiraId, 8),
    getGXP3Memory(user.id, carteiraId, 6),
  ])

  const finHref = carteiraId ? `/app/cockpit?carteira=${carteiraId}` : '/app/cockpit'

  return (
    <main className="gx-page-shell gx-p3-page">
      <GXP3MobilePresence profile={profile} dailyStatus={dailyStatus} state={p3State} />

      <div className="gx-page-container">
        <header className="gx-hero gx-p3-hero">
          <div>
            <p className="gx-eyebrow">GX Evolution</p>
            <h1>Um ambiente vivo para sua evolução financeira</h1>
            <p>
              O GX agora preserva memória, atmosfera e continuidade. O objetivo não é pontuar mais: é tornar a evolução visível e reconhecível ao longo do tempo.
            </p>
          </div>

          <div className="gx-hero-actions">
            <span>{p3State?.memory_label ?? 'Tudo o que você organiza, cresce.'}</span>
            <Link href={finHref}>Voltar ao FIN</Link>
          </div>
        </header>

        <GXP3Atmosphere
          profile={profile}
          dailyStatus={dailyStatus}
          snapshot={snapshot}
          state={p3State}
          logs={logs}
        />

        <GXSummaryCard profile={profile} dailyStatus={dailyStatus.slice(0, 7)} />

        <div className="gx-content-grid gx-p3-content-grid">
          <div className="gx-stack">
            <GXP3CompanionPresence
              profile={profile}
              dailyStatus={dailyStatus}
              snapshot={snapshot}
              state={p3State}
              memory={p3Memory}
            />
            <GXP3EmotionalTimeline timeline={p3Timeline} logs={logs} />
            <GXConsistencyCalendar dailyStatus={dailyStatus} />
          </div>

          <div className="gx-stack">
            <GXP3MemoryGarden profile={profile} memory={p3Memory} />
            <GXBehaviorInsight snapshot={snapshot} />
            <GXHealthyRanking ranking={ranking} currentUserId={user.id} />
            <GXAchievementsPanel achievements={achievements} />
            <GXEventHistory logs={logs} />
          </div>
        </div>
      </div>
    </main>
  )
}
