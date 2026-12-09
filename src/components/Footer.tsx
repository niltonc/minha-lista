import { Link } from 'react-router-dom'
import { Logo } from './Logo'

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container site-footer__row">
        <div>
          <Logo />
          <p className="site-footer__note">
            Quando a lista tem chave Pix, o pagamento vai direto para quem a criou: o site não recebe nem confere o dinheiro. O cartão ainda é simulado.
          </p>
        </div>
        <nav className="site-footer__links" aria-label="Rodapé">
          <Link to="/criar">Criar lista</Link>
          <Link to="/minhas-listas">Minhas listas</Link>
          <Link to="/#como-funciona">Como funciona</Link>
          <Link to="/#duvidas">Dúvidas</Link>
        </nav>
      </div>
    </footer>
  )
}
