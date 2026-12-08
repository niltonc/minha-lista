import type { Gift, GiftList } from './types'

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
