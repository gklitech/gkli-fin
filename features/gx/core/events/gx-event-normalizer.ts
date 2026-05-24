export function normalizeGXEvent(input: any) {
  return {
    event_type: input.event_type,
    emotional_weight: 3,
    habit_weight: 4,
    progression_weight: 5,
  }
}