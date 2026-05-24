export function resolveAdaptiveEmotionalTone(profile: string, riskScore: number) {
  if (riskScore >= 70 || profile === "recovering") {
    return {
      tone: "soft",
      message: "Vamos reduzir a pressão e focar em uma ação pequena.",
    }
  }

  if (profile === "elite" || profile === "performer") {
    return {
      tone: "high_performance",
      message: "Seu ritmo permite um desafio maior hoje.",
    }
  }

  return {
    tone: "supportive",
    message: "Uma microvitória hoje já fortalece o hábito.",
  }
}
