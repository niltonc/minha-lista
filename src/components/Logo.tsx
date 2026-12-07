import { Link } from 'react-router-dom'

export function Logo({ to = '/' }: { to?: string }) {
  return (
    <Link to={to} className="logo" aria-label="Minha Lista — página inicial">
      <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
        <path d="M10 2h12l7 7v19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9z" fill="currentColor" />
        <circle cx="16" cy="9" r="2.6" fill="#fff" />
        <path
          d="M10 18.5l4 4 8-8.5"
          fill="none"
          stroke="#fff"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span>minha lista</span>
    </Link>
  )
}
