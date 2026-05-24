import Link from 'next/link'
import type { ReactNode } from 'react'

type GXShellProps = {
  title: string
  subtitle: string
  active?: 'hub' | 'farm' | 'body'
  mode?: 'farm' | 'body'
  children: ReactNode
}

export function GXShell({ title, subtitle, active = 'hub', mode = 'farm', children }: GXShellProps) {
  return (
    <main className={`gx-shell ${mode === 'body' ? 'body' : ''}`}>
      <div className="gx-phone">
        <header className="gx-topbar">
          <div className="gx-topbar-row">
            <div>
              <h1 className="gx-title">{title}</h1>
              <p className="gx-subtitle">{subtitle}</p>
            </div>
            <Link href="/app" className="gx-back">
              FIN
            </Link>
          </div>
        </header>

        <div className="gx-content">{children}</div>

        <nav className="gx-bottom-nav" aria-label="Navegação GX">
          <Link href="/app/gx" className={`gx-nav-link ${active === 'hub' ? 'active' : ''}`}>
            <div className="gx-nav-icon">✨</div>
            GX
          </Link>
          <Link href="/app/gx/farm" className={`gx-nav-link ${active === 'farm' ? 'active' : ''}`}>
            <div className="gx-nav-icon">🌱</div>
            Farm
          </Link>
          <Link href="/app/gx/body" className={`gx-nav-link body ${active === 'body' ? 'active' : ''}`}>
            <div className="gx-nav-icon">💪</div>
            Body
          </Link>
        </nav>
      </div>
    </main>
  )
}
