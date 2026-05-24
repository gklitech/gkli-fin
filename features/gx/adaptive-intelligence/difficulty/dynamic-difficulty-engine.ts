export function resolveDynamicDifficulty(profile: string, riskScore: number) {
  if (riskScore >= 70) return { difficulty: "tiny", missionSize: "tiny", rewardMultiplier: 1.2 }
  if (profile === "elite") return { difficulty: "elite", missionSize: "challenge", rewardMultiplier: 2 }
  if (profile === "performer") return { difficulty: "hard", missionSize: "large", rewardMultiplier: 1.5 }
  if (profile === "consistent") return { difficulty: "normal", missionSize: "medium", rewardMultiplier: 1 }
  if (profile === "recovering") return { difficulty: "tiny", missionSize: "tiny", rewardMultiplier: 1.2 }
  return { difficulty: "easy", missionSize: "small", rewardMultiplier: 1 }
}
