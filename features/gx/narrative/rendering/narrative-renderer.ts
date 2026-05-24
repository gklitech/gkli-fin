import type { GXNarrativeMemory } from "../shared/narrative-types"

export function renderMemoryIcon(memory: GXNarrativeMemory) {
  if (memory.world_key === "farm") {
    if (memory.memory_type === "recovery") return "🌧️"
    if (memory.memory_type === "milestone") return "🌾"
    if (memory.memory_type === "harvest") return "🌽"
    return "🌱"
  }

  if (memory.world_key === "body") {
    if (memory.memory_type === "recovery") return "🧘"
    if (memory.memory_type === "milestone") return "🏆"
    if (memory.memory_type === "training") return "💪"
    return "🔥"
  }

  if (memory.memory_type === "recovery") return "🔄"
  if (memory.memory_type === "milestone") return "✨"

  return "📌"
}

export function renderToneClass(tone: string) {
  if (tone === "celebration") return "border-yellow-500/30 bg-yellow-500/10 text-yellow-100"
  if (tone === "recovery") return "border-blue-500/30 bg-blue-500/10 text-blue-100"
  if (tone === "discipline") return "border-orange-500/30 bg-orange-500/10 text-orange-100"
  if (tone === "warning") return "border-red-500/30 bg-red-500/10 text-red-100"

  return "border-emerald-500/30 bg-emerald-500/10 text-emerald-100"
}
