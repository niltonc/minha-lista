/**
 * Lista de exemplo (/l/exemplo): vive só na memória desta aba, para qualquer
 * visitante experimentar sem gravar nada no banco.
 */
import { useCallback, useState } from 'react'
import { TEMPLATES } from './data'
import { uid } from './format'
import type { Contribution, Gift, GiftList, Rsvp } from './types'

export const DEMO_SLUG = 'exemplo'

function buildDemoList(): GiftList {
  const inSixWeeks = new Date(Date.now() + 42 * 86_400_000)
  const date = [
    inSixWeeks.getFullYear(),
    String(inSixWeeks.getMonth() + 1).padStart(2, '0'),
    String(inSixWeeks.getDate()).padStart(2, '0'),
  ].join('-')
  const now = new Date().toISOString()

  const gifts: Gift[] = TEMPLATES.casa.map((g) => ({ ...g, id: uid(), contributions: [] }))
  const give = (index: number, guestName: string, amount?: number) => {
    const g = gifts[index]
    g.contributions.push({
      id: uid(),
      guestName,
      message: '',
      amount: amount ?? g.price,
      method: 'pix',
      createdAt: now,
    })
  }
  give(0, 'Tia Regina')
  give(3, 'Paulo e Dani')
  give(5, 'Vó Lourdes', 600)
  give(5, 'Turma do trabalho', 850)

  return {
    id: 'demo',
    slug: DEMO_SLUG,
    title: 'Chá de casa nova da Bia e do Caio',
    eventType: 'casa-nova',
    date,
    location: 'Salão do prédio — Rua das Acácias, 120',
    description:
      'Finalmente saiu o apê! Montamos esta lista com o que ainda falta para a casa ficar com a nossa cara. Qualquer presente é bem-vindo — o mais importante é você estar lá.',
    theme: 'framboesa',
    rsvpEnabled: true,
    surprise: false,
    // Chave do exemplo do manual do Pix (Banco Central): não pertence a ninguém.
    pixKey: '123e4567-e12b-12d1-a456-426655440000',
    pixName: 'Bia e Caio',
    pixCity: 'Sao Paulo',
    gifts,
    rsvps: [],
    createdAt: now,
  }
}

export function useDemoList() {
  const [list, setList] = useState(buildDemoList)

  const addContribution = useCallback(
    async (giftId: string, c: Pick<Contribution, 'guestName' | 'message' | 'amount' | 'method'>) => {
      setList((prev) => ({
        ...prev,
        gifts: prev.gifts.map((g) =>
          g.id === giftId
            ? { ...g, contributions: [...g.contributions, { ...c, id: uid(), createdAt: new Date().toISOString() }] }
            : g,
        ),
      }))
    },
    [],
  )

  const addRsvp = useCallback(async (r: Pick<Rsvp, 'name' | 'attending' | 'companions' | 'message'>) => {
    setList((prev) => ({
      ...prev,
      rsvps: [...prev.rsvps, { ...r, id: uid(), createdAt: new Date().toISOString() }],
    }))
  }, [])

  return { list, addContribution, addRsvp }
}
