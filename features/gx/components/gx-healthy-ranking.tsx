import type { GXMonthlyRankingItem } from '../types'

type Props = {
  ranking: GXMonthlyRankingItem[]
  currentUserId: string
}

function labelFaixa(faixa: string) {
  if (faixa === 'excelente') return 'Excelente'
  if (faixa === 'forte') return 'Forte'
  if (faixa === 'em_crescimento') return 'Em crescimento'
  return 'Inicial'
}

export function GXHealthyRanking({ ranking, currentUserId }: Props) {
  return (
    <section className="gx-panel gx-ranking-panel">
      <p className="gx-panel-eyebrow">Ranking saudável</p>
      <h2>Consistência do mês</h2>
      <p className="gx-panel-copy">Comparação por disciplina e presença. Nunca por patrimônio, renda ou saldo.</p>

      <div className="gx-ranking-list">
        {ranking.length === 0 ? (
          <div className="gx-empty-soft">
            <span>🌱</span>
            <p>Ainda não há dados suficientes para ranking neste mês.</p>
          </div>
        ) : (
          ranking.map((item, index) => {
            const isMe = item.user_id === currentUserId
            return (
              <article
                key={`${item.user_id}-${item.carteira_id ?? 'global'}`}
                className={`gx-ranking-row ${isMe ? 'is-current-user' : ''}`}
              >
                <div className="gx-ranking-position">{index + 1}</div>
                <div>
                  <h3>{isMe ? 'Você' : `Participante ${index + 1}`}</h3>
                  <p>{item.dias_ativos} dia(s) ativos · {item.eventos_mes} evento(s)</p>
                </div>
                <div className="gx-ranking-score">
                  <strong>{item.gx_mes}</strong>
                  <span>{labelFaixa(item.faixa_consistencia)}</span>
                </div>
              </article>
            )
          })
        )}
      </div>
    </section>
  )
}
