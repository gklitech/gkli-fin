import { progressionEngine } from "../progression/progression-engine"
import { habitEngine } from "../habits/habit-engine"
import { emotionalEngine } from "../emotional/emotional-engine"
import { companionEngine } from "../companion/companion-engine"
import { memoryEngine } from "../memory/memory-engine"
import { insightEngine } from "../insights/insight-engine"

export async function processGXEvent(event: any) {
  await progressionEngine(event)
  await habitEngine(event)
  await emotionalEngine(event)
  await companionEngine(event)
  await memoryEngine(event)
  await insightEngine(event)
}