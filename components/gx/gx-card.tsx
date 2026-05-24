import type { ReactNode } from 'react'

type GXCardProps = { title?: string; children: ReactNode; className?: string }

export function GXCard({ title, children, className = '' }: GXCardProps) {
  return <section className={`gx-card ${className}`}>{title ? <h2 className="gx-card-title">{title}</h2> : null}{children}</section>
}
