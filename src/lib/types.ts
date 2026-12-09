export type GiftMode = 'dinheiro' | 'vaquinha' | 'loja' | 'livre'

export type ThemeKey = 'framboesa' | 'oceano' | 'floresta' | 'ameixa' | 'tangerina'

export type PayMethod = 'pix' | 'cartao' | 'loja' | 'livre'

export interface Contribution {
  id: string
  guestName: string
  message: string
  /** Valor em reais. Zero para presentes comprados fora (loja ou livre). */
  amount: number
  method: PayMethod
  createdAt: string
}

export interface Gift {
  id: string
  name: string
  emoji: string
  /** Valor em reais. Zero quando o presente não tem valor definido. */
  price: number
  mode: GiftMode
  storeUrl?: string
  imageUrl?: string
  note?: string
  contributions: Contribution[]
}

export interface Rsvp {
  id: string
  name: string
  attending: boolean
  companions: number
  message: string
  createdAt: string
}

export interface GiftList {
  id: string
  slug: string
  title: string
  eventType: string
  /** Data do evento no formato AAAA-MM-DD, ou vazio. */
  date: string
  location: string
  description: string
  theme: ThemeKey
  rsvpEnabled: boolean
  /** Modo surpresa: esconde no painel quem deu cada presente. */
  surprise: boolean
  /** Chave Pix de quem recebe, já padronizada; vazia quando não há Pix. */
  pixKey: string
  /** Nome e cidade de quem recebe, mostrados no app do banco ao pagar. */
  pixName: string
  pixCity: string
  gifts: Gift[]
  rsvps: Rsvp[]
  createdAt: string
}
