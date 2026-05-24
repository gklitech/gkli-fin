export function BodyEnergyPulse({ intensity = 1 }: { intensity?: number }) {
  const rings = intensity >= 3 ? 5 : intensity === 2 ? 3 : 2

  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      {Array.from({ length: rings }).map((_, index) => (
        <div
          key={index}
          className="absolute left-1/2 top-1/2 rounded-full border border-orange-300/10"
          style={{
            width: `${220 + index * 120}px`,
            height: `${220 + index * 120}px`,
            transform: "translate(-50%, -50%)",
            animation: `gx-energy-pulse ${3 + index}s ease-out infinite`,
          }}
        />
      ))}
    </div>
  )
}
