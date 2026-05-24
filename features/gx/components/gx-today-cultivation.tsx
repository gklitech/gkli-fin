import type { GXEmotionalFeedItem, GXMoodState } from '../types'

type Props = {
  mood: GXMoodState
  feed: GXEmotionalFeedItem[]
}

function toneLabel(tone: GXEmotionalFeedItem['tone']) {
  if (tone === 'care') return 'cuidado'
  if (tone === 'growth') return 'evolução'
  if (tone === 'strong') return 'consistência'
  if (tone === 'celebration') return 'colheita'
  return 'presença'
}

export function GXTodayCultivation({ mood, feed }: Props) {
  const primary = feed[0]

  return (
    <section className={`gx-panel gx-today-cultivation ${mood.className}`}>
      <div className="gx-panel-header">
        <div>
          <p className="gx-panel-eyebrow">Hoje no seu cultivo</p>
          <h2>{mood.title}</h2>
        </div>
        <div className="gx-mood-orb" aria-hidden="true">
          <span>{mood.icon}</span>
        </div>
      </div>

      <p className="gx-panel-copy">{primary?.mensagem ?? mood.description}</p>

      <div className="gx-mood-climate">
        <span>Clima GX</span>
        <strong>{mood.climate}</strong>
      </div>

      <div className="gx-emotional-feed-list">
        {feed.slice(0, 3).map((item) => (
          <article key={item.id} className={`gx-emotional-feed-item gx-feed-${item.tone}`}>
            <div>
              <span>{toneLabel(item.tone)}</span>
              <h3>{item.titulo}</h3>
              <p>{item.mensagem}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
