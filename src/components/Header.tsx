import { Link, NavLink } from 'react-router-dom'
import { Logo } from './Logo'

export function Header() {
  return (
    <header className="site-header">
      <div className="container site-header__row">
        <Logo />
        <nav className="site-nav" aria-label="Principal">
          <Link to="/#como-funciona" className="site-nav__link site-nav__link--wide">
            Como funciona
          </Link>
          <Link to="/#duvidas" className="site-nav__link site-nav__link--wide">
            Dúvidas
          </Link>
          <NavLink to="/minhas-listas" className="site-nav__link">
            Minhas listas
          </NavLink>
          <Link to="/criar" className="btn btn--primary btn--small">
            Criar lista
          </Link>
        </nav>
      </div>
    </header>
  )
}
