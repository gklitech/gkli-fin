import type { GXEmotionalFlow, GXMobileQuickAction, GXPolishRuntime, GXWorldKey } from "@/features/gx/polish/shared/polish-types"
import { GXPolishRuntimePanel } from "@/features/gx/polish/integration/gx-polish-runtime-panel"

export function GXSprintBIntegrationSample({ world = "classic", runtime, actions = [], flows = [] }: { world?: GXWorldKey; runtime?: GXPolishRuntime | null; actions?: GXMobileQuickAction[]; flows?: GXEmotionalFlow[] }) {
  return <GXPolishRuntimePanel world={world} runtime={runtime} actions={actions} flows={flows} />
}
