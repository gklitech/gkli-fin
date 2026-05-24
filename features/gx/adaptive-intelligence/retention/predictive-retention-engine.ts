export function predictRetention(input: {
  consistency: number
  engagement: number
  daysInactive: number
  streak: number
}) {
  const churnRisk = Math.min(
    100,
    Math.max(
      0,
      Math.round(
        (100 - input.consistency) * 0.35 +
          (100 - input.engagement) * 0.25 +
          input.daysInactive * 12
      )
    )
  )

  const comebackProbability = Math.min(
    100,
    Math.max(
      0,
      Math.round(input.engagement * 0.25 + input.streak * 4 + (input.daysInactive > 0 && input.daysInactive <= 7 ? 30 : 0))
    )
  )

  const forecast =
    churnRisk >= 75 ? "critical" : churnRisk >= 50 ? "falling" : input.consistency >= 70 ? "rising" : "stable"

  return {
    churnRisk,
    comebackProbability,
    forecast,
  }
}
