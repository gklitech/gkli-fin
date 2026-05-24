import type { GXWorldKey } from "../shared/polish-types"
import { polishCoachMessage } from "../coach/coach-copy-polish"

export function GXPolishedErrorState({ world = "classic", message }: { world?: GXWorldKey; message?: string }) {
  return (
    <div className="rounded-3xl border border-red-900/40 bg-red-950/40 p-6 text-red-100">
      <div className="font-black">Não foi possível carregar esta parte do GX.</div>
      <p className="mt-2 text-sm text-red-100/80">{message ?? polishCoachMessage(world, "error")}</p>
    </div>
  )
}
