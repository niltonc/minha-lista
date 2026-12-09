import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { brl } from '../lib/format'
import { formatPixKey, pixPayload } from '../lib/pix'

/** QR code e código copia e cola para o convidado pagar no app do banco. */
export function PixPayment({
  pixKey,
  name,
  city,
  amount,
  description,
  demo = false,
}: {
  pixKey: string
  name: string
  city: string
  /** Valor em reais; sem valor válido, pede para o convidado escolher antes. */
  amount: number | null
  description: string
  demo?: boolean
}) {
  const payload = amount && amount > 0 ? pixPayload({ key: pixKey, name, city, amount, description }) : ''
  const [qr, setQr] = useState<{ payload: string; src: string } | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!payload) return
    let current = true
    QRCode.toString(payload, { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#24163a', light: '#ffffff' } })
      .then((svg) => {
        if (current) setQr({ payload, src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}` })
      })
      .catch((err) => console.error('QR code do Pix:', err))
    return () => {
      current = false
    }
  }, [payload])

  async function copy() {
    try {
      await navigator.clipboard.writeText(payload)
    } catch {
      // Sem acesso à área de transferência: seleciona o texto para copiar à mão.
      const field = document.getElementById('pix-code') as HTMLTextAreaElement | null
      field?.select()
      return
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (!payload) {
    return (
      <div className="pix pix--waiting">
        <p>Escolha o valor acima para gerar o QR code do Pix.</p>
      </div>
    )
  }

  return (
    <div className="pix">
      <div className="pix__qr">
        {qr?.payload === payload ? (
          <img src={qr.src} width={196} height={196} alt={`QR code do Pix de ${brl(amount ?? 0)}`} />
        ) : (
          <span className="spinner" aria-hidden="true" />
        )}
      </div>
      <div className="pix__info">
        <p className="pix__amount">{brl(amount ?? 0)}</p>
        <p>
          Abra o app do seu banco, escolha pagar com Pix e leia o QR code, ou use o código copia e cola.
          {name && ` O pagamento vai para ${name}.`}
        </p>
        <label className="sr-only" htmlFor="pix-code">
          Código Pix copia e cola
        </label>
        <textarea id="pix-code" className="pix__code" readOnly rows={3} value={payload} onFocus={(e) => e.target.select()} />
        <div className="pix__actions">
          <button type="button" className="btn btn--ghost btn--small" onClick={copy}>
            {copied ? 'Código copiado' : 'Copiar código'}
          </button>
          <span className="pix__key">Chave: {formatPixKey(pixKey)}</span>
        </div>
        {demo && <p className="field__hint">Exemplo: este QR code usa uma chave fictícia e não leva a nenhuma conta.</p>}
      </div>
    </div>
  )
}
