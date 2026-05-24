export function calculateConsistency(events: number) {
  return Math.min(100, events * 2)
}