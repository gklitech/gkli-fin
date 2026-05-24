export function resolveMood(consistency: number) {
  if (consistency > 80) return "strong"
  if (consistency > 50) return "stable"
  return "alert"
}