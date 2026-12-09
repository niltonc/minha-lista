import { useState, type CSSProperties, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { DeleteListDialog } from '../components/DeleteListDialog'
import { ErrorNote, Loading } from '../components/Feedback'
import { GiftForm } from '../components/GiftForm'
import { GiftThumb } from '../components/GiftThumb'
import { Modal } from '../components/Modal'
import { PixSettings } from '../components/PixSettings'
import { Switch } from '../components/Switch'
import { ThemePicker } from '../components/ThemePicker'
import { eventTypeById, modeById, themeById } from '../lib/data'
import { brl, formatDateTime } from '../lib/format'
import { useAuth } from '../lib/auth'
import { actions, fetchOwnerList, useAction, useQuery } from '../lib/db'
import { giftDone, giftRaised, listStats } from '../lib/gifts'
import type { Gift, GiftList } from '../lib/types'

type Tab = 'presentes' | 'presencas' | 'recados' | 'ajustes'

const TABS: { id: Tab; label: string }[] = [
  { id: 'presentes', label: 'Presentes' },
  { id: 'presencas', label: 'Presenças' },
  { id: 'recados', label: 'Recados' },
  { id: 'ajustes', label: 'Ajustes' },
]

function ShareBox({ list }: { list: GiftList }) {
  const [copied, setCopied] = useState(false)
  const url = `${window.location.origin}/l/${list.slug}`
  const whatsapp = `https://wa.me/?text=${encodeURIComponent(`${list.title} — escolha seu presente: ${url}`)}`

  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt('Copie o link da lista:', url)
    }
  }

  return (
    <div className="share">
      <label htmlFor="share-url">Link para os convidados</label>
      <div className="share__row">
        <input id="share-url" readOnly value={url} onFocus={(e) => e.target.select()} />
        <button type="button" className="btn btn--primary btn--small" onClick={copy}>
          {copied ? 'Link copiado' : 'Copiar link'}
        </button>
        <a className="btn btn--ghost btn--small" href={whatsapp} target="_blank" rel="noreferrer">
          Enviar no WhatsApp
        </a>
      </div>
    </div>
  )
}

function GiftsTab({ list }: { list: GiftList }) {
  const [editing, setEditing] = useState<Gift | 'new' | null>(null)
  const saving = useAction()
  const removing = useAction()

  function closeForm() {
    setEditing(null)
    saving.clearError()
  }

  const [removingGift, setRemovingGift] = useState<Gift | null>(null)

  function closeRemove() {
    setRemovingGift(null)
    removing.clearError()
  }

  async function confirmRemove() {
    if (!removingGift) return
    const ok = await removing.run(async () => {
      await actions.removeGift(removingGift.id)
      return true
    })
    if (ok) setRemovingGift(null)
  }

  return (
    <>
      <div className="panel__bar">
        <p>
          {list.gifts.length === 0
            ? 'Nenhum presente na lista ainda.'
            : `${list.gifts.length} ${list.gifts.length === 1 ? 'presente' : 'presentes'} na lista`}
        </p>
        <button type="button" className="btn btn--primary" onClick={() => setEditing('new')}>
          Adicionar presente
        </button>
      </div>

      {list.gifts.length === 0 ? (
        <div className="empty empty--inline">
          <p>Adicione o primeiro presente para os convidados terem o que escolher.</p>
        </div>
      ) : (
        <ul className="gift-rows">
          {list.gifts.map((gift) => {
            const mode = modeById(gift.mode)
            const done = giftDone(gift)
            const raised = giftRaised(gift)
            return (
              <li key={gift.id} className={`gift-row${done ? ' gift-row--done' : ''}`}>
                <span className="gift-row__thumb" aria-hidden="true">
                  <GiftThumb gift={gift} />
                </span>
                <div className="gift-row__main">
                  <strong>{gift.name}</strong>
                  <span className="gift-row__meta">
                    <span className={`pill pill--${gift.mode}`}>
                      {mode.emoji} {mode.label}
                    </span>
                    {gift.price > 0 && <span>{brl(gift.price)}</span>}
                    {gift.note && <span>{gift.note}</span>}
                  </span>
                  {gift.mode === 'vaquinha' && (
                    <div className="progress" aria-hidden="true">
                      <span style={{ width: `${Math.min(100, (raised / gift.price) * 100)}%` }} />
                    </div>
                  )}
                </div>
                <span className="gift-row__status">
                  {gift.mode === 'vaquinha'
                    ? `${brl(raised)} de ${brl(gift.price)}`
                    : done
                      ? 'Já presenteado'
                      : 'Disponível'}
                </span>
                <div className="gift-row__actions">
                  <button type="button" className="link-btn" onClick={() => setEditing(gift)}>
                    Editar
                  </button>
                  <button type="button" className="link-btn link-btn--danger" onClick={() => setRemovingGift(gift)}>
                    Remover
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <Modal
        open={editing !== null}
        title={editing === 'new' ? 'Adicionar presente' : 'Editar presente'}
        onClose={closeForm}
      >
        {editing !== null && (
          <GiftForm
            key={editing === 'new' ? 'new' : editing.id}
            initial={editing === 'new' ? undefined : editing}
            busy={saving.pending}
            error={saving.error}
            onCancel={closeForm}
            onSubmit={async (input) => {
              const ok = await saving.run(async () => {
                if (editing === 'new') await actions.addGift(list.id, input, list.gifts.length)
                else await actions.updateGift(editing.id, input)
                return true
              })
              if (ok) setEditing(null)
            }}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={removingGift !== null}
        title="Remover presente"
        confirmLabel="Remover presente"
        busy={removing.pending}
        error={removing.error}
        onConfirm={confirmRemove}
        onCancel={closeRemove}
      >
        {removingGift?.contributions.length
          ? `“${removingGift.name}” já recebeu contribuições. Ao remover, elas também saem da lista.`
          : `“${removingGift?.name}” sai da lista e os convidados deixam de ver este presente.`}
      </ConfirmDialog>
    </>
  )
}

/** Liga ou desliga o formulário “Confirme sua presença” da página dos convidados. */
function RsvpSwitch({ list }: { list: GiftList }) {
  const toggling = useAction()
  return (
    <>
      <Switch
        checked={list.rsvpEnabled}
        disabled={toggling.pending}
        onChange={(rsvpEnabled) => toggling.run(() => actions.updateList(list.id, { rsvpEnabled }))}
        label="Confirmação de presença"
        hint={
          list.rsvpEnabled
            ? 'A página dos convidados mostra o formulário “Confirme sua presença”.'
            : 'O formulário “Confirme sua presença” não aparece para os convidados.'
        }
      />
      <ErrorNote message={toggling.error} />
    </>
  )
}

function RsvpTab({ list }: { list: GiftList }) {
  return (
    <>
      <div className="panel__switch">
        <RsvpSwitch list={list} />
      </div>
      <RsvpAnswers list={list} />
    </>
  )
}

function RsvpAnswers({ list }: { list: GiftList }) {
  const removing = useAction()
  const [removingRsvp, setRemovingRsvp] = useState<GiftList['rsvps'][number] | null>(null)

  async function confirmRemove() {
    if (!removingRsvp) return
    const ok = await removing.run(async () => {
      await actions.removeRsvp(removingRsvp.id)
      return true
    })
    if (ok) setRemovingRsvp(null)
  }

  if (list.rsvps.length === 0) {
    return (
      <div className="empty empty--inline">
        <p>
          {list.rsvpEnabled
            ? 'Ninguém respondeu ainda. As confirmações aparecem aqui assim que chegarem.'
            : 'Ligue a chave acima para os convidados poderem responder.'}
        </p>
      </div>
    )
  }

  const yes = list.rsvps.filter((r) => r.attending)
  const people = yes.reduce((sum, r) => sum + 1 + r.companions, 0)

  return (
    <>
      <p className="panel__summary">
        {people} {people === 1 ? 'pessoa confirmada' : 'pessoas confirmadas'} em {yes.length}{' '}
        {yes.length === 1 ? 'resposta' : 'respostas'}; {list.rsvps.length - yes.length} não{' '}
        {list.rsvps.length - yes.length === 1 ? 'vai' : 'vão'}.
      </p>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Nome</th>
              <th>Resposta</th>
              <th>Acompanhantes</th>
              <th>Recado</th>
              <th><span className="sr-only">Ações</span></th>
            </tr>
          </thead>
          <tbody>
            {list.rsvps.map((r) => (
              <tr key={r.id}>
                <td>{r.name}</td>
                <td>
                  <span className={`pill ${r.attending ? 'pill--yes' : 'pill--no'}`}>
                    {r.attending ? 'Vai' : 'Não vai'}
                  </span>
                </td>
                <td>{r.attending ? r.companions : '—'}</td>
                <td>{r.message || '—'}</td>
                <td>
                  <button
                    type="button"
                    className="link-btn link-btn--danger"
                    onClick={() => setRemovingRsvp(r)}
                  >
                    Remover
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        open={removingRsvp !== null}
        title="Remover resposta"
        confirmLabel="Remover resposta"
        busy={removing.pending}
        error={removing.error}
        onConfirm={confirmRemove}
        onCancel={() => {
          setRemovingRsvp(null)
          removing.clearError()
        }}
      >
        A resposta de {removingRsvp?.name} sai da lista de presenças.
      </ConfirmDialog>
    </>
  )
}

function MessagesTab({ list }: { list: GiftList }) {
  const [revealed, setRevealed] = useState(false)
  const hidden = list.surprise && !revealed

  const entries = list.gifts
    .flatMap((gift) => gift.contributions.map((c) => ({ gift, c })))
    .sort((a, b) => b.c.createdAt.localeCompare(a.c.createdAt))

  if (entries.length === 0) {
    return (
      <div className="empty empty--inline">
        <p>Quando alguém der um presente, o nome e o recado aparecem aqui.</p>
      </div>
    )
  }

  return (
    <>
      {list.surprise && (
        <div className="panel__bar">
          <p>Modo surpresa ligado: os nomes ficam escondidos até você revelar.</p>
          <button type="button" className="btn btn--ghost btn--small" onClick={() => setRevealed((v) => !v)}>
            {revealed ? 'Esconder nomes' : 'Revelar nomes'}
          </button>
        </div>
      )}
      <ul className="messages">
        {entries.map(({ gift, c }) => (
          <li key={c.id} className="message">
            <span className="message__thumb" aria-hidden="true">{gift.emoji}</span>
            <div>
              <p className="message__title">
                <strong>{hidden ? 'Alguém' : c.guestName}</strong>{' '}
                {c.amount > 0 && gift.mode === 'vaquinha'
                  ? `contribuiu com ${brl(c.amount)} para ${gift.name}`
                  : `deu ${gift.name}`}
              </p>
              {c.message && !hidden && <p className="message__text">“{c.message}”</p>}
              <p className="message__meta">{formatDateTime(c.createdAt)}</p>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}

function SettingsTab({ list }: { list: GiftList }) {
  const navigate = useNavigate()
  const [title, setTitle] = useState(list.title)
  const [date, setDate] = useState(list.date)
  const [location, setLocation] = useState(list.location)
  const [description, setDescription] = useState(list.description)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const saving = useAction()
  const toggling = useAction()

  async function save(e: FormEvent) {
    e.preventDefault()
    if (!title.trim()) {
      setError('A lista precisa de um nome.')
      return
    }
    const ok = await saving.run(async () => {
      await actions.updateList(list.id, {
        title: title.trim(),
        date,
        location: location.trim(),
        description: description.trim(),
      })
      return true
    })
    if (!ok) return
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const deleting = useAction()

  async function remove() {
    const ok = await deleting.run(async () => {
      await actions.deleteList(list.id)
      return true
    })
    if (ok) navigate('/minhas-listas')
  }

  const change = (changes: Parameters<typeof actions.updateList>[1]) =>
    toggling.run(() => actions.updateList(list.id, changes))

  return (
    <div className="settings">
      <form className="form" onSubmit={save} noValidate>
        <div className="field">
          <label htmlFor="set-title">Nome da lista</label>
          <input
            id="set-title"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value)
              setError('')
            }}
            aria-invalid={!!error}
            maxLength={80}
          />
          {error && <p className="field__error">{error}</p>}
        </div>
        <div className="field-row">
          <div className="field">
            <label htmlFor="set-date">Data do evento</label>
            <input id="set-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="set-location">Local</label>
            <input id="set-location" value={location} onChange={(e) => setLocation(e.target.value)} />
          </div>
        </div>
        <div className="field">
          <label htmlFor="set-description">Recado para os convidados</label>
          <textarea
            id="set-description"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <ErrorNote message={saving.error} />
        <div className="form__actions form__actions--start">
          <button type="submit" className="btn btn--primary" disabled={saving.pending}>
            {saving.pending ? 'Salvando…' : saved ? 'Alterações salvas' : 'Salvar alterações'}
          </button>
        </div>
      </form>

      <PixSettings key={list.pixKey} list={list} />

      <ErrorNote message={toggling.error} />

      <fieldset className="field">
        <legend>Cor da página</legend>
        <ThemePicker value={list.theme} onChange={(theme) => change({ theme })} />
      </fieldset>

      <RsvpSwitch list={list} />

      <Switch
        checked={list.surprise}
        disabled={toggling.pending}
        onChange={(surprise) => change({ surprise })}
        label="Modo surpresa"
        hint="Esconde no painel quem deu cada presente até você revelar."
      />

      <div className="danger">
        <div>
          <strong>Apagar lista</strong>
          <p>Remove a lista, os presentes e todas as respostas.</p>
        </div>
        <button type="button" className="btn btn--danger btn--small" onClick={() => setConfirmingDelete(true)}>
          Apagar lista
        </button>
      </div>

      <DeleteListDialog
        list={confirmingDelete ? list : null}
        busy={deleting.pending}
        error={deleting.error}
        onConfirm={remove}
        onCancel={() => {
          setConfirmingDelete(false)
          deleting.clearError()
        }}
      />
    </div>
  )
}

export default function ManageList() {
  const { id = '' } = useParams()
  const { user, ready } = useAuth()
  const query = useQuery(`owner-list:${id}:${user?.uid ?? ''}`, ready && user ? () => fetchOwnerList(id) : null)
  const list = query.data ?? null
  const [tab, setTab] = useState<Tab>('presentes')

  if (!ready || query.loading) {
    return (
      <div className="page">
        <div className="container">
          <Loading>Abrindo o painel…</Loading>
        </div>
      </div>
    )
  }

  if (!list && query.error) {
    return (
      <div className="page">
        <div className="container">
          <ErrorNote message={query.error} onRetry={query.reload} />
        </div>
      </div>
    )
  }

  if (!list) {
    return (
      <div className="page">
        <div className="container">
          <div className="empty">
            <span className="empty__emoji" aria-hidden="true">🔎</span>
            <h1>Lista não encontrada</h1>
            <p>Ela pode ter sido apagada, ou pertence a outra conta. Entre com a conta que criou a lista.</p>
            <Link to="/minhas-listas" className="btn btn--primary">
              Ver minhas listas
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const type = eventTypeById(list.eventType)
  const theme = themeById(list.theme)
  const stats = listStats(list)

  return (
    <div
      className="page"
      style={{ '--accent': theme.color, '--accent-wash': theme.wash } as CSSProperties}
    >
      <div className="container">
        <Link to="/minhas-listas" className="back-link">
          Minhas listas
        </Link>
        <div className="page__bar">
          <div className="panel__title">
            <span className="panel__emoji" aria-hidden="true">{type.emoji}</span>
            <div>
              <h1 className="page__title">{list.title}</h1>
              <p className="page__lead">{type.label}</p>
            </div>
          </div>
          <Link to={`/l/${list.slug}`} className="btn btn--ghost">
            Ver como convidado
          </Link>
        </div>

        <ShareBox list={list} />

        <dl className="stats">
          <div>
            <dt>Presentes dados</dt>
            <dd>
              {stats.done} <small>de {stats.total}</small>
            </dd>
          </div>
          <div>
            <dt>Recebido em dinheiro</dt>
            <dd>{brl(stats.raised)}</dd>
          </div>
          <div>
            <dt>Pessoas confirmadas</dt>
            <dd>{stats.going}</dd>
          </div>
        </dl>

        <div className="tabs" role="tablist" aria-label="Seções do painel">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={tab === t.id}
              aria-controls="tab-panel"
              className="tabs__tab"
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div id="tab-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="panel">
          {tab === 'presentes' && <GiftsTab list={list} />}
          {tab === 'presencas' && <RsvpTab list={list} />}
          {tab === 'recados' && <MessagesTab list={list} />}
          {tab === 'ajustes' && <SettingsTab key={list.id} list={list} />}
        </div>
      </div>
    </div>
  )
}
