import type { GXVisualIntensity, GXWorldKey } from "../shared/visual-types"

export const GX_VISUAL_TOKENS = {
  classic: {
    glow: "from-cyan-500/20 to-emerald-500/10",
    accent: "cyan",
    ambient: "bg-cyan-500/10",
  },
  farm: {
    glow: "from-emerald-500/20 to-lime-500/10",
    accent: "emerald",
    ambient: "bg-emerald-500/10",
  },
  body: {
    glow: "from-orange-500/20 to-red-500/10",
    accent: "orange",
    ambient: "bg-orange-500/10",
  },
} as const

export function resolveVisualScale(intensity: GXVisualIntensity) {
  if (intensity === "minimal") {
    return {
      particles: 4,
      blur: "blur-2xl",
      opacity: "opacity-40",
      duration: "duration-500",
    }
  }

  if (intensity === "immersive") {
    return {
      particles: 14,
      blur: "blur-3xl",
      opacity: "opacity-80",
      duration: "duration-1000",
    }
  }

  return {
    particles: 8,
    blur: "blur-3xl",
    opacity: "opacity-60",
    duration: "duration-700",
  }
}

export function resolveWorldVisualTokens(world: GXWorldKey) {
  return GX_VISUAL_TOKENS[world] ?? GX_VISUAL_TOKENS.classic
}
