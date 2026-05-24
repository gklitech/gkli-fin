import type { GXEmotionalFlow, GXMobileQuickAction, GXPolishRuntime, GXWorldKey } from "../shared/polish-types"
import { GXPolishedSection } from "../components/gx-polished-section"
import { GXPolishedMobileHUD } from "../mobile/gx-polished-mobile-hud"

export function GXPolishRuntimePanel({ world = "classic", runtime, actions = [], flows = [] }: { world?: GXWorldKey; runtime?: GXPolishRuntime | null; actions?: GXMobileQuickAction[]; flows?: GXEmotionalFlow[] }) {
  return (
    <>
      <GXPolishedSection world={world} eyebrow="Sprint B" title="GX Experience Polish" description="Camada de UX, mobile, performance e continuidade emocional.">
        <div className="grid gap-4 md:grid-cols-3">
          <Stat label="Ações mobile" value={actions.length} />
          <Stat label="Fluxos ativos" value={flows.length} />
          <Stat label="Modo" value={runtime?.performance_mode ?? "balanced"} />
        </div>
      </GXPolishedSection>
      <GXPolishedMobileHUD world={world} actions={actions} />
    </>
  )
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return <div className="rounded-2xl border border-white/10 bg-zinc-950/40 p-4"><div className="text-xs uppercase tracking-wide text-white/40">{label}</div><div className="mt-1 text-2xl font-black">{value}</div></div>
}
