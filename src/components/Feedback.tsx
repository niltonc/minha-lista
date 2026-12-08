import type { ReactNode } from 'react'

/** Aviso de erro de uma gravação ou carga. */
export function ErrorNote({ message, onRetry }: { message: string | null; onRetry?: () => void }) {
  if (!message) return null
  return (
    <p className="banner banner--error" role="alert">
      {message}
      {onRetry && (
        <>
          {' '}
          <button type="button" className="link-btn link-btn--inline" onClick={onRetry}>
            Tentar de novo
          </button>
        </>
      )}
    </p>
  )
}

export function Loading({ children = 'Carregando…' }: { children?: ReactNode }) {
  return (
    <p className="loading" role="status">
      <span className="spinner" aria-hidden="true" /> {children}
    </p>
  )
}
