export function FarmRainLayer({ intensity = 1 }: { intensity?: number }) {
  const drops = intensity >= 3 ? 28 : intensity === 2 ? 18 : 10

  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      {Array.from({ length: drops }).map((_, index) => (
        <span
          key={index}
          className="absolute h-8 w-px rounded-full bg-cyan-200/20"
          style={{
            left: `${(index * 17) % 100}%`,
            top: `${(index * 29) % 100}%`,
            animation: `gx-rain ${1.8 + (index % 5) * 0.2}s linear infinite`,
          }}
        />
      ))}
    </div>
  )
}
