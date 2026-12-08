import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { useAction } from '../lib/db'
import { signInWithGoogle, signOut } from '../lib/firebase'
import { Logo } from './Logo'

export function Header() {
  const { user } = useAuth()
  const { run, pending, error, clearError } = useAction()
  const signedIn = !!user && !user.isAnonymous

  return (
    <header className="site-header">
      <div className="container site-header__row">
        <Logo />
        <nav className="site-nav" aria-label="Principal">
          <Link to="/#como-funciona" className="site-nav__link site-nav__link--wide">
            Como funciona
          </Link>
          <NavLink to="/minhas-listas" className="site-nav__link">
            Minhas listas
          </NavLink>
          <button
            type="button"
            className="site-nav__link site-nav__link--button site-nav__link--wide"
            disabled={pending}
            onClick={() => run(signedIn ? signOut : signInWithGoogle)}
            title={signedIn ? (user.email ?? undefined) : undefined}
          >
            {signedIn ? 'Sair' : 'Entrar'}
          </button>
          <Link to="/criar" className="btn btn--primary btn--small">
            Criar lista
          </Link>
        </nav>
      </div>
      {error && (
        <p className="site-header__error" role="alert">
          {error}{' '}
          <button type="button" className="link-btn link-btn--inline" onClick={clearError}>
            Fechar
          </button>
        </p>
      )}
    </header>
  )
}
