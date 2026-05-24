import type { GXWorldKey } from "../shared/polish-types"
import { resolvePolishedWorldClass } from "../visual/visual-polish-engine"

export function GXPolishedSection({ world = "classic", eyebrow, title, description, children }: { world?: GXWorldKey; eyebrow?: string; title: string; description?: string; children?: React.ReactNode }) {
  return (
    <section className={`rounded-3xl border p-6 text-white shadow-xl ${resolvePolishedWorldClass(world)}`}>
      {eyebrow && <div className="text-sm font-semibold uppercase tracking-wide text-white/50">{eyebrow}</div>}
      <h2 className="mt-2 text-3xl font-black">{title}</h2>
      {description && <p className="mt-2 max-w-2xl text-white/60">{description}</p>}
      {children && <div className="mt-6">{children}</div>}
    </section>
  )
}
