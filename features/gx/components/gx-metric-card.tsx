type GXMetricCardProps = {
  label: string
  value: string | number
  helper?: string
}

export function GXMetricCard({ label, value, helper }: GXMetricCardProps) {
  return (
    <div className="rounded-3xl border border-[#E6DDCF] bg-[#FFFDF8] p-4 shadow-sm">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-medium text-slate-900">{value}</p>
      {helper ? <p className="mt-1 text-xs text-slate-500">{helper}</p> : null}
    </div>
  )
}
