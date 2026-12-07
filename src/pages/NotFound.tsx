import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="page">
      <div className="container">
        <div className="empty">
          <span className="empty__emoji" aria-hidden="true">🧭</span>
          <h1>Esta página não existe</h1>
          <p>O endereço pode ter sido digitado errado ou a página foi removida.</p>
          <Link to="/" className="btn btn--primary">
            Ir para o início
          </Link>
        </div>
      </div>
    </div>
  )
}
