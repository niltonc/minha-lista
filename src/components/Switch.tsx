import type { ReactNode } from 'react'

/** Chave liga/desliga com título e explicação. */
export function Switch({
  checked,
  onChange,
  label,
  hint,
  disabled,
}: {
  checked: boolean
  onChange: (checked: boolean) => void
  label: ReactNode
  hint?: ReactNode
  disabled?: boolean
}) {
  return (
    <label className="switch">
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="switch__track" aria-hidden="true" />
      <span className="switch__text">
        {label}
        {hint && <small>{hint}</small>}
      </span>
      <span className="switch__state" aria-hidden="true">
        {checked ? 'Ligada' : 'Desligada'}
      </span>
    </label>
  )
}
