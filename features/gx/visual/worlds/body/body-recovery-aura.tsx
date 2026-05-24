export function BodyRecoveryAura() {
  return (
    <div className="pointer-events-none absolute inset-0 z-0">
      <div className="absolute inset-0 bg-blue-500/5" />
      <div
        className="absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-400/10 blur-3xl"
        style={{ animation: "gx-recovery-breath 5s ease-in-out infinite" }}
      />
    </div>
  )
}
