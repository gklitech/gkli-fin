import type { GXAchievement } from '../types'

const ICONS: Record<string, string> = {
  primeiro_cultivo: '🌱',
  acordo_com_numeros: '🤝',
  colheita_do_mes: '🌾',
  safra_consistente: '🔥',
  rotina_em_crescimento: '🌿',
  mes_em_movimento: '☀️',
  primeira_organizacao: '✨',
  primeira_conciliacao: '🔗',
  mes_fechado: '📆',
  semana_consistente: '🪴',
  gx_streak_3: '🌱',
  gx_streak_7: '🌾',
  gx_streak_30: '🏆',
  gx_100: '✦',
  gx_500: '🌳',
  gx_1000: '👑',
}

type Props = {
  achievements: GXAchievement[]
}

export function GXAchievementsPanel({ achievements }: Props) {
  const unlocked = achievements.filter((achievement) => achievement.unlocked)
  const locked = achievements.filter((achievement) => !achievement.unlocked)
  const progress = achievements.length ? Math.round((unlocked.length / achievements.length) * 100) : 0

  return (
    <section className="gx-panel gx-achievements-panel">
      <div className="gx-panel-header">
        <div>
          <p className="gx-panel-eyebrow">Conquistas GX</p>
          <h2>Sua safra de evolução</h2>
          <p className="gx-panel-copy">Pequenas vitórias operacionais viram sinais visíveis de consistência.</p>
        </div>
        <div className="gx-achievements-score">
          <strong>{unlocked.length}</strong>
          <span>de {achievements.length}</span>
        </div>
      </div>

      <div className="gx-thin-progress">
        <span style={{ width: `${progress}%` }} />
      </div>

      {achievements.length === 0 ? (
        <div className="gx-empty-soft gx-empty-large">
          <span>🏅</span>
          <h2>Conquistas ainda em preparo</h2>
          <p>Assim que as regras de conquistas forem ativadas, seus marcos de evolução aparecem aqui.</p>
        </div>
      ) : (
        <div className="gx-achievements-grid">
          {[...unlocked, ...locked].map((achievement) => (
          <article
            key={achievement.id}
            className={`gx-achievement-card ${achievement.unlocked ? 'is-unlocked' : 'is-locked'}`}
          >
            <div className="gx-achievement-icon">{ICONS[achievement.codigo] ?? '🏅'}</div>
            <div>
              <h3>{achievement.nome}</h3>
              <p>{achievement.descricao ?? 'Conquista ligada à sua evolução GX.'}</p>
              <span>{achievement.unlocked ? 'Desbloqueada' : 'Ainda em cultivo'}</span>
            </div>
          </article>
          ))}
        </div>
      )}
    </section>
  )
}
