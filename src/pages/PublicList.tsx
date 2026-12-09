import { useMemo, useState, type CSSProperties, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ErrorNote, Loading } from '../components/Feedback'
import { GiftThumb } from '../components/GiftThumb'
import { Logo } from '../components/Logo'
import { Modal } from '../components/Modal'
import { PixPayment } from '../components/PixPayment'
import { eventTypeById, modeById, themeById } from '../lib/data'
import { brl, countdownLabel, formatDate, parsePrice, priceToInput } from '../lib/format'
import { actions, fetchPublicList, useAction, useQuery } from '../lib/db'
import { DEMO_SLUG, useDemoList } from '../lib/demo'
import { giftDone, giftRaised, giftRemaining } from '../lib/gifts'
import { useLegacyLists } from '../lib/legacy'
import { isHttpUrl } from '../lib/linkPreview'
import type { Contribution, Gift, GiftList, Rsvp } from '../lib/types'

type Filter = 'todos' | 'disponiveis'
type Sort = 'lista' | 'menor' | 'maior'

type GiveInput = Pick<Contribution, 'guestName' | 'message' | 'amount' | 'method'>
type RsvpInput = Pick<Rsvp, 'name' | 'attending' | 'companions' | 'message'>

/** De onde vêm os dados da página: o banco ou a lista de exemplo em memória. */
interface ListSource {
  list: GiftList | null
  loading: boolean
  error: string | null
  reload: () => void
  give: (giftId: string, input: GiveInput) => Promise<void>
  rsvp: (listId: string, input: RsvpInput) => Promise<void>
}

function useDbSource(slug: string): ListSource {
  const query = useQuery(`public:${slug}`, () => fetchPublicList(slug))
  return {
    list: query.data ?? null,
    loading: query.loading,
    error: query.error,
    reload: query.reload,
    give: actions.addContribution,
    rsvp: actions.addRsvp,
  }
}

function useDemoSource(): ListSource {
  const demo = useDemoList()
  return {
    list: demo.list,
    loading: false,
    error: null,
    reload: () => {},
    give: demo.addContribution,
    rsvp: (_listId, input) => demo.addRsvp(input),
  }
}

function GiftCard({ gift, onPick }: { gift: Gift; onPick: () => void }) {
  const mode = modeById(gift.mode)
  const done = giftDone(gift)
  const raised = giftRaised(gift)

  return (
    <li className={`gift-card${done ? ' gift-card--done' : ''}`}>
      <div className="gift-card__thumb">
        <GiftThumb gift={gift} />
        {done && <span className="gift-card__stamp">Já presenteado</span>}
      </div>
      <div className="gift-card__body">
        <span className={`pill pill--${gift.mode}`}>
          {mode.emoji} {mode.label}
        </span>
        <h3>{gift.name}</h3>
        {gift.note && <p className="gift-card__note">{gift.note}</p>}

        {gift.mode === 'vaquinha' ? (
          <div className="gift-card__pool">
            <div
              className="progress"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={gift.price}
              aria-valuenow={Math.min(raised, gift.price)}
              aria-label={`Arrecadado para ${gift.name}`}
            >
              <span style={{ width: `${Math.min(100, (raised / gift.price) * 100)}%` }} />
            </div>
            <p>
              <strong>{brl(raised)}</strong> de {brl(gift.price)}
            </p>
          </div>
        ) : (
          gift.price > 0 && <p className="gift-card__price">{brl(gift.price)}</p>
        )}

        {!done && (
          <button type="button" className="btn btn--primary btn--block" onClick={onPick}>
            {mode.action}
          </button>
        )}
      </div>
    </li>
  )
}

function GiveFlow({
  gift,
  list,
  demo,
  onGive,
  onClose,
}: {
  gift: Gift
  list: GiftList
  demo: boolean
  onGive: ListSource['give']
  onClose: () => void
}) {
  const remaining = giftRemaining(gift)
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')
  const [amount, setAmount] = useState(gift.mode === 'vaquinha' ? '' : priceToInput(gift.price))
  const [method, setMethod] = useState<'pix' | 'cartao'>('pix')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [done, setDone] = useState<number | null>(null)
  const saving = useAction()
  // Só as modalidades em que o convidado compra por conta própria levam ao site.
  const siteUrl =
    (gift.mode === 'loja' || gift.mode === 'livre') && gift.storeUrl && isHttpUrl(gift.storeUrl) ? gift.storeUrl : ''

  const clearError = (key: string) =>
    setErrors((prev) => {
      if (!prev[key]) return prev
      const { [key]: _, ...rest } = prev
      return rest
    })

  function pickAmount(value: number) {
    setAmount(priceToInput(value))
    clearError('amount')
  }

  const paid = gift.mode === 'dinheiro' || gift.mode === 'vaquinha'
  // Com chave cadastrada, o Pix é de verdade: o convidado paga pelo app do banco.
  const realPix = paid && method === 'pix' && !!list.pixKey
  const typed = gift.mode === 'vaquinha' ? parsePrice(amount) : gift.price
  const pixAmount = !Number.isNaN(typed) && typed > 0 && typed <= remaining + 0.001 ? typed : null
  const quick = [50, 100, 200].filter((v) => v < remaining)

  async function submit(e: FormEvent) {
    e.preventDefault()
    const next: Record<string, string> = {}
    if (!name.trim()) next.name = 'Diga seu nome para o dono da lista saber quem presenteou.'

    let value = 0
    if (gift.mode === 'dinheiro') value = gift.price
    if (gift.mode === 'vaquinha') {
      value = parsePrice(amount)
      if (Number.isNaN(value) || value <= 0) next.amount = 'Digite um valor como 50,00.'
      else if (value > remaining) next.amount = `Faltam só ${brl(remaining)} para fechar a meta.`
    }

    setErrors(next)
    if (Object.keys(next).length) return

    const ok = await saving.run(async () => {
      await onGive(gift.id, {
        guestName: name.trim(),
        message: message.trim(),
        amount: value,
        method: paid ? method : gift.mode === 'loja' ? 'loja' : 'livre',
      })
      return true
    })
    if (ok) setDone(value)
  }

  if (done !== null) {
    return (
      <div className="give-done">
        <span className="give-done__emoji" aria-hidden="true">🎉</span>
        <h3>Presente confirmado</h3>
        <p>
          {done > 0
            ? `Sua contribuição de ${brl(done)} para “${gift.name}” foi registrada.`
            : `“${gift.name}” agora aparece como presenteado para os outros convidados.`}
        </p>
        <div className="give-done__actions">
          {siteUrl && (
            <a className="btn btn--primary" href={siteUrl} target="_blank" rel="noreferrer">
              {gift.mode === 'loja' ? 'Abrir a loja' : 'Abrir o site'}
            </a>
          )}
          <button type="button" className={`btn ${siteUrl ? 'btn--ghost' : 'btn--primary'}`} onClick={onClose}>
            Voltar para a lista
          </button>
        </div>
      </div>
    )
  }

  return (
    <form className="form" onSubmit={submit} noValidate>
      <div className="give-gift">
        <span className="give-gift__thumb" aria-hidden="true">{gift.emoji}</span>
        <div>
          <strong>{gift.name}</strong>
          <span>
            {gift.mode === 'vaquinha'
              ? `Faltam ${brl(remaining)} de ${brl(gift.price)}`
              : gift.price > 0
                ? brl(gift.price)
                : modeById(gift.mode).label}
          </span>
        </div>
      </div>

      {gift.mode === 'loja' && siteUrl && (
        <div className="notice">
          <p>Compre na loja e depois volte aqui para avisar, assim ninguém repete o presente.</p>
          <a className="btn btn--ghost btn--small" href={siteUrl} target="_blank" rel="noreferrer">
            Abrir a loja
          </a>
        </div>
      )}
      {gift.mode === 'livre' && (
        <div className="notice">
          <p>
            {siteUrl
              ? 'Veja no site a sugestão de quem fez a lista, ou compre onde preferir. Ao confirmar, o presente fica reservado no seu nome.'
              : 'Compre onde preferir. Ao confirmar, o presente fica reservado no seu nome.'}
          </p>
          {siteUrl && (
            <a className="btn btn--ghost btn--small" href={siteUrl} target="_blank" rel="noreferrer">
              Abrir o site
            </a>
          )}
        </div>
      )}

      {gift.mode === 'vaquinha' && (
        <div className="field">
          <label htmlFor="give-amount">Com quanto você quer contribuir?</label>
          <div className="input-prefix">
            <span aria-hidden="true">R$</span>
            <input
              id="give-amount"
              inputMode="decimal"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value)
                clearError('amount')
              }}
              placeholder="0,00"
              aria-invalid={!!errors.amount}
            />
          </div>
          <div className="quick">
            {quick.map((v) => (
              <button key={v} type="button" className="chip chip--button" onClick={() => pickAmount(v)}>
                {brl(v)}
              </button>
            ))}
            <button type="button" className="chip chip--button" onClick={() => pickAmount(remaining)}>
              Completar ({brl(remaining)})
            </button>
          </div>
          {errors.amount && <p className="field__error">{errors.amount}</p>}
        </div>
      )}

      <div className="field">
        <label htmlFor="give-name">Seu nome</label>
        <input
          id="give-name"
          value={name}
          onChange={(e) => {
            setName(e.target.value)
            clearError('name')
          }}
          autoComplete="name"
          aria-invalid={!!errors.name}
        />
        {errors.name && <p className="field__error">{errors.name}</p>}
      </div>

      <div className="field">
        <label htmlFor="give-message">
          Recado <span className="field__optional">(opcional)</span>
        </label>
        <textarea
          id="give-message"
          rows={2}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={240}
        />
      </div>

      {paid && (
        <fieldset className="field">
          <legend>Forma de pagamento</legend>
          <div className="choice-grid choice-grid--two">
            <label className="choice">
              <input type="radio" name="pay" checked={method === 'pix'} onChange={() => setMethod('pix')} />
              <span className="choice__box">Pix</span>
            </label>
            <label className="choice">
              <input type="radio" name="pay" checked={method === 'cartao'} onChange={() => setMethod('cartao')} />
              <span className="choice__box">Cartão de crédito</span>
            </label>
          </div>
          {realPix ? (
            <PixPayment
              pixKey={list.pixKey}
              name={list.pixName}
              city={list.pixCity}
              amount={pixAmount}
              description={gift.name}
              demo={demo}
            />
          ) : (
            <p className="field__hint">
              {method === 'pix'
                ? 'Pix simulado: quem fez a lista ainda não cadastrou uma chave, então nenhum valor é cobrado.'
                : 'Pagamento com cartão simulado: nenhum valor é cobrado.'}
            </p>
          )}
        </fieldset>
      )}

      <ErrorNote message={saving.error} />

      <div className="form__actions">
        <button type="button" className="btn btn--ghost" onClick={onClose}>
          Cancelar
        </button>
        <button type="submit" className="btn btn--primary" disabled={saving.pending}>
          {saving.pending && 'Enviando… '}
          {realPix && 'Já fiz o Pix'}
          {!realPix && gift.mode === 'dinheiro' && `Pagar ${brl(gift.price)}`}
          {!realPix && gift.mode === 'vaquinha' && 'Contribuir'}
          {gift.mode === 'loja' && 'Já comprei este presente'}
          {gift.mode === 'livre' && 'Vou dar este presente'}
        </button>
      </div>
    </form>
  )
}

function RsvpForm({ list, onRsvp }: { list: GiftList; onRsvp: ListSource['rsvp'] }) {
  const [name, setName] = useState('')
  const [attending, setAttending] = useState(true)
  const [companions, setCompanions] = useState(0)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [sent, setSent] = useState<boolean | null>(null)
  const saving = useAction()

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!name.trim()) {
      setError('Diga seu nome para confirmarmos a resposta.')
      return
    }
    const ok = await saving.run(async () => {
      await onRsvp(list.id, {
        name: name.trim(),
        attending,
        companions: attending ? companions : 0,
        message: message.trim(),
      })
      return true
    })
    if (ok) setSent(attending)
  }

  if (sent !== null) {
    return (
      <div className="rsvp__done" role="status">
        <h3>{sent ? 'Presença confirmada' : 'Resposta enviada'}</h3>
        <p>{sent ? 'Que bom que você vai! Até lá.' : 'Uma pena. Obrigado por avisar.'}</p>
      </div>
    )
  }

  return (
    <form className="form" onSubmit={submit} noValidate>
      <div className="field">
        <label htmlFor="rsvp-name">Seu nome</label>
        <input
          id="rsvp-name"
          value={name}
          onChange={(e) => {
            setName(e.target.value)
            setError('')
          }}
          autoComplete="name"
          aria-invalid={!!error}
        />
        {error && <p className="field__error">{error}</p>}
      </div>

      <fieldset className="field">
        <legend>Você vai?</legend>
        <div className="choice-grid choice-grid--two">
          <label className="choice">
            <input type="radio" name="rsvp" checked={attending} onChange={() => setAttending(true)} />
            <span className="choice__box">Vou</span>
          </label>
          <label className="choice">
            <input type="radio" name="rsvp" checked={!attending} onChange={() => setAttending(false)} />
            <span className="choice__box">Não vou poder</span>
          </label>
        </div>
      </fieldset>

      {attending && (
        <div className="field">
          <label htmlFor="rsvp-companions">Quantas pessoas vão com você?</label>
          <select
            id="rsvp-companions"
            value={companions}
            onChange={(e) => setCompanions(Number(e.target.value))}
          >
            {[0, 1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n === 0 ? 'Vou sem acompanhante' : n === 1 ? '1 acompanhante' : `${n} acompanhantes`}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="field">
        <label htmlFor="rsvp-message">
          Recado <span className="field__optional">(opcional)</span>
        </label>
        <textarea id="rsvp-message" rows={2} value={message} onChange={(e) => setMessage(e.target.value)} maxLength={240} />
      </div>

      <ErrorNote message={saving.error} />

      <div className="form__actions form__actions--start">
        <button type="submit" className="btn btn--primary" disabled={saving.pending}>
          {saving.pending ? 'Enviando…' : attending ? 'Confirmar presença' : 'Enviar resposta'}
        </button>
      </div>
    </form>
  )
}

export default function PublicList() {
  const { slug = '' } = useParams()
  // A chave remonta a página ao trocar de lista, e cada fonte usa os seus hooks.
  return slug === DEMO_SLUG ? <DemoPage key={slug} /> : <DbPage key={slug} slug={slug} />
}

function DemoPage() {
  return <ListPage source={useDemoSource()} demo />
}

function DbPage({ slug }: { slug: string }) {
  return <ListPage source={useDbSource(slug)} />
}

function ListPage({ source, demo = false }: { source: ListSource; demo?: boolean }) {
  const { list } = source
  const { slug = '' } = useParams()
  const legacy = useLegacyLists().find((l) => l.slug === slug)
  const [filter, setFilter] = useState<Filter>('todos')
  const [sort, setSort] = useState<Sort>('lista')
  const [pickedId, setPickedId] = useState<string | null>(null)

  const gifts = useMemo(() => {
    if (!list) return []
    const visible = filter === 'disponiveis' ? list.gifts.filter((g) => !giftDone(g)) : [...list.gifts]
    if (sort === 'menor') visible.sort((a, b) => a.price - b.price)
    if (sort === 'maior') visible.sort((a, b) => b.price - a.price)
    return visible
  }, [list, filter, sort])

  if (!list && source.loading) {
    return (
      <div className="guest">
        <div className="container">
          <Loading>Abrindo a lista…</Loading>
        </div>
      </div>
    )
  }

  if (!list && source.error) {
    return (
      <div className="guest">
        <div className="container">
          <ErrorNote message={source.error} onRetry={source.reload} />
        </div>
      </div>
    )
  }

  if (!list && legacy) {
    return (
      <div className="guest">
        <div className="container">
          <div className="empty">
            <span className="empty__emoji" aria-hidden="true">📦</span>
            <h1>Esta lista ainda está só neste navegador</h1>
            <p>
              “{legacy.title}” foi criada na versão anterior do site e não foi para o banco de dados, por isso o link
              dos convidados não abre. Traga a lista para o banco em Minhas listas.
            </p>
            <Link to="/minhas-listas" className="btn btn--primary">
              Ir para Minhas listas
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (!list) {
    return (
      <div className="guest">
        <div className="container">
          <div className="empty">
            <span className="empty__emoji" aria-hidden="true">🔎</span>
            <h1>Lista não encontrada</h1>
            <p>Confira o link com quem convidou você. A lista pode ter sido apagada.</p>
            <Link to="/" className="btn btn--primary">
              Ir para o início
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const type = eventTypeById(list.eventType)
  const theme = themeById(list.theme)
  const picked = list.gifts.find((g) => g.id === pickedId) ?? null
  const available = list.gifts.filter((g) => !giftDone(g)).length

  return (
    <div
      className="guest"
      style={{ '--accent': theme.color, '--accent-wash': theme.wash } as CSSProperties}
    >
      <header className="guest-hero">
        <div className="container guest-hero__inner">
          <span className="guest-hero__emoji" aria-hidden="true">{type.emoji}</span>
          <p className="guest-hero__type">{type.label}</p>
          <h1>{list.title}</h1>
          {(list.date || list.location) && (
            <ul className="guest-hero__meta">
              {list.date && (
                <li>
                  {formatDate(list.date)} <span className="guest-hero__count">{countdownLabel(list.date)}</span>
                </li>
              )}
              {list.location && <li>{list.location}</li>}
            </ul>
          )}
        </div>
      </header>

      <main className="container guest__main">
        {demo && (
          <p className="banner">
            Esta é uma lista de exemplo: o que você fizer aqui não é gravado.{' '}
            <Link to="/criar">Criar a minha lista</Link>
          </p>
        )}
        {list.description && <p className="guest__description">{list.description}</p>}

        <section aria-labelledby="gifts-title">
          <div className="guest__bar">
            <h2 id="gifts-title">
              Presentes{' '}
              <small>
                {available} de {list.gifts.length} disponíveis
              </small>
            </h2>
            <div className="guest__controls">
              <div className="segmented" role="group" aria-label="Filtrar presentes">
                <button type="button" aria-pressed={filter === 'todos'} onClick={() => setFilter('todos')}>
                  Todos
                </button>
                <button type="button" aria-pressed={filter === 'disponiveis'} onClick={() => setFilter('disponiveis')}>
                  Disponíveis
                </button>
              </div>
              <label className="sort">
                <span className="sr-only">Ordenar por</span>
                <select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
                  <option value="lista">Ordem da lista</option>
                  <option value="menor">Menor valor</option>
                  <option value="maior">Maior valor</option>
                </select>
              </label>
            </div>
          </div>

          {list.gifts.length === 0 ? (
            <div className="empty empty--inline">
              <p>Esta lista ainda não tem presentes. Volte daqui a pouco.</p>
            </div>
          ) : gifts.length === 0 ? (
            <div className="empty empty--inline">
              <p>Todos os presentes já foram dados.</p>
            </div>
          ) : (
            <ul className="gift-grid">
              {gifts.map((gift) => (
                <GiftCard key={gift.id} gift={gift} onPick={() => setPickedId(gift.id)} />
              ))}
            </ul>
          )}
        </section>

        {list.rsvpEnabled && (
          <section className="rsvp" aria-labelledby="rsvp-title">
            <div>
              <h2 id="rsvp-title">Confirme sua presença</h2>
              <p>Ajuda muito na hora de organizar a festa.</p>
            </div>
            <RsvpForm list={list} onRsvp={source.rsvp} />
          </section>
        )}
      </main>

      <footer className="guest-footer">
        <div className="container guest-footer__row">
          <Logo />
          <Link to="/criar">Criar a minha lista</Link>
        </div>
      </footer>

      <Modal open={picked !== null} title="Presentear" onClose={() => setPickedId(null)}>
        {picked && (
          <GiveFlow
            key={picked.id}
            gift={picked}
            list={list}
            demo={demo}
            onGive={source.give}
            onClose={() => setPickedId(null)}
          />
        )}
      </Modal>
    </div>
  )
}
