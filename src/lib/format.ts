const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export const brl = (value: number) => currency.format(value)

/** Lê valores digitados no padrão brasileiro: "1.234,56", "49,90", "120". */
export function parsePrice(input: string): number {
  const clean = input
    .replace(/[^\d,.]/g, '')
    .replace(/\.(?=\d{3}(\D|$))/g, '')
    .replace(',', '.')
  const n = parseFloat(clean)
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : NaN
}

export const priceToInput = (value: number) =>
  value > 0 ? value.toFixed(2).replace('.', ',') : ''

function parseLocalDate(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  if (!m) return null
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
}

export function formatDate(iso: string): string {
  const d = parseLocalDate(iso)
  if (!d) return ''
  return d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) +
    ' às ' +
    d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
}

/** Dias inteiros até a data; negativo se já passou; null se não houver data. */
export function daysUntil(iso: string): number | null {
  const d = parseLocalDate(iso)
  if (!d) return null
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return Math.round((d.getTime() - today.getTime()) / 86_400_000)
}

export function countdownLabel(iso: string): string {
  const days = daysUntil(iso)
  if (days === null) return ''
  if (days > 1) return `Faltam ${days} dias`
  if (days === 1) return 'É amanhã'
  if (days === 0) return 'É hoje'
  return 'Já aconteceu'
}

export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
}

export const uid = () => Math.random().toString(36).slice(2, 10)
