import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { eventTypeById, themeById } from '../lib/data'
import { brl, countdownLabel, formatDate } from '../lib/format'
import { listStats, useLists } from '../lib/store'

export default function MyLists() {
  const lists = useLists()

  return (
    <div className="page">
      <div className="container">
        <div className="page__bar">
          <h1 className="page__title">Minhas listas</h1>
          {lists.length > 0 && (
            <Link to="/criar" className="btn btn--primary">
              Criar lista
            </Link>
          )}
        </div>

        {lists.length === 0 ? (
          <div className="empty">
            <span className="empty__emoji" aria-hidden="true">🎁</span>
            <h2>Você ainda não tem nenhuma lista</h2>
            <p>Crie a primeira agora e compartilhe o link com os convidados.</p>
            <Link to="/criar" className="btn btn--primary btn--large">
              Criar minha lista
            </Link>
          </div>
        ) : (
          <ul className="list-cards">
            {lists.map((list) => {
              const type = eventTypeById(list.eventType)
              const theme = themeById(list.theme)
              const stats = listStats(list)
              return (
                <li
                  key={list.id}
                  className="list-card"
                  style={{ '--accent': theme.color, '--accent-wash': theme.wash } as CSSProperties}
                >
                  <div className="list-card__head">
                    <span className="list-card__emoji" aria-hidden="true">{type.emoji}</span>
                    <div>
                      <h2>{list.title}</h2>
                      <p>
                        {type.label}
                        {list.date && ` — ${formatDate(list.date)} (${countdownLabel(list.date).toLowerCase()})`}
                      </p>
                    </div>
                  </div>
                  <dl className="list-card__stats">
                    <div>
                      <dt>Presentes dados</dt>
                      <dd>
                        {stats.done} de {stats.total}
                      </dd>
                    </div>
                    <div>
                      <dt>Recebido</dt>
                      <dd>{brl(stats.raised)}</dd>
                    </div>
                    <div>
                      <dt>Confirmados</dt>
                      <dd>{stats.going}</dd>
                    </div>
                  </dl>
                  <div className="list-card__actions">
                    <Link to={`/painel/${list.id}`} className="btn btn--primary btn--small">
                      Abrir painel
                    </Link>
                    <Link to={`/l/${list.slug}`} className="btn btn--ghost btn--small">
                      Ver como convidado
                    </Link>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
