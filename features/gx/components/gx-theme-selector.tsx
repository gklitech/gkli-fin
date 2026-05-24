import { updateGXTheme } from '../actions'
import { GX_THEME_DESCRIPTIONS, GX_THEME_LABELS } from '../constants'
import type { GXThemeKey } from '../types'

type Props = {
  userId: string
  carteiraId?: string | null
  currentTheme: GXThemeKey
}

const themes: GXThemeKey[] = ['classic', 'farm', 'body']

export function GXThemeSelector({ userId, carteiraId, currentTheme }: Props) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Temas</p>
      <h2 className="mt-2 text-lg font-medium text-slate-900">Escolha a experiência visual</h2>
      <p className="mt-1 text-sm text-slate-500">
        A engine é a mesma. O tema muda apenas a forma emocional de visualizar a evolução.
      </p>

      <div className="mt-5 grid gap-3 lg:grid-cols-3">
        {themes.map((theme) => {
          const active = theme === currentTheme

          return (
            <form key={theme} action={async () => {
              'use server'
              await updateGXTheme({ userId, carteiraId: carteiraId ?? null, themeKey: theme })
            }}>
              <button
                type="submit"
                className={`h-full w-full rounded-2xl border p-4 text-left transition ${
                  active
                    ? 'border-[#738A5E] bg-[#F6F1E8]'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <p className="text-sm font-medium text-slate-900">{GX_THEME_LABELS[theme]}</p>
                <p className="mt-2 text-xs leading-5 text-slate-500">{GX_THEME_DESCRIPTIONS[theme]}</p>
                {active ? <p className="mt-3 text-xs font-medium text-[#556B4F]">Ativo</p> : null}
              </button>
            </form>
          )
        })}
      </div>
    </section>
  )
}
