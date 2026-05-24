import type { GXP3MemoryItem, GXProfile } from '../types'

type Props = {
  profile: GXProfile | null
  memory: GXP3MemoryItem[]
}

function fallbackMemory(profile: GXProfile | null) {
  if (!profile || profile.gx_total === 0) {
    return [
      {
        id: 'fallback-start',
        titulo: 'Primeira memória em preparo',
        descricao: 'O GX ainda está esperando os primeiros sinais para formar sua história visual.',
        relevancia: 1,
      },
    ]
  }

  return [
    {
      id: 'fallback-total',
      titulo: `${profile.gx_total} GX acumulados`,
      descricao: 'Sua organização já deixou uma marca permanente na fazenda.',
      relevancia: Math.min(5, Math.max(1, profile.nivel)),
    },
    {
      id: 'fallback-streak',
      titulo: `${profile.maior_streak} dia(s) como melhor sequência`,
      descricao: 'Essa é uma das raízes mais importantes do seu cultivo financeiro.',
      relevancia: Math.min(5, Math.max(1, Math.ceil(profile.maior_streak / 7))),
    },
  ]
}

export function GXP3MemoryGarden({ profile, memory }: Props) {
  const items = memory.length > 0 ? memory : fallbackMemory(profile)

  return (
    <section className="gx-panel gx-p3-memory">
      <div className="gx-panel-header">
        <div>
          <p className="gx-panel-eyebrow">Memória visual</p>
          <h2>Raízes da fazenda</h2>
          <p className="gx-panel-copy">O GX começa a preservar aquilo que você construiu, mesmo quando o ritmo muda.</p>
        </div>
      </div>

      <div className="gx-p3-memory-grid">
        {items.slice(0, 4).map((item) => (
          <article key={item.id} className="gx-p3-memory-card">
            <div className="gx-p3-memory-root">🌰</div>
            <h3>{item.titulo}</h3>
            <p>{item.descricao}</p>
            <span>relevância {item.relevancia}</span>
          </article>
        ))}
      </div>
    </section>
  )
}
