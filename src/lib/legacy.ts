/**
 * Listas da versão anterior do site, que ficavam só no localStorage deste
 * navegador. Elas não existem no banco até serem importadas (actions.importLegacyList).
 */
import { useSyncExternalStore } from 'react'
import { EVENT_TYPES, MODES, THEMES } from './data'
import type { Contribution, Gift, GiftList, GiftMode, Rsvp, ThemeKey } from './types'

const KEY = 'minha-lista:v1'

const text = (value: unknown, max: number) => (typeof value === 'string' ? value.slice(0, max) : '')
const amount = (value: unknown) => (typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0)
const array = (value: unknown): Record<string, unknown>[] =>
  Array.isArray(value) ? value.filter((item) => item && typeof item === 'object') : []

function readContribution(raw: Record<string, unknown>): Contribution {
  return {
    id: text(raw.id, 40),
    guestName: text(raw.guestName, 80),
    message: text(raw.message, 500),
    amount: amount(raw.amount),
    method: (['pix', 'cartao', 'loja', 'livre'].includes(raw.method as string) ? raw.method : 'pix') as Contribution['method'],
    createdAt: text(raw.createdAt, 40),
  }
}

function readGift(raw: Record<string, unknown>): Gift | null {
  const name = text(raw.name, 120).trim()
  if (!name) return null
  const mode = MODES.some((m) => m.id === raw.mode) ? (raw.mode as GiftMode) : 'livre'
  return {
    id: text(raw.id, 40),
    name,
    emoji: text(raw.emoji, 8) || '🎁',
    price: amount(raw.price),
    mode,
    storeUrl: text(raw.storeUrl, 2000) || undefined,
    imageUrl: text(raw.imageUrl, 2000) || undefined,
    note: text(raw.note, 300) || undefined,
    contributions: array(raw.contributions).map(readContribution),
  }
}

function readRsvp(raw: Record<string, unknown>): Rsvp | null {
  const name = text(raw.name, 80).trim()
  if (!name) return null
  const companions = typeof raw.companions === 'number' ? Math.min(20, Math.max(0, Math.round(raw.companions))) : 0
  return {
    id: text(raw.id, 40),
    name,
    attending: raw.attending !== false,
    companions,
    message: text(raw.message, 500),
    createdAt: text(raw.createdAt, 40),
  }
}

function readList(raw: Record<string, unknown>): GiftList | null {
  const id = text(raw.id, 40)
  const title = text(raw.title, 80).trim()
  if (!id || !title) return null
  return {
    id,
    slug: text(raw.slug, 60),
    title,
    eventType: EVENT_TYPES.some((t) => t.id === raw.eventType) ? (raw.eventType as string) : 'outro',
    date: /^\d{4}-\d{2}-\d{2}$/.test(text(raw.date, 10)) ? text(raw.date, 10) : '',
    location: text(raw.location, 200),
    description: text(raw.description, 1000),
    theme: (THEMES.some((t) => t.id === raw.theme) ? raw.theme : THEMES[0].id) as ThemeKey,
    rsvpEnabled: raw.rsvpEnabled !== false,
    surprise: raw.surprise === true,
    pixKey: '',
    pixName: '',
    pixCity: '',
    gifts: array(raw.gifts).map(readGift).filter((g): g is Gift => g !== null),
    rsvps: array(raw.rsvps).map(readRsvp).filter((r): r is Rsvp => r !== null),
    createdAt: text(raw.createdAt, 40),
  }
}

function load(): GiftList[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return array(parsed).map(readList).filter((l): l is GiftList => l !== null)
  } catch {
    return []
  }
}

let cache: GiftList[] | null = null
const listeners = new Set<() => void>()

function snapshot(): GiftList[] {
  cache ??= load()
  return cache
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** Tira do navegador uma lista que já foi importada para o banco. */
export function forgetLegacyList(id: string) {
  const rest = snapshot().filter((l) => l.id !== id)
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    const kept = array(raw).filter((l) => l.id !== id)
    if (kept.length) localStorage.setItem(KEY, JSON.stringify(kept))
    else localStorage.removeItem(KEY)
  } catch {
    // Sem acesso ao armazenamento: a lista só some desta sessão.
  }
  cache = rest
  listeners.forEach((notify) => notify())
}

/** Listas antigas que ainda estão só neste navegador. */
export function useLegacyLists(): GiftList[] {
  return useSyncExternalStore(subscribe, snapshot)
}
