import type { GXWorldKey } from "../shared/polish-types"

export function resolvePolishedWorldClass(world: GXWorldKey) {
  if (world === "farm") return "border-emerald-900/40 bg-gradient-to-br from-emerald-950 via-zinc-950 to-lime-950"
  if (world === "body") return "border-orange-900/40 bg-gradient-to-br from-zinc-950 via-orange-950 to-red-950"
  return "border-cyan-900/40 bg-gradient-to-br from-zinc-950 via-cyan-950 to-zinc-950"
}

export function resolvePolishedAccent(world: GXWorldKey) {
  if (world === "farm") return "text-emerald-300"
  if (world === "body") return "text-orange-300"
  return "text-cyan-300"
}

export function resolveWorldEmoji(world: GXWorldKey) {
  if (world === "farm") return "🌱"
  if (world === "body") return "💪"
  return "✨"
}
