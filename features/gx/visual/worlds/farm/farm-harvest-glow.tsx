export function FarmHarvestGlow({ intensity = 1 }: { intensity?: number }) {
  return (
    <div className="pointer-events-none absolute inset-0 z-0">
      <div
        className="absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-yellow-400/10 blur-3xl"
        style={{
          opacity: Math.min(0.7, 0.2 + intensity * 0.15),
          animation: "gx-harvest-glow 4s ease-in-out infinite",
        }}
      />
    </div>
  )
}
