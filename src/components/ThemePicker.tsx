import { THEMES } from '../lib/data'
import type { ThemeKey } from '../lib/types'

interface Props {
  value: ThemeKey
  onChange: (theme: ThemeKey) => void
}

export function ThemePicker({ value, onChange }: Props) {
  return (
    <div className="swatches">
      {THEMES.map((t) => (
        <label key={t.id} className="swatch">
          <input
            type="radio"
            name="list-theme"
            checked={value === t.id}
            onChange={() => onChange(t.id)}
          />
          <span className="swatch__dot" style={{ background: t.color }} aria-hidden="true" />
          <span>{t.label}</span>
        </label>
      ))}
    </div>
  )
}
