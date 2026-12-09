import { useState, type FormEvent } from 'react'
import { actions, useAction } from '../lib/db'
import { PIX_KEY_TYPES, formatPixKey, normalizePixKey, pixKeyType, type PixKeyType } from '../lib/pix'
import type { GiftList } from '../lib/types'
import { ErrorNote } from './Feedback'

/** Chave Pix da lista: para onde vai o dinheiro dos presentes e das vaquinhas. */
export function PixSettings({ list }: { list: GiftList }) {
  const [type, setType] = useState<PixKeyType>(list.pixKey ? pixKeyType(list.pixKey) : 'cpf')
  const [key, setKey] = useState(list.pixKey ? formatPixKey(list.pixKey) : '')
  const [name, setName] = useState(list.pixName)
  const [city, setCity] = useState(list.pixCity)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const saving = useAction()

  async function save(e: FormEvent) {
    e.preventDefault()
    const checked = normalizePixKey(type, key)
    if ('error' in checked) {
      setError(checked.error)
      return
    }
    const ok = await saving.run(async () => {
      await actions.updateList(list.id, { pixKey: checked.key, pixName: name.trim(), pixCity: city.trim() })
      return true
    })
    if (!ok) return
    setKey(formatPixKey(checked.key))
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  async function remove() {
    const ok = await saving.run(async () => {
      await actions.updateList(list.id, { pixKey: '', pixName: '', pixCity: '' })
      return true
    })
    if (ok) {
      setKey('')
      setName('')
      setCity('')
    }
  }

  const placeholder = PIX_KEY_TYPES.find((t) => t.id === type)?.placeholder

  return (
    <form className="form pix-settings" onSubmit={save} noValidate>
      <div>
        <h3>Receber por Pix</h3>
        <p className="field__hint">
          {list.pixKey
            ? 'Quem escolher Pix vê um QR code e o código copia e cola com esta chave. O dinheiro cai direto na sua conta.'
            : 'Sem uma chave, o Pix continua simulado. Com ela, quem escolher Pix vê um QR code e paga direto para a sua conta.'}
        </p>
      </div>

      <fieldset className="field">
        <legend>Tipo de chave</legend>
        <div className="chips">
          {PIX_KEY_TYPES.map((t) => (
            <label key={t.id} className="choice choice--chip">
              <input
                type="radio"
                name="pix-type"
                checked={type === t.id}
                onChange={() => {
                  setType(t.id)
                  setError('')
                }}
              />
              <span className="choice__box">{t.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="field">
        <label htmlFor="pix-key">Chave Pix</label>
        <input
          id="pix-key"
          value={key}
          onChange={(e) => {
            setKey(e.target.value)
            setError('')
          }}
          placeholder={placeholder}
          inputMode={type === 'cpf' || type === 'cnpj' ? 'numeric' : type === 'telefone' ? 'tel' : type === 'email' ? 'email' : 'text'}
          autoComplete="off"
          aria-invalid={!!error}
        />
        {error && <p className="field__error">{error}</p>}
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="pix-name">
            Nome de quem recebe <span className="field__optional">(opcional)</span>
          </label>
          <input id="pix-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={25} />
        </div>
        <div className="field">
          <label htmlFor="pix-city">
            Cidade <span className="field__optional">(opcional)</span>
          </label>
          <input id="pix-city" value={city} onChange={(e) => setCity(e.target.value)} maxLength={15} />
        </div>
      </div>
      <p className="field__hint">O banco do convidado mostra o nome do titular da chave antes de confirmar o pagamento.</p>

      <ErrorNote message={saving.error} />
      <div className="form__actions form__actions--start">
        <button type="submit" className="btn btn--primary" disabled={saving.pending}>
          {saving.pending ? 'Salvando…' : saved ? 'Chave salva' : 'Salvar chave Pix'}
        </button>
        {list.pixKey && (
          <button type="button" className="btn btn--ghost" onClick={remove} disabled={saving.pending}>
            Remover chave
          </button>
        )}
      </div>
    </form>
  )
}
