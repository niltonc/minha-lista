import { useSyncExternalStore } from 'react'
import { TEMPLATES, eventTypeById } from './data'
import { slugify, uid } from './format'
import type { Contribution, Gift, GiftList, Rsvp } from './types'

/**
 * Armazenamento local: as listas ficam no localStorage deste navegador.
 * Para funcionar entre aparelhos diferentes, troque este módulo por chamadas
 * a uma API — as páginas só dependem de `useLists` e de `actions`.
 */
const KEY = 'minha-lista:v1'

function load(): GiftList[] {
  try {
    const raw = localStorage.getItem(KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

let state: GiftList[] = load()
const listeners = new Set<() => void>()

function commit(next: GiftList[]) {
  state = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // Sem espaço ou em modo privado: segue só em memória.
  }
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

// Mantém abas diferentes sincronizadas (painel numa aba, página dos convidados em outra).
window.addEventListener('storage', (e) => {
  if (e.key === KEY) {
    state = load()
    listeners.forEach((l) => l())
  }
})

export function useLists(): GiftList[] {
  return useSyncExternalStore(subscribe, () => state)
}

function patch(listId: string, fn: (list: GiftList) => GiftList) {
  commit(state.map((l) => (l.id === listId ? fn(l) : l)))
}

function patchGift(listId: string, giftId: string, fn: (gift: Gift) => Gift) {
  patch(listId, (l) => ({ ...l, gifts: l.gifts.map((g) => (g.id === giftId ? fn(g) : g)) }))
}

function uniqueSlug(title: string): string {
  const base = slugify(title) || 'lista'
  let slug = base
  while (state.some((l) => l.slug === slug)) slug = `${base}-${uid().slice(0, 4)}`
  return slug
}

function templateGifts(eventType: string): Gift[] {
  const key = eventTypeById(eventType).template
  return TEMPLATES[key].map((g) => ({ ...g, id: uid(), contributions: [] }))
}

export type NewList = Pick<
  GiftList,
  'title' | 'eventType' | 'date' | 'location' | 'description' | 'theme'
> & { withTemplate: boolean }

export type GiftInput = Omit<Gift, 'id' | 'contributions'>

export const actions = {
  createList(input: NewList): GiftList {
    const { withTemplate, ...fields } = input
    const list: GiftList = {
      ...fields,
      id: uid(),
      slug: uniqueSlug(fields.title),
      rsvpEnabled: true,
      surprise: false,
      gifts: withTemplate ? templateGifts(fields.eventType) : [],
      rsvps: [],
      createdAt: new Date().toISOString(),
    }
    commit([list, ...state])
    return list
  },

  updateList(listId: string, fields: Partial<Omit<GiftList, 'id' | 'slug' | 'gifts' | 'rsvps'>>) {
    patch(listId, (l) => ({ ...l, ...fields }))
  },

  deleteList(listId: string) {
    commit(state.filter((l) => l.id !== listId))
  },

  addGift(listId: string, gift: GiftInput) {
    patch(listId, (l) => ({ ...l, gifts: [...l.gifts, { ...gift, id: uid(), contributions: [] }] }))
  },

  updateGift(listId: string, giftId: string, gift: GiftInput) {
    patchGift(listId, giftId, (g) => ({ ...g, ...gift }))
  },

  removeGift(listId: string, giftId: string) {
    patch(listId, (l) => ({ ...l, gifts: l.gifts.filter((g) => g.id !== giftId) }))
  },

  addContribution(listId: string, giftId: string, c: Omit<Contribution, 'id' | 'createdAt'>) {
    patchGift(listId, giftId, (g) => ({
      ...g,
      contributions: [...g.contributions, { ...c, id: uid(), createdAt: new Date().toISOString() }],
    }))
  },

  addRsvp(listId: string, r: Omit<Rsvp, 'id' | 'createdAt'>) {
    patch(listId, (l) => ({
      ...l,
      rsvps: [...l.rsvps, { ...r, id: uid(), createdAt: new Date().toISOString() }],
    }))
  },

  removeRsvp(listId: string, rsvpId: string) {
    patch(listId, (l) => ({ ...l, rsvps: l.rsvps.filter((r) => r.id !== rsvpId) }))
  },

  /** Cria (uma única vez) uma lista de exemplo já com presentes dados e presenças. */
  ensureDemo(): GiftList {
    const existing = state.find((l) => l.slug === 'exemplo')
    if (existing) return existing

    const inSixWeeks = new Date(Date.now() + 42 * 86_400_000)
    const date = [
      inSixWeeks.getFullYear(),
      String(inSixWeeks.getMonth() + 1).padStart(2, '0'),
      String(inSixWeeks.getDate()).padStart(2, '0'),
    ].join('-')
    const now = new Date().toISOString()
    const gifts = templateGifts('casa-nova')
    const give = (index: number, guestName: string, message: string, amount?: number) => {
      const g = gifts[index]
      g.contributions.push({
        id: uid(),
        guestName,
        message,
        amount: amount ?? g.price,
        method: g.mode === 'livre' ? 'livre' : 'pix',
        createdAt: now,
      })
    }
    give(0, 'Tia Regina', 'Para muitos almoços de domingo na casa nova!')
    give(3, 'Paulo e Dani', 'Felicidades no novo lar.')
    give(5, 'Vó Lourdes', 'Um pedacinho do sofá é meu.', 600)
    give(5, 'Turma do trabalho', 'Juntamos todo mundo. Aproveitem!', 850)

    const list: GiftList = {
      id: uid(),
      slug: 'exemplo',
      title: 'Chá de casa nova da Bia e do Caio',
      eventType: 'casa-nova',
      date,
      location: 'Salão do prédio — Rua das Acácias, 120',
      description:
        'Finalmente saiu o apê! Montamos esta lista com o que ainda falta para a casa ficar com a nossa cara. Qualquer presente é bem-vindo — o mais importante é você estar lá.',
      theme: 'framboesa',
      rsvpEnabled: true,
      surprise: false,
      gifts,
      rsvps: [
        { id: uid(), name: 'Tia Regina', attending: true, companions: 1, message: 'Levo a sobremesa.', createdAt: now },
        { id: uid(), name: 'Paulo e Dani', attending: true, companions: 0, message: '', createdAt: now },
        { id: uid(), name: 'Marcos', attending: false, companions: 0, message: 'Vou estar viajando, mas mando um abraço.', createdAt: now },
      ],
      createdAt: now,
    }
    commit([...state, list])
    return list
  },
}

/* ---------- Cálculos derivados ---------- */

export const giftRaised = (g: Gift) => g.contributions.reduce((sum, c) => sum + c.amount, 0)

export const giftDone = (g: Gift) =>
  g.mode === 'vaquinha' ? g.price > 0 && giftRaised(g) >= g.price : g.contributions.length > 0

export const giftRemaining = (g: Gift) => Math.max(0, Math.round((g.price - giftRaised(g)) * 100) / 100)

export function listStats(list: GiftList) {
  const done = list.gifts.filter(giftDone).length
  const raised = list.gifts.reduce((sum, g) => sum + giftRaised(g), 0)
  const going = list.rsvps
    .filter((r) => r.attending)
    .reduce((sum, r) => sum + 1 + r.companions, 0)
  return { total: list.gifts.length, done, raised, going }
}
