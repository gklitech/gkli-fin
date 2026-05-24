import type { GXMobileQuickAction, GXWorldKey } from "../shared/polish-types"
import { resolvePolishedAccent, resolveWorldEmoji } from "../visual/visual-polish-engine"

export function GXPolishedMobileHUD({ world = "classic", actions = [] }: { world?: GXWorldKey; actions?: GXMobileQuickAction[] }) {
  const accent = resolvePolishedAccent(world)
  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 rounded-3xl border border-zinc-800 bg-zinc-950/95 p-4 text-white shadow-2xl backdrop-blur md:hidden">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="text-3xl">{resolveWorldEmoji(world)}</div>
          <div>
            <div className={`text-sm font-black ${accent}`}>GX Mobile</div>
            <div className="text-xs text-zinc-400">{actions.length} ação(ões) rápidas</div>
          </div>
        </div>
        <button className="rounded-2xl bg-cyan-500 px-4 py-2 text-sm font-black text-zinc-950">Abrir</button>
      </div>
    </div>
  )
}
