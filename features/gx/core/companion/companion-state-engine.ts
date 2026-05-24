export function resolveCompanionState(streak: number) {
  if (streak > 30) return "celebrating"
  if (streak > 7) return "motivated"
  return "supportive"
}