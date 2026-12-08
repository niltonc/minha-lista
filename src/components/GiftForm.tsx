import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ErrorNote } from './Feedback'
import { GIFT_EMOJIS, MODES } from '../lib/data'
import { parsePrice, priceToInput } from '../lib/format'
import { fetchLinkPreview, isHttpUrl, type LinkPreview } from '../lib/linkPreview'
import type { GiftInput } from '../lib/db'
import type { Gift, GiftMode } from '../lib/types'

interface Props {
  initial?: Gift
  onSubmit: (gift: GiftInput) => void
  onCancel: () => void
  /** Gravação em andamento: trava o botão de salvar. */
  busy?: boolean
  error?: string | null
}

type AutoFill =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'done' | 'error'; message: string }

const needsPrice = (mode: GiftMode) => mode === 'dinheiro' || mode === 'vaquinha'

/** "nome, foto e valor" */
function joinList(items: string[]): string {
  if (items.length <= 1) return items.join('')
  return `${items.slice(0, -1).join(', ')} e ${items[items.length - 1]}`
}

export function GiftForm({ initial, onSubmit, onCancel, busy = false, error = null }: Props) {
  const [link, setLink] = useState(initial?.storeUrl ?? '')
  const [name, setName] = useState(initial?.name ?? '')
  const [emoji, setEmoji] = useState(initial?.emoji ?? '🎁')
  const [mode, setMode] = useState<GiftMode>(initial?.mode ?? 'dinheiro')
  const [price, setPrice] = useState(initial ? priceToInput(initial.price) : '')
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? '')
  const [imageBroken, setImageBroken] = useState(false)
  const [note, setNote] = useState(initial?.note ?? '')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [auto, setAuto] = useState<AutoFill>({ status: 'idle' })
  const [attempt, setAttempt] = useState(0)

  // O que a pessoa digitou não é sobrescrito pelo preenchimento automático.
  const typed = useRef({
    name: !!initial?.name,
    price: !!initial && initial.price > 0,
    image: !!initial?.imageUrl,
  })
  const lastFetched = useRef(initial?.storeUrl ?? '')

  function applyPreview(preview: LinkPreview) {
    const filled: string[] = []
    const missing: string[] = []
    let kept = false

    if (!preview.name) missing.push('o nome')
    else if (typed.current.name) kept = true
    else {
      setName(preview.name)
      filled.push('nome')
    }

    if (!preview.imageUrl) missing.push('a foto')
    else if (typed.current.image) kept = true
    else {
      setImageUrl(preview.imageUrl)
      setImageBroken(false)
      filled.push('foto')
    }

    const foreign = preview.price && preview.currency && preview.currency !== 'BRL'
    if (!preview.price || foreign) missing.push('o valor')
    else if (typed.current.price) kept = true
    else {
      setPrice(priceToInput(preview.price))
      filled.push('valor')
    }

    setErrors({})

    const parts: string[] = []
    if (filled.length) {
      parts.push(`Preenchemos ${joinList(filled)} com os dados de ${preview.site}. Confira antes de salvar.`)
    }
    if (kept) parts.push('Mantivemos o que você já tinha digitado.')
    if (foreign) parts.push(`O valor da página está em ${preview.currency}; informe em reais.`)
    else if (missing.length) parts.push(`Não achamos ${joinList(missing)} na página.`)
    setAuto({ status: 'done', message: parts.join(' ') })
  }

  // Ao colar ou digitar um link, busca os dados do produto.
  useEffect(() => {
    const url = link.trim()
    if (url === lastFetched.current) return
    if (!isHttpUrl(url)) {
      setAuto({ status: 'idle' })
      return
    }

    const controller = new AbortController()
    const timer = setTimeout(async () => {
      setAuto({ status: 'loading' })
      try {
        const preview = await fetchLinkPreview(url, controller.signal)
        lastFetched.current = url
        applyPreview(preview)
      } catch (err) {
        if (controller.signal.aborted) return
        lastFetched.current = url
        const reason = err instanceof Error && err.name !== 'TypeError' ? err.message : 'Não conseguimos abrir este link.'
        setAuto({ status: 'error', message: `${reason} Preencha os campos à mão.` })
      }
    }, 500)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
    // applyPreview só lê refs e setters estáveis.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [link, attempt])

  function retry() {
    lastFetched.current = ''
    setAttempt((n) => n + 1)
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    const next: Record<string, string> = {}
    const parsed = price.trim() ? parsePrice(price) : 0

    if (!name.trim()) next.name = 'Dê um nome ao presente.'
    if (Number.isNaN(parsed) || parsed < 0) next.price = 'Digite um valor como 149,90.'
    else if (needsPrice(mode) && parsed <= 0)
      next.price = mode === 'vaquinha' ? 'Informe a meta da vaquinha.' : 'Informe o valor do presente.'
    if (mode === 'loja' && !link.trim()) next.link = 'Cole o link do produto na loja.'
    else if (link.trim() && !isHttpUrl(link)) next.link = 'O link precisa começar com http:// ou https://.'
    if (imageUrl.trim() && !/^https?:\/\/\S+/.test(imageUrl.trim()))
      next.imageUrl = 'O endereço da imagem precisa começar com http:// ou https://.'

    setErrors(next)
    if (Object.keys(next).length) return

    onSubmit({
      name: name.trim(),
      emoji,
      mode,
      price: parsed,
      storeUrl: link.trim() || undefined,
      imageUrl: imageUrl.trim() || undefined,
      note: note.trim() || undefined,
    })
  }

  const showThumb = /^https?:\/\/\S+/.test(imageUrl.trim()) && !imageBroken

  return (
    <form className="form" onSubmit={submit} noValidate>
      <div className="field">
        <label htmlFor="gift-url">
          Link do produto
          {mode !== 'loja' && <span className="field__optional"> (opcional)</span>}
        </label>
        <input
          id="gift-url"
          type="url"
          inputMode="url"
          value={link}
          onChange={(e) => setLink(e.target.value)}
          placeholder="Cole o link da loja: https://…"
          aria-invalid={!!errors.link}
          aria-describedby="gift-url-status"
        />
        {errors.link && <p className="field__error">{errors.link}</p>}
        <p id="gift-url-status" className={`field__status field__status--${auto.status}`} aria-live="polite">
          {auto.status === 'idle' &&
            'Cole o link e preenchemos nome, foto e valor. Os convidados veem o link em “Comprar na loja” e em “Presente livre”.'}
          {auto.status === 'loading' && (
            <>
              <span className="spinner" aria-hidden="true" /> Buscando os dados do produto…
            </>
          )}
          {(auto.status === 'done' || auto.status === 'error') && (
            <span>
              {auto.message}{' '}
              <button type="button" className="link-btn link-btn--inline" onClick={retry}>
                Buscar de novo
              </button>
            </span>
          )}
        </p>
      </div>

      <div className="field">
        <label htmlFor="gift-name">Nome do presente</label>
        <input
          id="gift-name"
          value={name}
          onChange={(e) => {
            setName(e.target.value)
            typed.current.name = e.target.value.trim() !== ''
          }}
          placeholder="Ex.: Jogo de panelas"
          aria-invalid={!!errors.name}
        />
        {errors.name && <p className="field__error">{errors.name}</p>}
      </div>

      <fieldset className="field">
        <legend>Como você quer receber</legend>
        <div className="choice-grid choice-grid--modes">
          {MODES.map((m) => (
            <label key={m.id} className="choice">
              <input
                type="radio"
                name="gift-mode"
                checked={mode === m.id}
                onChange={() => setMode(m.id)}
              />
              <span className="choice__box">
                <span className="choice__emoji" aria-hidden="true">{m.emoji}</span>
                <span>{m.label}</span>
              </span>
            </label>
          ))}
        </div>
        <p className="field__hint">{MODES.find((m) => m.id === mode)?.description}</p>
      </fieldset>

      <div className="field">
        <label htmlFor="gift-price">
          {mode === 'vaquinha' ? 'Meta da vaquinha' : 'Valor'}
          {!needsPrice(mode) && <span className="field__optional"> (opcional)</span>}
        </label>
        <div className="input-prefix">
          <span aria-hidden="true">R$</span>
          <input
            id="gift-price"
            inputMode="decimal"
            value={price}
            onChange={(e) => {
              setPrice(e.target.value)
              typed.current.price = e.target.value.trim() !== ''
            }}
            placeholder="0,00"
            aria-invalid={!!errors.price}
          />
        </div>
        {errors.price && <p className="field__error">{errors.price}</p>}
      </div>

      <div className="field">
        <label htmlFor="gift-image">
          Foto do presente <span className="field__optional">(opcional)</span>
        </label>
        <div className="image-field">
          <span className="image-field__thumb" aria-hidden="true">
            {showThumb ? (
              <img
                key={imageUrl}
                src={imageUrl.trim()}
                alt=""
                referrerPolicy="no-referrer"
                onError={() => setImageBroken(true)}
              />
            ) : (
              emoji
            )}
          </span>
          <input
            id="gift-image"
            type="url"
            value={imageUrl}
            onChange={(e) => {
              setImageUrl(e.target.value)
              setImageBroken(false)
              typed.current.image = e.target.value.trim() !== ''
            }}
            placeholder="Endereço de uma imagem (https://…)"
            aria-invalid={!!errors.imageUrl}
          />
        </div>
        {errors.imageUrl && <p className="field__error">{errors.imageUrl}</p>}
        {imageBroken && (
          <p className="field__hint">Esta imagem não carregou. Sem foto, a lista mostra o ícone.</p>
        )}
      </div>

      <fieldset className="field">
        <legend>Ícone {showThumb && <span className="field__optional">(usado se a foto não carregar)</span>}</legend>
        <div className="emoji-grid">
          {GIFT_EMOJIS.map((e) => (
            <label key={e} className="emoji-pick">
              <input
                type="radio"
                name="gift-emoji"
                checked={emoji === e}
                onChange={() => setEmoji(e)}
                aria-label={e}
              />
              <span aria-hidden="true">{e}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="field">
        <label htmlFor="gift-note">
          Observação para os convidados <span className="field__optional">(opcional)</span>
        </label>
        <input
          id="gift-note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Ex.: cor cinza, tamanho queen"
        />
      </div>

      <ErrorNote message={error} />

      <div className="form__actions">
        <button type="button" className="btn btn--ghost" onClick={onCancel}>
          Cancelar
        </button>
        <button type="submit" className="btn btn--primary" disabled={busy}>
          {busy ? 'Salvando…' : initial ? 'Salvar presente' : 'Adicionar presente'}
        </button>
      </div>
    </form>
  )
}
