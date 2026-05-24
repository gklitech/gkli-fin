import { GxRecentEvents } from './gx-recent-events'

type Props = {
  profile: any
  events: any[]
}

export function GXThemeRenderer({ profile, events }: Props) {
  const activeTheme = profile?.tema_ativo ?? profile?.active_theme ?? 'classic'

  return (
    <div className="space-y-6">
      {activeTheme === 'farm' && <ThemePanel title="Farm Experience" emoji="🌱" />}
      {activeTheme === 'body' && <ThemePanel title="Body Experience" emoji="💪" />}
      {activeTheme !== 'farm' && activeTheme !== 'body' && (
        <ThemePanel title="GX Classic" emoji="✨" />
      )}

      <GxRecentEvents events={events ?? []} />
    </div>
  )
}

function ThemePanel({
  title,
  emoji,
}: {
  title: string
  emoji: string
}) {
  return (
    <section className="rounded-3xl border border-zinc-800 bg-zinc-950 p-6 text-white">
      <div className="text-4xl">{emoji}</div>
      <h2 className="mt-4 text-2xl font-black">{title}</h2>
      <p className="mt-2 text-sm text-zinc-400">
        Experiência GX consolidada.
      </p>
    </section>
  )
}