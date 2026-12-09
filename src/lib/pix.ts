/**
 * Pix: chave do dono da lista e o código "copia e cola" (BR Code estático,
 * padrão EMV do Banco Central) que vira o QR code para o convidado pagar.
 */

export type PixKeyType = 'cpf' | 'cnpj' | 'email' | 'telefone' | 'aleatoria'

export const PIX_KEY_TYPES: { id: PixKeyType; label: string; placeholder: string }[] = [
  { id: 'cpf', label: 'CPF', placeholder: '000.000.000-00' },
  { id: 'cnpj', label: 'CNPJ', placeholder: '00.000.000/0000-00' },
  { id: 'email', label: 'E-mail', placeholder: 'voce@exemplo.com' },
  { id: 'telefone', label: 'Celular', placeholder: '(11) 91234-5678' },
  { id: 'aleatoria', label: 'Chave aleatória', placeholder: '123e4567-e89b-12d3-a456-426614174000' },
]

const digits = (value: string) => value.replace(/\D/g, '')
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function validCpf(cpf: string): boolean {
  if (!/^\d{11}$/.test(cpf) || /^(\d)\1{10}$/.test(cpf)) return false
  const check = (len: number) => {
    let sum = 0
    for (let i = 0; i < len; i++) sum += Number(cpf[i]) * (len + 1 - i)
    const rest = (sum * 10) % 11
    return rest === 10 ? 0 : rest
  }
  return check(9) === Number(cpf[9]) && check(10) === Number(cpf[10])
}

function validCnpj(cnpj: string): boolean {
  if (!/^\d{14}$/.test(cnpj) || /^(\d)\1{13}$/.test(cnpj)) return false
  const check = (len: number) => {
    const weights = len === 12 ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]
    const sum = weights.reduce((acc, w, i) => acc + w * Number(cnpj[i]), 0)
    const rest = sum % 11
    return rest < 2 ? 0 : 11 - rest
  }
  return check(12) === Number(cnpj[12]) && check(13) === Number(cnpj[13])
}

/**
 * Confere e padroniza a chave no formato que o Pix espera
 * (CPF/CNPJ só números, celular com +55, e-mail minúsculo).
 */
export function normalizePixKey(type: PixKeyType, raw: string): { key: string } | { error: string } {
  const value = raw.trim()
  switch (type) {
    case 'cpf': {
      const d = digits(value)
      return validCpf(d) ? { key: d } : { error: 'Confira o CPF: os números não formam um CPF válido.' }
    }
    case 'cnpj': {
      const d = digits(value)
      return validCnpj(d) ? { key: d } : { error: 'Confira o CNPJ: os números não formam um CNPJ válido.' }
    }
    case 'email': {
      const email = value.toLowerCase()
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 77
        ? { key: email }
        : { error: 'Digite um e-mail como voce@exemplo.com.' }
    }
    case 'telefone': {
      let d = digits(value)
      if (d.startsWith('55') && (d.length === 12 || d.length === 13)) d = d.slice(2)
      return d.length === 10 || d.length === 11
        ? { key: `+55${d}` }
        : { error: 'Digite o celular com DDD, como (11) 91234-5678.' }
    }
    case 'aleatoria':
      return UUID.test(value) ? { key: value.toLowerCase() } : { error: 'A chave aleatória tem 32 letras e números, separados por hífens.' }
  }
}

/** Descobre o tipo de uma chave já padronizada, para mostrar no formulário. */
export function pixKeyType(key: string): PixKeyType {
  if (key.includes('@')) return 'email'
  if (key.startsWith('+')) return 'telefone'
  if (UUID.test(key)) return 'aleatoria'
  if (/^\d{14}$/.test(key)) return 'cnpj'
  return 'cpf'
}

/** Mostra a chave de um jeito fácil de conferir. */
export function formatPixKey(key: string): string {
  switch (pixKeyType(key)) {
    case 'cpf':
      return key.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4')
    case 'cnpj':
      return key.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5')
    case 'telefone':
      return key.replace(/^\+55(\d{2})(\d{4,5})(\d{4})$/, '($1) $2-$3')
    default:
      return key
  }
}

/* ---------- BR Code ---------- */

/** Texto sem acentos e só com caracteres que os bancos aceitam no código. */
function plain(value: string, max: number): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^A-Za-z0-9 .,@+\-/]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max)
    .trim()
}

const field = (id: string, value: string) => `${id}${String(value.length).padStart(2, '0')}${value}`

/** CRC16-CCITT (polinômio 0x1021, início 0xFFFF), exigido no fim do BR Code. */
function crc16(payload: string): string {
  let crc = 0xffff
  for (const byte of new TextEncoder().encode(payload)) {
    crc ^= byte << 8
    for (let bit = 0; bit < 8; bit++) {
      crc = crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1
      crc &= 0xffff
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0')
}

export interface PixCharge {
  key: string
  /** Nome de quem recebe, como aparece no app do banco (até 25 letras). */
  name: string
  /** Cidade de quem recebe (até 15 letras). */
  city: string
  /** Valor em reais; sem valor, o convidado digita no app do banco. */
  amount?: number
  /** Texto que aparece para quem recebe, por exemplo o nome do presente. */
  description?: string
}

/** Código Pix "copia e cola"; o mesmo texto vira o QR code. */
export function pixPayload({ key, name, city, amount, description }: PixCharge): string {
  // O campo 26 inteiro (identificador, chave e descrição) cabe em 99 caracteres.
  const room = 99 - field('00', 'br.gov.bcb.pix').length - field('01', key).length - 4
  const info = room > 0 ? plain(description ?? '', room) : ''
  const account = field('00', 'br.gov.bcb.pix') + field('01', key) + (info ? field('02', info) : '')

  const parts = [
    field('00', '01'),
    field('26', account),
    field('52', '0000'),
    field('53', '986'),
    amount && amount > 0 ? field('54', amount.toFixed(2)) : '',
    field('58', 'BR'),
    field('59', plain(name, 25) || 'RECEBEDOR'),
    field('60', plain(city, 15) || 'BRASIL'),
    field('62', field('05', '***')),
  ]
  const body = parts.join('') + '6304'
  return body + crc16(body)
}
