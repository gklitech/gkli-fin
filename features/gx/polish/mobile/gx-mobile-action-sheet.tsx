import type { GXMobileQuickAction, GXWorldKey } from "../shared/polish-types"

export function GXMobileActionSheet({ world = "classic", actions = [] }: { world?: GXWorldKey; actions?: GXMobileQuickAction[] }) {
  return (
    <div className="rounded-t-3xl border border-zinc-800 bg-zinc-950 p-6 text-white shadow-2xl">
      <div className="text-xl font-black">Ações rápidas GX</div>
      <p className="mt-2 text-sm text-zinc-400">Sessões curtas para manter seu mundo vivo.</p>
      <div className="mt-5 space-y-3">
        {actions.length === 0 && <div className="rounded-2xl border border-dashed border-zinc-700 p-5 text-center text-zinc-500">Nenhuma ação rápida disponível.</div>}
        {actions.map((action) => (
          <div key={action.id} className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4">
            <div className="font-bold">{action.label}</div>
            <p className="mt-1 text-sm text-zinc-400">{action.description}</p>
            <div className="mt-2 text-xs uppercase tracking-wide text-zinc-500">{world} • +{action.xp_reward} XP</div>
          </div>
        ))}
      </div>
    </div>
  )
}
