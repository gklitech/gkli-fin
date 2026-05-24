export function resolveWorldPersonalization(profile: string, world: string) {
  if (world === "farm") {
    return {
      visualStyle: profile === "recovering" ? "soft_rain" : profile === "elite" ? "golden_harvest" : "balanced_growth",
      companionStyle: profile === "performer" || profile === "elite" ? "celebrating_guardian" : "calm_guardian",
    }
  }

  if (world === "body") {
    return {
      visualStyle: profile === "recovering" ? "recovery_gym" : profile === "elite" ? "elite_arena" : "training_room",
      companionStyle: profile === "performer" || profile === "elite" ? "intense_coach" : "supportive_coach",
    }
  }

  return {
    visualStyle: "clean_focus",
    companionStyle: "supportive_assistant",
  }
}
