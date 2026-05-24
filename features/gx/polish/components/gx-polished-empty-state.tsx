import type { GXWorldKey } from "../shared/polish-types"
import { polishCoachMessage } from "../coach/coach-copy-polish"
import { resolveWorldEmoji } from "../visual/visual-polish-engine"

export function GXPolishedEmptyState({ world = "classic" }: { world?: GXWorldKey }) {
  return (
    <div className="rounded-3xl border border-dashed border-zinc-800 bg-zinc-950 p-8 text-center text-white">
      <div className="text-5xl">{resolveWorldEmoji(world)}</div>
      <h3 className="mt-4 text-2xl font-black">Nada por aqui ainda</h3>
      <p className="mx-auto mt-2 max-w-xl text-zinc-400">{polishCoachMessage(world, "empty")}</p>
    </div>
  )
}
