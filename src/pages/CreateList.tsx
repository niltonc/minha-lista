import { useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ErrorNote } from '../components/Feedback'
import { ThemePicker } from '../components/ThemePicker'
import { EVENT_TYPES, TEMPLATES, eventTypeById } from '../lib/data'
import { actions, useAction } from '../lib/db'
import type { ThemeKey } from '../lib/types'

export default function CreateList() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const initialType = EVENT_TYPES.some((t) => t.id === params.get('tipo'))
    ? params.get('tipo')!
    : 'casa-nova'

  const [eventType, setEventType] = useState(initialType)
  const [title, setTitle] = useState('')
  const [date, setDate] = useState('')
  const [location, setLocation] = useState('')
  const [description, setDescription] = useState('')
  const [theme, setTheme] = useState<ThemeKey>('framboesa')
  const [withTemplate, setWithTemplate] = useState(true)
  const [error, setError] = useState('')
  const saving = useAction()

  const type = eventTypeById(eventType)
  const suggestions = TEMPLATES[type.template].length

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!title.trim()) {
      setError('Dê um nome à lista para os convidados reconhecerem.')
      document.getElementById('list-title')?.focus()
      return
    }
    const list = await saving.run(() =>
      actions.createList({
        title: title.trim(),
        eventType,
        date,
        location: location.trim(),
        description: description.trim(),
        theme,
        withTemplate,
      }),
    )
    if (list) navigate(`/painel/${list.id}`)
  }

  return (
    <div className="page">
      <div className="container container--narrow">
        <h1 className="page__title">Criar lista</h1>
        <p className="page__lead">Tudo aqui pode ser alterado depois.</p>

        <form className="form form--sections" onSubmit={submit} noValidate>
          <fieldset className="field">
            <legend>Qual é a ocasião?</legend>
            <div className="choice-grid">
              {EVENT_TYPES.map((t) => (
                <label key={t.id} className="choice">
                  <input
                    type="radio"
                    name="event-type"
                    checked={eventType === t.id}
                    onChange={() => setEventType(t.id)}
                  />
                  <span className="choice__box">
                    <span className="choice__emoji" aria-hidden="true">{t.emoji}</span>
                    <span>{t.label}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="field">
            <label htmlFor="list-title">Nome da lista</label>
            <input
              id="list-title"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value)
                setError('')
              }}
              placeholder={`Ex.: ${type.label} da Bia e do Caio`}
              aria-invalid={!!error}
              maxLength={80}
            />
            {error && <p className="field__error">{error}</p>}
          </div>

          <div className="field-row">
            <div className="field">
              <label htmlFor="list-date">
                Data do evento <span className="field__optional">(opcional)</span>
              </label>
              <input id="list-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="list-location">
                Local <span className="field__optional">(opcional)</span>
              </label>
              <input
                id="list-location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Endereço ou nome do lugar"
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="list-description">
              Recado para os convidados <span className="field__optional">(opcional)</span>
            </label>
            <textarea
              id="list-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Conte um pouco sobre a festa ou sobre o que vocês estão montando."
            />
          </div>

          <fieldset className="field">
            <legend>Cor da página</legend>
            <ThemePicker value={theme} onChange={setTheme} />
          </fieldset>

          <label className="check">
            <input
              type="checkbox"
              checked={withTemplate}
              onChange={(e) => setWithTemplate(e.target.checked)}
            />
            <span>
              Começar com {suggestions} sugestões de presentes
              <small>Você edita, troca ou apaga o que quiser no painel.</small>
            </span>
          </label>

          <ErrorNote message={saving.error} />

          <div className="form__actions form__actions--start">
            <button type="submit" className="btn btn--primary btn--large" disabled={saving.pending}>
              {saving.pending ? 'Criando a lista…' : 'Criar lista'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
