export function resolveWorldState(
  consistency: number
) {
  if (consistency > 80) {
    return "thriving"
  }

  if (consistency > 40) {
    return "stable"
  }

  return "fragile"
}
