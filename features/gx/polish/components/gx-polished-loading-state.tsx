import type { GXWorldKey } from "../shared/polish-types"
import { polishCoachMessage } from "../coach/coach-copy-polish"

export function GXPolishedLoadingState({ world = "classic" }: { world?: GXWorldKey }) {
  return (
    <div className="rounded-3xl border border-zinc-800 bg-zinc-950 p-8 text-white">
      <div className="h-4 w-32 animate-pulse rounded-full bg-zinc-800" />
      <div className="mt-5 h-8 w-2/3 animate-pulse rounded-full bg-zinc-800" />
      <div className="mt-4 h-4 w-full animate-pulse rounded-full bg-zinc-900" />
      <p className="mt-5 text-sm text-zinc-500">{polishCoachMessage(world, "loading")}</p>
    </div>
  )
}
