import { useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { DeleteListDialog } from '../components/DeleteListDialog'
import { ErrorNote, Loading } from '../components/Feedback'
import { useAuth } from '../lib/auth'
import { eventTypeById, themeById } from '../lib/data'
import { actions, fetchMyLists, useAction, useQuery } from '../lib/db'
import { signInWithGoogle, signOut } from '../lib/firebase'
import { brl, countdownLabel, formatDate } from '../lib/format'
import { listStats } from '../lib/gifts'
import { forgetLegacyList, useLegacyLists } from '../lib/legacy'
import type { GiftList } from '../lib/types'

/** Quem está logado e como guardar o acesso às listas. */
function AccountNote({ hasLists }: { hasLists: boolean }) {
  const { user } = useAuth()
  const { run, pending, error } = useAction()

  if (user && !user.isAnonymous) {
    return (
      <div className="account">
        <p>
          Conectado como <strong>{user.email ?? user.name ?? 'sua conta Google'}</strong>.
        </p>
        <button type="button" className="btn btn--ghost btn--small" disabled={pending} onClick={() => run(signOut)}>
          Sair
        </button>
        <ErrorNote message={error} />
      </div>
    )
  }

  return (
    <div className="account">
      <p>
        {hasLists
          ? 'O acesso a estas listas está ligado a este navegador. Entre com o Google para abri-las em qualquer aparelho e não perder o acesso.'
          : 'Já criou uma lista em outro aparelho? Entre com o Google para vê-la aqui.'}
      </p>
      <button
        type="button"
        className="btn btn--ghost btn--small"
        disabled={pending}
        onClick={() => run(signInWithGoogle)}
      >
        Entrar com Google
      </button>
      <ErrorNote message={error} />
    </div>
  )
}

/** Listas da versão anterior, que ficaram só neste navegador e ainda não estão no banco. */
function LegacyImport() {
  const legacy = useLegacyLists()
  const { run, pending, error } = useAction()
  if (legacy.length === 0) return null

  const titles = legacy.map((l) => `“${l.title}”`).join(', ')
  const many = legacy.length > 1

  const importAll = () =>
    run(async () => {
      // Uma por vez: cada lista só sai do navegador depois de gravada no banco.
      for (const list of legacy) {
        await actions.importLegacyList(list)
        forgetLegacyList(list.id)
      }
    })

  return (
    <div className="banner legacy" role="status">
      <p>
        <strong>
          {many
            ? `${legacy.length} listas ainda estão só neste navegador`
            : 'Uma lista ainda está só neste navegador'}
          :
        </strong>{' '}
        {titles}. {many ? 'Elas foram criadas' : 'Ela foi criada'} na versão anterior do site e não{' '}
        {many ? 'estão' : 'está'} no banco de dados, por isso o link dos convidados não abre.
      </p>
      <button type="button" className="btn btn--primary btn--small" disabled={pending} onClick={importAll}>
        {pending ? 'Trazendo…' : many ? 'Trazer as listas para o banco' : 'Trazer a lista para o banco'}
      </button>
      <ErrorNote message={error} />
    </div>
  )
}

export default function MyLists() {
  const { user, ready } = useAuth()
  const query = useQuery(`my-lists:${user?.uid ?? ''}`, ready && user ? fetchMyLists : null)
  const lists = query.data ?? []
  const waiting = !ready || query.loading
  const [deleting, setDeleting] = useState<GiftList | null>(null)
  const deletion = useAction()

  async function confirmDelete() {
    if (!deleting) return
    const ok = await deletion.run(async () => {
      await actions.deleteList(deleting.id)
      return true
    })
    if (ok) setDeleting(null)
  }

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

        <ErrorNote message={query.error} onRetry={query.reload} />
        <LegacyImport />

        {waiting ? (
          <Loading>Carregando suas listas…</Loading>
        ) : lists.length === 0 ? (
          !query.error && (
            <div className="empty">
              <span className="empty__emoji" aria-hidden="true">🎁</span>
              <h2>Você ainda não tem nenhuma lista</h2>
              <p>Crie a primeira agora e compartilhe o link com os convidados.</p>
              <Link to="/criar" className="btn btn--primary btn--large">
                Criar minha lista
              </Link>
            </div>
          )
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
                    <button type="button" className="link-btn link-btn--danger list-card__delete" onClick={() => setDeleting(list)}>
                      Apagar lista
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}

        <DeleteListDialog
          list={deleting}
          busy={deletion.pending}
          error={deletion.error}
          onConfirm={confirmDelete}
          onCancel={() => {
            setDeleting(null)
            deletion.clearError()
          }}
        />

        {!waiting && <AccountNote hasLists={lists.length > 0} />}
      </div>
    </div>
  )
}
