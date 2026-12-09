/**
 * Camada de dados: fala com o Firebase SQL Connect pelo SDK gerado em
 * src/dataconnect-generated e converte as linhas do banco para os tipos do app.
 */
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import * as sdk from '../dataconnect-generated'
import { TEMPLATES, eventTypeById } from './data'
import { ensureUser, getDb } from './firebase'
import { slugify, uid } from './format'
import type { Contribution, Gift, GiftList, GiftMode, PayMethod, Rsvp, ThemeKey } from './types'

// Sempre busca no servidor: o que importa aqui é ver o que os outros já fizeram.
const FRESH = { fetchPolicy: 'SERVER_ONLY' } as const

const toCents = (reais: number) => Math.round(reais * 100)
const fromCents = (cents: number) => cents / 100

/* ---------- Conversão banco → app ---------- */

interface ContributionRow {
  id: string
  amountCents: number
  guestName?: string
  message?: string
  method?: string
  createdAt?: string
}

interface GiftRow {
  id: string
  name: string
  emoji: string
  priceCents: number
  mode: string
  storeUrl?: string | null
  imageUrl?: string | null
  note?: string | null
  contributions: ContributionRow[]
}

interface RsvpRow {
  id: string
  attending: boolean
  companions: number
  name?: string
  message?: string
  createdAt?: string
}

interface ListRow {
  id: string
  slug: string
  title: string
  eventType: string
  eventDate?: string | null
  location: string
  description: string
  theme: string
  rsvpEnabled: boolean
  surprise?: boolean
  pixKey?: string | null
  pixName?: string | null
  pixCity?: string | null
  createdAt?: string
  gifts: GiftRow[]
  rsvps?: RsvpRow[]
}

const toContribution = (c: ContributionRow): Contribution => ({
  id: c.id,
  guestName: c.guestName ?? '',
  message: c.message ?? '',
  amount: fromCents(c.amountCents),
  method: (c.method ?? 'pix') as PayMethod,
  createdAt: c.createdAt ?? '',
})

const toGift = (g: GiftRow): Gift => ({
  id: g.id,
  name: g.name,
  emoji: g.emoji,
  price: fromCents(g.priceCents),
  mode: g.mode as GiftMode,
  storeUrl: g.storeUrl ?? undefined,
  imageUrl: g.imageUrl ?? undefined,
  note: g.note ?? undefined,
  contributions: g.contributions.map(toContribution),
})

const toRsvp = (r: RsvpRow): Rsvp => ({
  id: r.id,
  name: r.name ?? '',
  attending: r.attending,
  companions: r.companions,
  message: r.message ?? '',
  createdAt: r.createdAt ?? '',
})

const toList = (l: ListRow): GiftList => ({
  id: l.id,
  slug: l.slug,
  title: l.title,
  eventType: l.eventType,
  date: l.eventDate ?? '',
  location: l.location,
  description: l.description,
  theme: l.theme as ThemeKey,
  rsvpEnabled: l.rsvpEnabled,
  surprise: l.surprise ?? false,
  pixKey: l.pixKey ?? '',
  pixName: l.pixName ?? '',
  pixCity: l.pixCity ?? '',
  gifts: l.gifts.map(toGift),
  rsvps: (l.rsvps ?? []).map(toRsvp),
  createdAt: l.createdAt ?? '',
})

/* ---------- Leituras ---------- */

export async function fetchMyLists(): Promise<GiftList[]> {
  const { data } = await sdk.myLists(getDb(), FRESH)
  return data.giftLists.map(toList)
}

export async function fetchOwnerList(id: string): Promise<GiftList | null> {
  // Endereços antigos do painel usavam ids curtos, que o banco nem aceita consultar.
  if (!/^[0-9a-f]{8}-?([0-9a-f]{4}-?){3}[0-9a-f]{12}$/i.test(id)) return null
  const { data } = await sdk.ownerList(getDb(), { id }, FRESH)
  return data.giftLists[0] ? toList(data.giftLists[0]) : null
}

/** Página dos convidados: vem sem nomes, recados nem presenças. */
export async function fetchPublicList(slug: string): Promise<GiftList | null> {
  const { data } = await sdk.publicList(getDb(), { slug }, FRESH)
  return data.giftLists[0] ? toList(data.giftLists[0]) : null
}

/* ---------- Gravações ---------- */

export type NewList = Pick<
  GiftList,
  'title' | 'eventType' | 'date' | 'location' | 'description' | 'theme'
> & { withTemplate: boolean }

export type GiftInput = Omit<Gift, 'id' | 'contributions'>

export type ListChanges = Partial<
  Pick<
    GiftList,
    'title' | 'date' | 'location' | 'description' | 'theme' | 'rsvpEnabled' | 'surprise' | 'pixKey' | 'pixName' | 'pixCity'
  >
>

async function freeSlug(title: string, preferred = ''): Promise<string> {
  const base = slugify(preferred) || slugify(title) || 'lista'
  // "exemplo" é o endereço da lista de demonstração.
  let slug = base === 'exemplo' ? `${base}-${uid().slice(0, 4)}` : base
  for (let attempt = 0; attempt < 5; attempt++) {
    const { data } = await sdk.slugTaken(getDb(), { slug }, FRESH)
    if (data.giftLists.length === 0) return slug
    slug = `${base}-${uid().slice(0, 4)}`
  }
  return `${base}-${uid()}`
}

const giftVars = (gift: GiftInput) => ({
  name: gift.name,
  emoji: gift.emoji,
  priceCents: toCents(gift.price),
  mode: gift.mode,
  storeUrl: gift.storeUrl ?? null,
  imageUrl: gift.imageUrl ?? null,
  note: gift.note ?? null,
})

export const actions = {
  async createList(input: NewList): Promise<{ id: string; slug: string }> {
    await ensureUser()
    const db = getDb()
    const slug = await freeSlug(input.title)
    const { data } = await sdk.createList(db, {
      slug,
      title: input.title,
      eventType: input.eventType,
      eventDate: input.date || null,
      location: input.location,
      description: input.description,
      theme: input.theme,
    })
    const id = data.giftList_insert.id

    if (input.withTemplate) {
      const template = TEMPLATES[eventTypeById(input.eventType).template]
      await Promise.all(
        template.map((gift, position) => sdk.addGift(db, { listId: id, position, ...giftVars(gift) })),
      )
    }
    invalidate()
    return { id, slug }
  },

  /**
   * Leva para o banco uma lista que estava só no navegador (versão anterior do
   * site), mantendo o link dos convidados quando ele ainda está livre.
   */
  async importLegacyList(old: GiftList): Promise<{ id: string; slug: string }> {
    await ensureUser()
    const db = getDb()
    const slug = await freeSlug(old.title, old.slug)
    const { data } = await sdk.createList(db, {
      slug,
      title: old.title,
      eventType: old.eventType,
      eventDate: old.date || null,
      location: old.location,
      description: old.description,
      theme: old.theme,
    })
    const id = data.giftList_insert.id

    // O que os convidados já tinham feito entra pelas mesmas regras de hoje;
    // um registro que elas recusem fica de fora sem interromper a importação.
    const quietly = (task: Promise<unknown>) => task.catch((err) => console.warn('Não importado:', err))

    await Promise.all(
      old.gifts.map(async (gift, position) => {
        const added = await sdk.addGift(db, { listId: id, position, ...giftVars(gift) })
        for (const c of gift.contributions) {
          await quietly(
            sdk.addContribution(db, {
              giftId: added.data.gift_insert.id,
              guestName: c.guestName || 'Convidado',
              message: c.message,
              amountCents: toCents(c.amount),
              method: c.method,
            }),
          )
        }
      }),
    )
    for (const r of old.rsvps) {
      await quietly(
        sdk.addRsvp(db, { listId: id, name: r.name, attending: r.attending, companions: r.companions, message: r.message }),
      )
    }
    if (!old.rsvpEnabled || old.surprise) {
      await sdk.updateList(db, { id, rsvpEnabled: old.rsvpEnabled, surprise: old.surprise })
    }
    invalidate()
    return { id, slug }
  },

  async updateList(listId: string, changes: ListChanges) {
    await ensureUser()
    const { date, pixKey, pixName, pixCity, ...rest } = changes
    // Campo ausente não é alterado; null apaga o valor guardado.
    const clearable = (value: string | undefined) => (value === undefined ? undefined : value || null)
    await sdk.updateList(getDb(), {
      id: listId,
      ...rest,
      ...(date !== undefined ? { eventDate: date || null } : {}),
      ...(pixKey !== undefined ? { pixKey: clearable(pixKey) } : {}),
      ...(pixName !== undefined ? { pixName: clearable(pixName) } : {}),
      ...(pixCity !== undefined ? { pixCity: clearable(pixCity) } : {}),
    })
    invalidate()
  },

  async deleteList(listId: string) {
    await ensureUser()
    await sdk.deleteList(getDb(), { id: listId })
    invalidate()
  },

  async addGift(listId: string, gift: GiftInput, position: number) {
    await ensureUser()
    await sdk.addGift(getDb(), { listId, position, ...giftVars(gift) })
    invalidate()
  },

  async updateGift(giftId: string, gift: GiftInput) {
    await ensureUser()
    await sdk.updateGift(getDb(), { id: giftId, ...giftVars(gift) })
    invalidate()
  },

  async removeGift(giftId: string) {
    await ensureUser()
    await sdk.deleteGift(getDb(), { id: giftId })
    invalidate()
  },

  /** Convidado: não precisa de conta. */
  async addContribution(giftId: string, c: Pick<Contribution, 'guestName' | 'message' | 'amount' | 'method'>) {
    await sdk.addContribution(getDb(), {
      giftId,
      guestName: c.guestName,
      message: c.message,
      amountCents: toCents(c.amount),
      method: c.method,
    })
    invalidate()
  },

  /** Convidado: não precisa de conta. */
  async addRsvp(listId: string, r: Pick<Rsvp, 'name' | 'attending' | 'companions' | 'message'>) {
    await sdk.addRsvp(getDb(), { listId, ...r })
    invalidate()
  },

  async removeRsvp(rsvpId: string) {
    await ensureUser()
    await sdk.deleteRsvp(getDb(), { id: rsvpId })
    invalidate()
  },
}

/* ---------- Mensagens de erro ---------- */

export function errorMessage(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err)
  const code = (err as { code?: string }).code ?? ''

  if (/Firebase ainda não está configurado/.test(raw)) return raw
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return 'O login foi cancelado.'
  if (code === 'auth/operation-not-allowed' || code === 'auth/admin-restricted-operation' || code === 'auth/configuration-not-found')
    return 'Este tipo de login ainda não está ativado no console do Firebase (Authentication → Método de login).'
  if (code === 'auth/unauthorized-domain')
    return `O endereço ${window.location.hostname} ainda não está autorizado para login. Adicione-o no console do Firebase, em Authentication → Configurações → Domínios autorizados.`
  if (code.startsWith('auth/')) return `Não foi possível entrar (${code.slice(5)}).`
  if (/unauthenticated|unauthorized/i.test(raw + code)) return 'Você precisa entrar para fazer isso.'
  if (/Failed to fetch|NetworkError|network/i.test(raw)) return 'Sem conexão com o banco de dados. Tente de novo.'

  // Mensagens que nós mesmos definimos nos @check do conector.
  const known = /(Esta lista não é sua\.|Este presente não existe mais\.|Este presente já foi dado[^."]*\.|O valor[^."]*\.|Esta lista não aceita confirmações de presença\.|Informe[^."]*\.)/.exec(raw)
  if (known) return known[1]
  return 'Não foi possível salvar. Tente de novo.'
}

/* ---------- Leitura reativa ---------- */

let version = 0
const subscribers = new Set<() => void>()

/** Pede que todas as telas abertas busquem os dados de novo. */
export function invalidate() {
  version++
  subscribers.forEach((notify) => notify())
}

function subscribe(notify: () => void) {
  subscribers.add(notify)
  return () => {
    subscribers.delete(notify)
  }
}

// Ao voltar para a aba, atualiza: outro convidado pode ter presenteado.
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') invalidate()
  })
}

export interface QueryState<T> {
  data: T | undefined
  /** Verdadeiro só na primeira carga (ainda sem dados para mostrar). */
  loading: boolean
  error: string | null
  reload: () => void
}

/**
 * Busca dados e refaz a busca quando `key` muda ou quando alguma gravação
 * chama `invalidate()`. Passe `fetcher` nulo para ficar em espera.
 */
export function useQuery<T>(key: string, fetcher: (() => Promise<T>) | null): QueryState<T> {
  const currentVersion = useSyncExternalStore(subscribe, () => version)
  const [state, setState] = useState<{ key: string; data?: T; error: string | null; done: boolean }>({
    key,
    error: null,
    done: false,
  })
  const fetcherRef = useRef(fetcher)
  fetcherRef.current = fetcher
  const enabled = fetcher !== null

  useEffect(() => {
    if (!enabled) return
    let cancelled = false
    fetcherRef.current!().then(
      (data) => {
        if (!cancelled) setState({ key, data, error: null, done: true })
      },
      (err) => {
        if (cancelled) return
        console.error(err)
        setState((prev) => ({
          key,
          data: prev.key === key ? prev.data : undefined,
          error: errorMessage(err).replace('Não foi possível salvar.', 'Não foi possível carregar.'),
          done: true,
        }))
      },
    )
    return () => {
      cancelled = true
    }
  }, [key, enabled, currentVersion])

  const reload = useCallback(() => invalidate(), [])
  const fresh = state.key === key

  return {
    data: fresh ? state.data : undefined,
    loading: enabled && !(fresh && state.done),
    error: fresh ? state.error : null,
    reload,
  }
}

/** Executa uma gravação mostrando andamento e erro. */
export function useAction() {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const run = useCallback(async <T,>(task: () => Promise<T>): Promise<T | undefined> => {
    setPending(true)
    setError(null)
    try {
      return await task()
    } catch (err) {
      console.error(err)
      setError(errorMessage(err))
      return undefined
    } finally {
      setPending(false)
    }
  }, [])

  return { run, pending, error, clearError: useCallback(() => setError(null), []) }
}
